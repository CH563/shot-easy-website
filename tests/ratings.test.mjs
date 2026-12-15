import assert from 'node:assert/strict';
import test from 'node:test';
import { registerHooks } from 'node:module';
import { CONFIG } from '../src/lib/config.js';
import { emailFeedback } from '../src/i18n/emailFeedback.js';
import { ratingKey, ratingStats, ratingMarkup, validVote } from '../src/lib/ratings.js';
import { recordVote } from '../src/lib/ratingStore.js';
import { workspaces, workspaceLocales, toolUrl } from '../src/lib/toolRegistry.js';
import { getRelativeLocaleUrl, convertModeLocales } from '../src/lib/localePaths.js';
import { convertModes } from '../src/lib/convertModePages.js';

test('ratings are scoped to each app, never to a translation or unknown path', () => {
    for (const locale of CONFIG.locals) {
        assert.equal(ratingKey(getRelativeLocaleUrl(locale)), 'home');
        assert.equal(ratingKey(getRelativeLocaleUrl(locale, 'image-compressor')), 'image-compressor');
        assert.equal(emailFeedback[locale].length, 2);
        assert.match(emailFeedback[locale][0], /\{count\}/);
    }
    for (const { slug } of workspaces) {
        for (const locale of workspaceLocales) assert.equal(ratingKey(toolUrl(slug, locale)), 'tools/' + slug);
    }
    for (const { value } of convertModes) {
        for (const locale of convertModeLocales) {
            assert.equal(ratingKey(getRelativeLocaleUrl(locale, '/convert/' + value)), 'convert/' + value);
        }
    }
    for (const path of ['/about/', '/tools/', '/unknown/', '/api/ratings', '/tools/nonexistent/']) {
        assert.equal(ratingKey(path), null);
    }
});

test('schema and visible stats share exact vote totals, never email estimates', () => {
    for (const input of [null, {}, { count: 0, sum: 0 }, { count: 3, sum: 16 }, { count: 3, sum: 2 },
        { count: 1.5, sum: 5 }, { ratingValue: 4.8, ratingCount: '2000+' }]) {
        assert.deepEqual(ratingMarkup(ratingStats(input)), {});
    }
    const stats = ratingStats({ count: 3, sum: 13 });
    assert.deepEqual(stats, { ratingCount: 3, ratingValue: 4.3 });
    assert.deepEqual(ratingMarkup(stats), {
        aggregateRating: { '@type': 'AggregateRating', ...stats, bestRating: 5, worstRating: 1 }
    });
});

test('server rejects invalid votes and extra fields including filenames', () => {
    for (const rating of [0, -1, 6, 4.5, NaN, '5', true, undefined]) {
        assert.ok(!validVote({ tool: 'home', rating }));
    }
    assert.ok(!validVote({ tool: 'home', rating: 4, name: 'some-file' }));
    assert.ok(!validVote({ tool: '__proto__', rating: 5 }));
});

test('concurrent votes, duplicate suppression, daily limits and per-tool totals', async () => {
    let state = { totals: {}, recent: {}, etag: 1 };
    const store = {
        secret: 'isolated test only',
        read: async () => structuredClone(state),
        save: async (data, etag) => {
            if (etag !== state.etag) return false;
            state = { ...data, etag: etag + 1 };
            return true;
        }
    };
    const submit = (rating, ip, tool = 'pdf-tools', time = 1000) =>
        recordVote({ tool, rating }, ip, store, time);
    const responses = await Promise.all([submit(1, '192.0.2.1'), submit(5, '192.0.2.2')]);
    assert.deepEqual(responses.map(r => r.status), [200, 200]);
    assert.deepEqual(state.totals['pdf-tools'], { sum: 6, count: 2 });
    assert.equal((await submit(4, '192.0.2.1')).status, 409);
    assert.equal((await submit(4, '192.0.2.1', 'home')).stats.ratingValue, 4);
    assert.doesNotMatch(JSON.stringify(state), /192\.0\.2/);
    for (const item of workspaces.slice(0, 18)) {
        assert.equal((await submit(2, '192.0.2.1', 'tools/' + item.slug)).status, 200);
    }
    assert.equal((await submit(1, '192.0.2.1', 'convert')).status, 429);
    assert.equal((await submit(1, '192.0.2.1', 'convert', 86_400_001)).status, 200);
    assert.equal(Object.keys(state.recent.votes).length, 1);
    assert.deepEqual(state.totals.home, { count: 1, sum: 4 });
});

