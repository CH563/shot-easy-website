import test from 'node:test';
import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { directoryListings } from '../src/lib/directoryListings.ts';
import { CONFIG } from '../src/lib/config.js';
import { homepageCopy } from '../src/lib/homepageCopy.js';

test('every directory has its own destination and local icon or badge', async () => {
    assert.ok(directoryListings.length >= 6);
    const domains = new Set();
    for (const site of directoryListings) {
        const url = new URL(site.href);
        assert.equal(url.protocol, 'https:');
        assert.ok(!domains.has(url.hostname), site.name);
        domains.add(url.hostname);
        assert.notEqual(Boolean(site.icon), Boolean(site.badge));
        const artwork = site.icon || site.badge;
        assert.match(artwork, /^\/listings\/[\w.-]+$/);
        assert.ok((await stat(new URL('../public' + artwork, import.meta.url))).size > 0);
    }
    for (const locale of CONFIG.locals) {
        const { otherApps, selectPhoto, pasteImage } = homepageCopy[locale];
        assert.ok(otherApps && selectPhoto && pasteImage, locale);
    }
});

const base = process.env.NAVIGATION_BASE_URL;
const links = html => Array.from(html.matchAll(/<a\b[^>]*href="([^"]+)"/g), match => match[1]);
test('personal apps and directory listings stay separate on localized home and tool pages', { skip: !base }, async () => {
    const apps = ['fakeact.fun', 'mail.fakeact.fun', 'noflake.fun', 'sipday.chenlw.com', 'my-corner.chenlw.com', 'oralo.fun'];
    for (const path of ['/', '/zh-CN/', '/ru/ppt-viewer/', '/fr/excel-viewer/']) {
        const response = await fetch(new URL(path, base));
        assert.equal(response.status, 200);
        const html = await response.text();
        const personal = html.match(/<section class="other-apps"[^>]*>([\s\S]*?)<\/section>/)?.[1] || '';
        assert.deepEqual(links(personal).map(href => new URL(href).hostname), path.includes('viewer') ? [] : apps);
        const footer = html.match(/<footer class="site-footer"[^>]*>([\s\S]*?)<\/footer>/)?.[1];
        assert.ok(footer, path);
        const listings = footer.match(/<nav class="directories"[^>]*>([\s\S]*?)<\/nav>\s*<\/div>\s*$/)?.[1];
        assert.ok(listings, path);
        assert.deepEqual(links(listings), directoryListings.map(item => item.href));
        for (const href of links(listings)) assert.equal(links(html).filter(link => link === href).length, 1);
        assert.equal((listings.match(/<img\b/g) || []).length, directoryListings.length);
        const header = html.match(/<header\b[^>]*>([\s\S]*?)<\/header>/)?.[1];
        assert.ok(header && links(header).length);
        assert.equal((header.match(/data-google-vignette="false"/g) || []).length, links(header).length);
    }
});
