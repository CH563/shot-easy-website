import assert from 'node:assert/strict';
import test from 'node:test';
import { extensionStores, parseStoreStats } from '../src/lib/extensionStores.js';
import { createStoreReader } from '../src/lib/extensionStats.js';

const [chrome, firefox, edge] = extensionStores;
const listing = `<link rel="canonical" href="${chrome.source.split('?')[0]}">
<section><h1>ShotEasy - screenshot tool</h1>
<span aria-label="Average rating 4.4 out of 5 stars.">4.4</span>
<a href="${chrome.reviews}">5 ratings</a>
<span>2K</span><span>users</span></section>
<section><span aria-label="Average rating 5 out of 5 stars.">5</span>123 users</section>`;

test('Chrome reads the extension header only and preserves rounded counts', () => {
    assert.deepEqual(parseStoreStats('Chrome', listing), { users: 2000, approximate: true, score: 4.4, ratings: 5 });
    const exact = listing.replace('2K', '2,405').replace('5 ratings', '1 rating');
    assert.deepEqual(parseStoreStats('Chrome', exact), { users: 2405, approximate: false, score: 4.4, ratings: 1 });
    assert.equal(parseStoreStats('Chrome', listing.replace('2K', '2.5K')).users, 2500);
    assert.throws(() => parseStoreStats('Chrome', listing.replace('2K', '')));
    assert.throws(() => parseStoreStats('Chrome', listing.replace(chrome.reviews, '/different/reviews')));
    assert.throws(() => parseStoreStats('Chrome', '<title>Verify your browser</title>'));
});

test('Edge reads unique listing metadata even with unrelated SVG titles', () => {
    const html = `<title>ShotEasy - Microsoft Edge Add-ons</title>
<body data-requestpath="${new URL(edge.href).pathname}">
<meta itemProp="userInteractionCount" content="2303">
<meta itemProp="ratingCount" content="2"><meta content="5" itemprop="ratingValue">
<meta itemprop="bestRating" content="5"><svg><title>Privacy</title></svg>`;
    assert.deepEqual(parseStoreStats('Edge', html), { users: 2303, approximate: false, score: 5, ratings: 2 });
    assert.throws(() => parseStoreStats('Edge', html.replace('/addons/detail', '/unrelated')));
    assert.throws(() => parseStoreStats('Edge', html + '<meta itemprop="ratingValue" content="1">'));
    assert.throws(() => parseStoreStats('Edge', html.replace('2303', '')));
});

test('Firefox uses the public daily count and all ratings, including ratings without text', () => {
    const addon = {
        id: 2852980, slug: 'shoteasy', average_daily_users: 354, weekly_downloads: 3,
        ratings: { average: 1.8, bayesian_average: 1.55, count: 5, text_count: 3 }
    };
    const read = changes => parseStoreStats('Firefox', JSON.stringify({ ...addon, ...changes }));
    assert.deepEqual(read(), { users: 354, approximate: false, score: 1.8, ratings: 5 });
    assert.equal(read({ ratings: { count: 0, average: 0 } }).score, null);
    assert.throws(() => read({ id: 999 }));
    assert.throws(() => read({ average_daily_users: -1 }));
    assert.throws(() => read({ ratings: { count: 1, average: 6 } }));
    assert.throws(() => read({ ratings: { count: 1.5, average: 4 } }));
});

test('the homepage shares background refreshes, retries failures independently and retires stale values', async t => {
    t.mock.method(console, 'warn', () => {});
    const hour = 3_600_000;
    let time = Date.parse('2026-12-15T05:00:00Z');
    const entries = new Map();
    const cache = { get: async key => entries.get(key), set: async (key, value) => entries.set(key, value) };
    let fail = false;
    let count = 0;
    const load = async store => {
        count++;
        if (fail && store === firefox) throw new Error('Store offline');
        return { score: 3, users: count, ratings: 12, approximate: false };
    };
    const pending = [];
    const options = { load, cache, now: () => time, defer: work => pending.push(work) };
    const read = createStoreReader(options);
    const first = await Promise.all([read(firefox), read(firefox), read(chrome)]);
    assert.equal(first[0].score, 1.8);
    await Promise.all(pending);
    assert.equal(count, 2);
    assert.equal((await read(firefox)).users, 1);
    assert.equal((await createStoreReader(options)(chrome)).users, 2);
    assert.equal(count, 2);
    time += 12 * hour;
    fail = true;
    await Promise.all([read(firefox), read(chrome)]);
    await Promise.all(pending);
    assert.equal((await read(firefox)).users, 1);
    assert.equal((await read(chrome)).users, 4);
    assert.equal(count, 4);
    time += hour / 2;
    await read(firefox);
    await Promise.all(pending);
    assert.equal(count, 5);
    time += 7 * 24 * hour;
    assert.equal(await read(firefox), null);
    await Promise.all(pending);
    fail = false;
    time += hour / 2;
    await read(firefox);
    await Promise.all(pending);
    assert.equal((await read(firefox)).users, 7);
});
