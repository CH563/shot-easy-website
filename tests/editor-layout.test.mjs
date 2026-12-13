import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/lib/config.js';

const base = process.env.NAVIGATION_BASE_URL;
const adScript = /<script\b[^>]*src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/g;

async function render(path) {
    const response = await fetch(new URL(path, base), { redirect: 'manual' });
    assert.equal(response.status, 200, path);
    return response.text();
}

test('all localized photo editors keep auto ads out of the workspace', { skip: !base }, async () => {
    for (const locale of CONFIG.locals) {
        const path = locale === 'en' ? '/' : `/${locale}/`;
        const html = await render(path);
        assert.match(html, /class="photo-workspace"/, path);
        assert.doesNotMatch(html, adScript, path);
    }
});

test('other tools keep a single AdSense loader', { skip: !base }, async () => {
    for (const path of ['/take-a-screenshot/', '/ru/ppt-viewer/', '/zh-CN/image-compressor/']) {
        const html = await render(path);
        assert.equal(html.match(adScript)?.length, 1, path);
    }
});
