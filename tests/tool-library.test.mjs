import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { CONFIG } from '../src/lib/config.js';
import { clipboardFiles } from '../src/lib/clipboardFiles.js';
import { directory, nativeRoutes, toolUrl, workspaces, workspaceLocales } from '../src/lib/toolRegistry.js';

const source = JSON.parse(await readFile(new URL('../src/vendor/fizzdoc/tools.json', import.meta.url)));
const base = process.env.NAVIGATION_BASE_URL;
const local = base && ['127.0.0.1', 'localhost', '[::1]'].includes(new URL(base).hostname);

test('each upstream task has one owner, and existing tools keep their routes', () => {
    const slugs = directory.flatMap(tool => [tool.slug, ...tool.variants]);
    assert.equal(source.length, 98);
    assert.deepEqual(slugs.sort(), source.map(t => t.slug).sort());
    assert.equal(new Set(slugs).size, slugs.length);
    assert.equal(workspaces.length + Object.keys(nativeRoutes).length, directory.length);
    for (const lang of CONFIG.locals) {
        const hrefs = directory.map(t => toolUrl(t.slug, lang));
        assert.equal(new Set(hrefs).size, hrefs.length);
    }
    assert.equal(toolUrl('merge-pdf', 'en'), '/pdf-tools/');
    assert.equal(toolUrl('split-pdf', 'zh-CN'), '/zh-CN/pdf-split/');
    assert.equal(toolUrl('image-to-text', 'zh-CN'), '/zh-CN/ocr-pdf/?mode=image');
    assert.equal(toolUrl('word-to-pdf', 'ru'), '/tools/word-to-pdf/');
});

test('paste handles file and item representations once and respects editable fields', () => {
    const image = new File(['test'], 'test.png', { type: 'image/png' });
    const pdf = new File(['test'], 'report.pdf', { type: 'application/pdf' });
    const items = [{ kind: 'string' }, { kind: 'file', getAsFile: () => null }, { kind: 'file', getAsFile: () => image }];
    const clipboardData = { files: [pdf, image], items };
    const accepted = file => file.type === 'image/png';
    assert.deepEqual(clipboardFiles({ clipboardData }, accepted), [image]);
    assert.deepEqual(clipboardFiles({ clipboardData: { items } }, accepted), [image]);
    assert.deepEqual(clipboardFiles({ clipboardData: { files: [pdf] } }, accepted), []);
    for (const event of [{ clipboardData: null }, { defaultPrevented: true }, { target: { isContentEditable: true } },
        { target: { closest: selector => selector.includes('textarea') } }]) {
        assert.deepEqual(clipboardFiles({ clipboardData, ...event }, accepted), []);
    }
});

async function page(path, status = 200) {
    const response = await fetch(new URL(path, base), { redirect: 'manual' });
    assert.equal(response.status, status, path);
    return response.text();
}

test('catalog, search, native modes and unknown routes in the built site', { skip: !local }, async () => {
    const list = await page('/tools/');
    const search = JSON.parse(await page('/api/tool-index?lang=en'));
    assert.equal(search.length, directory.length);
    for (const { slug, href } of search) {
        assert.equal(href, toolUrl(slug, 'en'));
        assert.ok(list.includes('href="' + href + '"'), href);
        if (Object.hasOwn(nativeRoutes, slug)) {
            const html = await page(href);
            assert.ok(html.includes('<h1'), href);
        }
    }
    for (const [path, op] of [['/image-compressor/?mode=target', 'image-convert'], ['/qr-code-generator/?mode=design', 'qr'],
        ['/qr-scanner/?mode=barcode', 'qr-scan'], ['/ocr-pdf/?mode=image', 'image-ocr']]) {
        assert.ok((await page(path)).includes('class="local-tools" data-tool="' + op + '"'), path);
    }
    for (const path of ['/tools/not-a-tool/', '/zh-CN/tools/merge-pdf/']) await page(path, 404);
    await page('/ru/tools/rotate-pdf/', 302);
});

test('every localized workspace renders its own operation with a usable entry point', { skip: !local }, async () => {
    for (const lang of workspaceLocales) {
        for (const { slug } of workspaces) {
            const path = toolUrl(slug, lang);
            const html = await page(path);
            const { op } = source.find(tool => tool.slug === slug);
            assert.ok(html.includes('class="local-tools" data-tool="' + op + '"'), path);
            assert.ok(/id="(file-input|fizzdrop|notepad|doc-scanner)"/.test(html), path);
            if (['drop', 'notepad', 'redact-pdf', 'redact-image', 'protect-pdf', 'unlock-pdf'].includes(slug)) {
                assert.ok(!/googletagmanager|adsbygoogle\.js/.test(html), path);
            }
        }
    }
});
