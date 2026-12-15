import assert from 'node:assert/strict';
import test from 'node:test';
import { CONFIG } from '../src/lib/config.js';
import { getPdfSplitCopy } from '../src/i18n/pdfSplit.js';
import { getPdfToolsCopy } from '../src/i18n/pdfTools.js';
import { convertModes } from '../src/lib/convertModePages.js';
import { convertModeLocales, getRelativeLocaleUrl } from '../src/lib/localePaths.js';
import { pdfWorkspaces, workspaceMetadata } from '../src/lib/pdfWorkspaceSeo.js';
import { directory, toolUrl, workspaces, workspaceLocales } from '../src/lib/toolRegistry.js';

const base = process.env.NAVIGATION_BASE_URL;
const local = base && ['127.0.0.1', 'localhost', '[::1]'].includes(new URL(base).hostname);
const pdf = workspaces.filter(tool => ['pdf', 'convert'].includes(tool.category));

test('PDF hub and split have dedicated metadata and instructions in every language', () => {
    for (const lookup of [getPdfToolsCopy, getPdfSplitCopy]) {
        const pages = CONFIG.locals.map(locale => lookup(locale));
        for (const key of ['title', 'description', 'keywords', 'h1']) {
            assert.ok(pages.every(t => t[key]?.trim()), key);
            assert.equal(new Set(pages.map(t => t[key])).size, pages.length, key);
        }
        assert.ok(pages.every(t => t.faq?.length && t.tip));
    }
});

test('PDF workspaces have distinct search copy and link to other valid tools', () => {
    assert.deepEqual(Object.keys(pdfWorkspaces).sort(), pdf.map(t => t.slug).sort());
    const pages = pdf.map(tool => workspaceMetadata(tool, 'en', tool.category));
    for (const key of ['title', 'description', 'keywords']) {
        assert.ok(pages.every(page => page[key]?.trim()), key);
        assert.equal(new Set(pages.map(page => page[key])).size, pages.length, key);
    }
    for (const [slug, entry] of Object.entries(pdfWorkspaces)) {
        assert.ok(!entry.related.includes(slug));
        assert.equal(new Set(entry.related).size, entry.related.length);
        assert.ok(entry.related.every(id => directory.some(tool => tool.slug === id)), slug);
    }
    for (const locale of CONFIG.locals) {
        const href = toolUrl('pdf-to-png', locale);
        assert.equal(href, convertModeLocales.includes(locale)
            ? getRelativeLocaleUrl(locale, 'convert/pdf-to-images')
            : getRelativeLocaleUrl(locale, 'convert') + '?mode=pdf-to-images');
    }
});

async function htmlFor(path) {
    const response = await fetch(new URL(path, base), { redirect: 'manual', signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200, path);
    return response.text();
}

function checkPage(html, path, parent) {
    const head = html.split('</head>')[0];
    assert.match(head, /<title>[^<]+<\/title>/, path);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, path);
    assert.ok(head.includes('rel="canonical" href="' + CONFIG.website + path + '"'), path);
    for (const name of ['description', 'keywords']) {
        const tags = (head.match(/<meta\b[^>]+>/g) || []).filter(tag => tag.includes('name="' + name + '"'));
        assert.equal(tags.length, 1, name + path);
        assert.match(tags[0], /content="[^"]+"/, path);
    }
    const data = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
        .flatMap(([, json]) => { const item = JSON.parse(json); return item['@graph'] || [item]; });
    const app = data.find(item => item['@type']?.includes('WebApplication'));
    assert.equal(app?.url, CONFIG.website + path, path);
    assert.ok(app.name && app.description && app.keywords, path);
    const crumbs = data.find(item => item['@type'] === 'BreadcrumbList').itemListElement;
    assert.equal(crumbs.at(-1).item, app.url, path);
    assert.equal(crumbs.at(-1).name, app.name, path);
    if (parent) {
        assert.equal(crumbs.at(-2).item, CONFIG.website + parent, path);
        assert.ok(html.includes('href="' + parent + '"'), path);
    }
    return app;
}

test('built homepages expose all three stores and scope SVG colours to their icons', { skip: !local }, async () => {
    for (const locale of CONFIG.locals) {
        const html = await htmlFor(getRelativeLocaleUrl(locale));
        const nav = html.match(/<nav[^>]*class="extension-links"[^>]*>([\s\S]+?)<\/nav>/)?.[1];
        assert.ok(nav, locale);
        assert.match(nav, /href="https:\/\/addons.mozilla.org\/firefox\/addon\/shoteasy\/"/);
        assert.ok(nav.includes('chromewebstore.google.com') && nav.includes('microsoftedge.microsoft.com'));
        const labels = [...nav.matchAll(/<span class="store-label"[^>]*>(.*?)<\/span>\s*<\/span>/gs)]
            .map(([, text]) => text.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
        assert.deepEqual(labels, ['Chrome Web store', 'Firefox Addons', 'Edge Addons'], locale);
        assert.equal((nav.match(/class="store-link"/g) || []).length, 3);
        for (const [link] of nav.matchAll(/<a\b[^>]+>/g)) {
            assert.match(link, /target="_blank"/);
            assert.match(link, /rel="noopener noreferrer"/);
            assert.match(link, /data-google-vignette="false"/);
        }
        for (const [, name, card] of nav.matchAll(/data-store="([^"]+)"(.*?)(?=<div class="store-card"|$)/gs)) {
            if (!card.includes('data-checked-at=')) continue; // Expired data leaves the install link intact.
            assert.match(card, /class="store-users"/);
            if (!card.includes('class="store-rating"')) continue;
            if (name === 'Chrome') assert.match(card, /nmppkehciohcgcehlnifgeokgioidknh\/reviews"/);
            if (name === 'Firefox') assert.match(card, /shoteasy\/reviews\/"/);
            if (name === 'Edge') assert.doesNotMatch(card, /class="store-reviews"/);
        }
        const ids = [...nav.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id);
        assert.equal(ids.length, new Set(ids).size);
        for (const [, id] of nav.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(id), id);
    }
});

test('built directories expose labelled converter icons, PDF tools and localized breadcrumbs', { skip: !local }, async () => {
    for (const lang of CONFIG.locals) {
        const convert = getRelativeLocaleUrl(lang, 'convert');
        const hub = getRelativeLocaleUrl(lang, 'pdf-tools');
        const split = getRelativeLocaleUrl(lang, 'pdf-split');
        const html = await htmlFor(convert);
        assert.equal(checkPage(html, convert).featureList.length, convertModes.length, lang);
        assert.equal((html.split('id="all-converters"')[1]?.match(/data-format="/g) || []).length, convertModes.length, lang);
        const pdfHtml = await htmlFor(hub);
        assert.equal(checkPage(pdfHtml, hub).featureList.length, 28, lang);
        assert.equal((pdfHtml.split('id="pdf-catalog"')[1]?.match(/data-format="/g) || []).length, 11, lang);
        assert.ok(pdfHtml.includes('href="' + convert + '#all-converters"'), lang);
        checkPage(await htmlFor(split), split, hub);
        if (convertModeLocales.includes(lang)) {
            for (const { value } of convertModes) {
                const path = convert + value + '/';
                checkPage(await htmlFor(path), path, convert);
            }
        }
        if (workspaceLocales.includes(lang)) {
            const keywords = new Set();
            for (const { slug } of pdf) {
                const path = toolUrl(slug, lang);
                keywords.add(checkPage(await htmlFor(path), path, hub).keywords);
            }
            assert.equal(keywords.size, pdf.length, lang);
        }
    }
});
