import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/lib/config.js';
import { bindResizeLink } from '../src/lib/editorResize.js';

const base = process.env.NAVIGATION_BASE_URL;
const adScript = /<script\b[^>]*src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/g;

function editorFixture(hash = '') {
    const view = new EventTarget();
    view.location = { hash };
    let notify;
    let canvas = null;
    view.MutationObserver = class {
        constructor(callback) { this.callback = callback; }
        observe() { notify = this.callback; }
        disconnect() { notify = undefined; }
    };
    return {
        container: {
            ownerDocument: { defaultView: view },
            querySelector: selector => selector === 'canvas' ? canvas : null
        },
        navigate(hash) {
            view.location.hash = hash;
            view.dispatchEvent(new Event('hashchange'));
        },
        draw() { canvas = {}; notify?.(); },
        pending: () => Boolean(notify)
    };
}

test('resize deep links wait for the image canvas and allow subsequent tool changes', () => {
    const page = editorFixture('#resize');
    let calls = 0;
    const unbind = bindResizeLink(page.container, () => calls++);
    assert.equal(calls, 0);
    assert.ok(page.pending());
    page.draw();
    assert.equal(calls, 1);
    assert.ok(!page.pending());
    page.draw();
    assert.equal(calls, 1, 'redrawing after a different edit must not reopen Resize');
    unbind();
});

test('the default editor stays in crop mode and same-page resize navigation works', () => {
    const page = editorFixture();
    let calls = 0;
    const unbind = bindResizeLink(page.container, () => calls++);
    page.draw();
    assert.equal(calls, 0);
    page.navigate('#resize');
    assert.equal(calls, 1);
    unbind();
    page.navigate('#resize');
    assert.equal(calls, 1);
});

test('navigation and unmount cancel pending resize requests during image load', () => {
    const page = editorFixture('#resize');
    const unbind = bindResizeLink(page.container, () => assert.fail('stale editor update'));
    page.navigate('');
    assert.ok(!page.pending());
    page.navigate('#resize');
    assert.ok(page.pending());
    unbind();
    assert.ok(!page.pending());
    page.draw();
});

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
