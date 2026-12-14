import { SITE_IDENTITY } from '../../lib/siteIdentity.js';

const repo = new URL(SITE_IDENTITY.repository).pathname;
const endpoint = 'https://api.github.com/repos' + repo;
let stars;
let nextCheck = 0;
let pending;

// Share one GitHub request across concurrent renders and keep the last good
// value if GitHub is temporarily unreachable or rate limited.
async function refresh() {
    try {
        const response = await fetch(endpoint, {
            headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'ShotEasy' },
            signal: AbortSignal.timeout(3500)
        });
        if (!response.ok) return;
        const { stargazers_count: count } = await response.json();
        if (Number.isSafeInteger(count) && count >= 0) stars = count;
    } catch {
        // The navigation remains usable even when the request times out.
    }
}

export async function GET() {
    if (!pending && Date.now() >= nextCheck) {
        nextCheck = Date.now() + 60_000;
        pending = refresh().finally(() => { pending = undefined; });
    }
    if (pending) await pending;
    if (stars === undefined) return new Response(null, { status: 503, headers: { 'Cache-Control': 'no-store' } });
    return Response.json({ stars }, {
        headers: { 'Cache-Control': 'public, max-age=30, s-maxage=60' }
    });
}
