import { createHmac } from 'node:crypto';
import { ratingKey, ratingStats, validVote } from './ratings.js';

// No default storage, shared credentials or synthetic ratings. Enabling
// votes requires an explicit opt-in and a dedicated private store.
const token = process.env.SHOTEASY_RATINGS_BLOB_TOKEN;
const enabled = process.env.SHOTEASY_RATINGS_ENABLED === '1' && Boolean(token);
const path = 'ratings/v1.json';

async function read(timeout) {
    const { get } = await import('@vercel/blob');
    const blob = await get(path, {
        token, access: 'private', useCache: false, abortSignal: AbortSignal.timeout(timeout)
    });
    if (!blob) return { totals: {}, recent: {} };
    if (!blob.stream || !blob.blob.etag) throw new Error('Invalid rating storage response');
    const { totals, recent } = await new Response(blob.stream).json();
    if (!totals || !recent) throw new Error('Invalid rating totals');
    return { totals, recent, etag: blob.blob.etag };
}

async function save({ totals, recent }, etag) {
    const { put, BlobPreconditionFailedError } = await import('@vercel/blob');
    try {
        await put(path, JSON.stringify({ totals, recent }), {
            token, access: 'private', contentType: 'application/json', addRandomSuffix: false,
            // Create only on first use. Subsequent writes must match the version read.
            allowOverwrite: Boolean(etag), ifMatch: etag, abortSignal: AbortSignal.timeout(3500)
        });
        return true;
    } catch (error) {
        if (error instanceof BlobPreconditionFailedError || !etag) return false;
        throw error;
    }
}

// Cache only the anonymous totals. A slow or unavailable store should not
// prevent someone using a tool, or wipe a previously loaded count.
let cached = {};
let refresh;
let expires = 0;
export async function ratingFor(pathname) {
    const tool = ratingKey(pathname);
    if (!enabled || !tool) return null;
    if (Date.now() >= expires) {
        refresh ??= read(800).then(({ totals }) => {
            cached = totals;
            expires = Date.now() + 300_000;
        }).catch(() => { expires = Date.now() + 30_000; }).finally(() => { refresh = undefined; });
        await refresh;
    }
    return { tool, stats: ratingStats(cached[tool]), enabled: true };
}

// A short-lived keyed digest limits repeat submissions without storing
// addresses. Votes are stored only as per-tool sums and counts.
export async function recordVote(vote, address, store, now = Date.now()) {
    if (!validVote(vote) || !address) return { status: 400 };
    const { tool, rating } = vote;
    const day = Math.floor(now / 86_400_000);
    const key = createHmac('sha256', store.secret).update(day + ':' + address).digest('hex').slice(0, 32);
    for (let attempt = 0; attempt < 3; attempt++) {
        const { totals, recent, etag } = await store.read(2000);
        const today = recent.day === day ? recent : { day, votes: {} };
        const voted = today.votes[key] ?? [];
        if (voted.includes(tool)) return { status: 409 };
        if (voted.length >= 20) return { status: 429 };
        const previous = totals[tool] ?? { count: 0, sum: 0 };
        const next = { count: previous.count + 1, sum: previous.sum + rating };
        const stats = ratingStats(next);
        if (!stats) throw new Error('Invalid stored rating');
        const updated = { ...totals, [tool]: next };
        const votes = { ...today.votes, [key]: [...voted, tool] };
        if (await store.save({ totals: updated, recent: { day, votes } }, etag)) {
            return { status: 200, stats, totals: updated };
        }
    }
    return { status: 503 };
}

export async function submitRating(context) {
    if (!enabled) return new Response(null, { status: 404 });
    const { request, url } = context;
    const reply = (status, data = null) => Response.json(data, {
        status, headers: { 'Cache-Control': 'no-store' }
    });
    if (request.headers.get('origin') !== url.origin) return reply(403);
    if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return reply(415);
    const size = Number(request.headers.get('content-length'));
    if (!Number.isInteger(size) || size < 1 || size > 256) return reply(400);
    const vote = await request.json().catch(() => null);
    if (!validVote(vote)) return reply(400);
    try {
        const result = await recordVote(vote, context.clientAddress, { read, save, secret: token });
        if (result.totals) {
            cached = result.totals;
            expires = Date.now() + 300_000;
        }
        return reply(result.status, result.stats);
    } catch {
        return reply(503);
    }
}
