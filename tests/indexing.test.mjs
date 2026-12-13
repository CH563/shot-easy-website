import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { CONFIG } from '../src/lib/config.js';

// Exercise every page only against a local build, never against a live site.
const base = process.env.SEO_BASE_URL;
const localBuild = process.env.SEO_CHECK_BUILD && base &&
    ['127.0.0.1', 'localhost', '[::1]'].includes(new URL(base).hostname);

const locations = xml => Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]);

test('robots and pages advertise one direct sitemap with the complete canonical URL set', { skip: !process.env.SEO_CHECK_BUILD }, async () => {
    const staticFile = name => readFile('.vercel/output/static/' + name, 'utf8');
    const [robots, page, direct, index, localized] = await Promise.all(
        ['robots.txt', 'about/index.html', 'sitemap.xml', 'sitemap-index.xml', 'sitemap-0.xml'].map(staticFile)
    );
    assert.deepEqual(robots.split(/\r?\n/).filter(line => /^sitemap:/i.test(line)), ['Sitemap: ' + CONFIG.website + '/sitemap.xml']);
    assert.match(page, /<link rel="sitemap"[^>]+href="\/sitemap\.xml"/);
    assert.deepEqual(locations(index), [CONFIG.website + '/sitemap-0.xml']);
    assert.match(direct, /<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/);
    assert.doesNotMatch(direct, /<sitemapindex|<xhtml:/);
    const urls = locations(direct);
    assert.deepEqual(urls, locations(localized));
    assert.equal(new Set(urls).size, urls.length);
    assert.ok(urls.every(url => url.startsWith(CONFIG.website + '/') && !/[?#]/.test(url)));
    if (localBuild) {
        for (const [path, text] of [['/sitemap.xml', direct], ['/sitemap-index.xml', index], ['/sitemap-0.xml', localized]]) {
            const result = await fetch(new URL(path, base), { redirect: 'manual' });
            assert.equal(result.status, 200, path);
            assert.equal(await result.text(), text, path);
        }
    }
});

test('the production router lets legacy redirects reach clients without forcing a 404', { skip: !localBuild }, async () => {
    const { routes } = JSON.parse(await readFile('.vercel/output/config.json', 'utf8'));
    for (const [path, target] of [
        ['/in/resize/', '/en-in/#resize'],
        ['/fr/editor/', '/fr/'],
        ['/ru/index.html', '/ru/'],
    ]) {
        const route = routes.find(rule => rule.src && new RegExp(rule.src).test(path));
        assert.equal(route?.dest, '_render', path);
        assert.equal(route.status, undefined, path);
        const response = await fetch(new URL(path, base), { redirect: 'manual' });
        assert.equal(response.status, 301, path);
        assert.equal(response.headers.get('location'), target, path);
    }
    for (const path of ['/vn/shop', '/de/zh-TW.html', '/ja/unrelated/']) {
        const response = await fetch(new URL(path, base), { redirect: 'manual' });
        assert.equal(response.status, 404, path);
        assert.match(await response.text(), /<meta[^>]*noindex/i, path);
    }
});

test('sitemap targets are indexable and internal links resolve without redirects', { skip: !localBuild }, async () => {
    const xml = await readFile('.vercel/output/static/sitemap-0.xml', 'utf8');
    const urls = new Set(locations(xml));
    assert.ok(urls.has(CONFIG.website + '/'));
    const alternates = new Map();
    const inbound = new Set();
    for (const [, href] of xml.matchAll(/<xhtml:link[^>]+href="([^"]+)"/g)) {
        assert.ok(urls.has(href), 'Missing sitemap alternate ' + href);
    }
    for (const url of urls) {
        const { origin, pathname } = new URL(url);
        assert.equal(origin, CONFIG.website);
        assert.doesNotMatch(pathname, /^\/[^/]+\/(privacy-policy|terms-of-service)\/$/);
        const response = await fetch(new URL(pathname, base), { redirect: 'manual' });
        assert.equal(response.status, 200, url);
        assert.doesNotMatch(response.headers.get('x-robots-tag') || '', /noindex/i, url);
        const html = await response.text();
        assert.deepEqual(Array.from(html.matchAll(/rel="canonical" href="([^"]+)"/g), m => m[1]), [url]);
        assert.doesNotMatch(html, /<meta[^>]*noindex/i, url);
        const languages = new Set();
        alternates.set(url, languages);
        for (const [, tag, href] of html.matchAll(/<(a\s|link\s[^>]*rel="alternate")[^>]*?href="([^"]+)"/g)) {
            const link = new URL(href, url);
            if (link.origin !== origin) continue;
            const target = origin + link.pathname;
            assert.ok(urls.has(target), url + ' links to ' + target);
            if (tag.startsWith('link')) languages.add(target);
            else if (target !== url) inbound.add(target);
        }
    }
    for (const [url, languages] of alternates) {
        for (const other of languages) {
            assert.ok(alternates.get(other).has(url), other + ' lacks a return link to ' + url);
        }
    }
    assert.deepEqual([...urls].filter(url => !inbound.has(url)), [], 'Pages without incoming links');
});