test('opt-in API uses a private store, keeps votes isolated and reports the same values as SSR', async t => {
    // Simulate the SDK only in this test process. No network or real storage.
    const sdk = new URL('data:text/javascript,' + encodeURIComponent(`
        export class BlobPreconditionFailedError extends Error {}
        let data, version = 0;
        export async function get(path, options) {
            if (options.access !== 'private' || options.useCache) throw new Error();
            return !data ? null : { stream: new Response(data).body, blob: { etag: String(version) } };
        }
        export async function put(path, body, options) {
            if (options.access !== 'private' || options.addRandomSuffix) throw new Error();
            if (data && (!options.allowOverwrite || options.ifMatch !== String(version))) throw new BlobPreconditionFailedError();
            data = body;
            version++;
        }
    `));
    const hooks = registerHooks({
        resolve(id, context, next) {
            return id === '@vercel/blob' ? { url: sdk.href, shortCircuit: true } : next(id, context);
        }
    });
    t.after(() => hooks.deregister());
    const original = process.env;
    process.env = { ...original, SHOTEASY_RATINGS_ENABLED: '1', SHOTEASY_RATINGS_BLOB_TOKEN: 'test-only' };
    const { submitRating, ratingFor } = await import('../src/lib/ratingStore.js?mocked');
    process.env = original;
    const url = new URL('https://shoteasy.fun/api/ratings');
    const submit = (rating, clientAddress, origin = url.origin) => {
        const body = JSON.stringify({ tool: 'tools/pdf-to-word', rating });
        const request = new Request(url, { method: 'POST', body, headers: {
            origin, 'content-type': 'application/json', 'content-length': String(body.length)
        } });
        return submitRating({ request, url, clientAddress });
    };
    assert.equal((await ratingFor('/tools/pdf-to-word/')).stats, null);
    assert.equal((await submit(5, '192.0.2.3', 'https://example.invalid')).status, 403);
    assert.equal((await submit(0, '192.0.2.3')).status, 400);
    assert.equal((await submit(2, '192.0.2.3')).status, 200);
    assert.equal((await submit(3, '192.0.2.3')).status, 409);
    const result = await submit(5, '192.0.2.4');
    assert.deepEqual(await result.json(), { ratingCount: 2, ratingValue: 3.5 });
    const localized = await ratingFor('/zh-CN/tools/pdf-to-word/');
    assert.deepEqual(localized.stats, { ratingCount: 2, ratingValue: 3.5 });
    assert.equal((await ratingFor('/')).stats, null);
    assert.equal((await ratingFor('/tools/pdf-to-text/')).stats, null);
});

const base = process.env.GEO_BASE_URL;
const local = base && ['127.0.0.1', 'localhost'].includes(new URL(base).hostname);
test('default build separates the visible estimate from application schema and disables submission', { skip: !local }, async () => {
    const result = await fetch(new URL('/api/ratings', base), {
        method: 'POST', redirect: 'manual', body: '{}', headers: { 'content-type': 'application/json' }
    });
    assert.equal(result.status, 404);
    const paths = [...CONFIG.locals.map(lang => getRelativeLocaleUrl(lang)),
        '/pdf-tools/', '/tools/pdf-to-word/', '/ru/convert/image-to-png/', '/video-editor/',
        '/audio-tools/', '/camera-effects/', '/ocr-pdf/', '/viewer/'];
    for (const path of paths) {
        const html = await (await fetch(new URL(path, base))).text();
        assert.equal(html.includes('id="email-feedback-title"'), ratingKey(path) === 'home', path);
        assert.doesNotMatch(html, /data-tool-rating=|data-rating-prompt=|"aggregateRating"|"ratingCount"|"review":/, path);
        const apps = Array.from(html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs),
            ([, body]) => JSON.parse(body)).flatMap(schema => schema['@graph'] ?? [schema])
            .filter(entity => [entity['@type']].flat().includes('WebApplication'));
        assert.equal(apps.length, 1, path);
        assert.ok(apps[0].name && Number(apps[0].offers.price) === 0, path);
    }
});
