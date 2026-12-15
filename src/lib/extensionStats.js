import { getCache, waitUntil } from '@vercel/functions';
import { extensionStores, fetchStoreStats } from './extensionStores.js';

const hour = 3_600_000;
const refreshAfter = 12 * hour;
const retryAfter = hour / 2;
const maxAge = 7 * 24 * hour;

// Public store readings for the first render only. They expire like live readings
// and never postpone the first background check.
const checkedAt = Date.parse('2026-12-15T04:00:00Z');
const initial = {
    Chrome: { users: 2000, approximate: true, score: 4.4, ratings: 5, checkedAt },
    Firefox: { users: 354, approximate: false, score: 1.8, ratings: 5, checkedAt },
    Edge: { users: 2303, approximate: false, score: 5, ratings: 2, checkedAt }
};

// Share refreshes across locales. Each store can succeed or fail independently.
export function createStoreReader({
    cache = getCache({ namespace: 'shoteasy-extension-stats-v1' }),
    load = fetchStoreStats, defer = waitUntil, now = Date.now
} = {}) {
    const memory = new Map();
    const refreshing = new Set();

    async function refresh(store, previous) {
        const { name } = store;
        let entry;
        try {
            const stats = await load(store);
            entry = { stats: { ...stats, checkedAt: now() }, nextCheck: now() + refreshAfter };
        } catch (error) {
            console.warn('Extension stats unavailable', name, error.message);
            entry = { stats: previous, nextCheck: now() + retryAfter };
        }
        memory.set(name, entry);
        try {
            await cache.set(name, entry, { ttl: maxAge / 1000, name: 'extension-stats' });
        } catch {
            // Retain the in-process copy when the regional cache is unavailable.
        } finally {
            refreshing.delete(name);
        }
    }

    return async function read(store) {
        const { name } = store;
        let entry = memory.get(name);
        if ((!entry || entry.nextCheck <= now()) && !refreshing.has(name)) {
            const cached = await cache.get(name).catch(() => null);
            entry = memory.get(name);
            if (cached && (!entry || cached.nextCheck > entry.nextCheck)) {
                memory.set(name, cached);
                entry = cached;
            }
            if ((!entry || entry.nextCheck <= now()) && !refreshing.has(name)) {
                refreshing.add(name);
                defer(refresh(store, entry?.stats ?? initial[name]));
            }
        }
        const stats = entry?.stats ?? initial[name];
        return now() - stats.checkedAt < maxAge ? stats : null;
    };
}

const read = createStoreReader();
export function homepageStores() {
    return Promise.all(extensionStores.map(async store => ({ ...store, stats: await read(store) })));
}
