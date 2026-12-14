import test from 'node:test';
import assert from 'node:assert/strict';
import { SITE_IDENTITY } from '../src/lib/siteIdentity.js';

test('the stars endpoint shares concurrent lookups and keeps real counts through rate limits', async t => {
    t.mock.timers.enable({ apis: ['Date'], now: 1000 });
    const { GET } = await import('../src/pages/api/github-stars.js?refresh');
    const upstream = t.mock.method(globalThis, 'fetch', async () => Response.json({ stargazers_count: 6700 }));
    const [first, second] = await Promise.all([GET(), GET()]);
    assert.equal(upstream.mock.callCount(), 1);
    assert.equal(upstream.mock.calls[0].arguments[0], 'https://api.github.com/repos' + new URL(SITE_IDENTITY.repository).pathname);
    assert.match(first.headers.get('cache-control'), /s-maxage=60/);
    assert.deepEqual(await first.json(), { stars: 6700 });
    assert.deepEqual(await second.json(), { stars: 6700 });
    upstream.mock.mockImplementation(async () => new Response(null, { status: 403 }));
    t.mock.timers.tick(59_999);
    await GET();
    assert.equal(upstream.mock.callCount(), 1);
    t.mock.timers.tick(1);
    assert.deepEqual(await (await GET()).json(), { stars: 6700 });
    assert.equal(upstream.mock.callCount(), 2);
    upstream.mock.mockImplementation(async () => Response.json({ stargazers_count: 6701 }));
    t.mock.timers.tick(60_000);
    assert.deepEqual(await (await GET()).json(), { stars: 6701 });
});

test('an unavailable or invalid result never appears as zero stars', async t => {
    t.mock.timers.enable({ apis: ['Date'], now: 1000 });
    const { GET } = await import('../src/pages/api/github-stars.js?failure');
    const upstream = t.mock.method(globalThis, 'fetch', async () => { throw new Error('timeout'); });
    const failed = await GET();
    assert.equal(failed.status, 503);
    assert.equal(failed.headers.get('cache-control'), 'no-store');
    for (const count of [null, -1, 'invalid', 0]) {
        t.mock.timers.tick(60_000);
        upstream.mock.mockImplementation(async () => Response.json({ stargazers_count: count }));
        const response = await GET();
        if (count === 0) assert.deepEqual(await response.json(), { stars: 0 });
        else assert.equal(response.status, 503);
    }
});
