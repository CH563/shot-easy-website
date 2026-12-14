import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import test from 'node:test';
import { CONFIG } from '../src/lib/config.js';
import { directory, toolUrl, workspaces, workspaceLocales } from '../src/lib/toolRegistry.js';
import { convertModeLocales, getRelativeLocaleUrl } from '../src/lib/localePaths.js';
import { convertModes } from '../src/lib/convertModePages.js';
import converter from '../src/i18n/en/convert.js';
import tools from '../src/vendor/fizzdoc/tools.json' with { type: 'json' };

// Run node tests/llms.test.mjs --write to refresh just the registry-backed sections.
const file = new URL('../public/llms.txt', import.meta.url);
const original = await readFile(file, 'utf8');
const start = '## Tools by category\n\n';
const end = '## Privacy and processing\n';
const from = original.indexOf(start);
const to = original.indexOf(end);
assert.ok(from >= 0 && to > from, 'Cannot locate the tool directory in llms.txt');

const headings = {
    pdf: 'PDF editing, page organization and protection',
    convert: 'PDF and document conversion',
    office: 'Office documents and notes',
    images: 'Image editing and metadata',
    video: 'Video effects and formatting',
    audio: 'Audio editing and transcription',
    more: 'Diagrams and device transfer'
};
const names = new Map(tools.map(({ slug, name }) => [slug, name]));
names.set('drop', 'Transfer files between paired devices');
names.set('video-filters-effects', 'Video filters, effects and voiceover');
names.set('audio-to-text', 'Transcribe audio or video and create subtitles');
names.set('mermaid-to-image', 'Mermaid diagrams to PNG or SVG');

function section(title, items, label, href) {
    assert.ok(title && items.length, 'Missing section title or tools');
    const rows = items.map(item => {
        const name = label(item);
        assert.ok(name, 'Missing label for ' + (item.slug || item.value));
        return `- [${name}](${CONFIG.website}${href(item)})`;
    });
    return '### ' + title + '\n\n' + rows.join('\n') + '\n\n';
}

let listing = '';
for (const [category, entries] of Object.entries(Object.groupBy(workspaces, item => item.category))) {
    listing += section(headings[category], entries, item => names.get(item.slug), item => toolUrl(item.slug, 'en'));
}
listing += '## File converters by format\n\n';
for (const [group, modes] of Object.entries(Object.groupBy(convertModes, item => item.group))) {
    listing += section(converter.tool.groups[group], modes, mode => converter.tool.modes[mode.labelKey], mode => '/convert/' + mode.value + '/');
}
const updated = original.slice(0, from + start.length) + listing + original.slice(to);
if (process.argv.includes('--write') && updated !== original) await writeFile(file, updated);
const text = await readFile(file, 'utf8');

test('llms.txt lists each current tool and converter in its category', () => {
    assert.equal(text, updated, 'Refresh with node tests/llms.test.mjs --write');
});

test('llms.txt uses unique canonical English routes, including native tools and public guides', () => {
    const links = Array.from(text.matchAll(/^- \[[^\n]+?\]\((https:\/\/[^)]+)\)$/gm), match => match[1]);
    const urls = new Set(links);
    assert.equal(urls.size, links.length, 'Duplicate discovery links');
    const paths = [
        '/tools/', '/agents.md', '/faqs.md', '/sitemap.xml', '/sitemap-index.xml', '/robots.txt',
        ...directory.map(({ slug }) => new URL(toolUrl(slug, 'en'), CONFIG.website).pathname),
        ...convertModes.map(({ value }) => '/convert/' + value + '/')
    ];
    for (const path of paths) assert.ok(urls.has(CONFIG.website + path), path);
    for (const url of urls) {
        const { pathname, search, hash } = new URL(url);
        assert.equal(search + hash, '', url);
        if (/^\/(tools|convert)\//.test(pathname)) assert.ok(paths.includes(pathname), url);
    }
});

const guides = ['llms.txt', 'agents.md', 'faqs.md'];
const content = await Promise.all(guides.map(name => readFile(new URL('../public/' + name, import.meta.url), 'utf8')));
const siteLinks = new Set(content.flatMap(guide =>
    Array.from(guide.matchAll(/\]\((https:\/\/[^)]+)\)/g), match => match[1])
        .filter(link => new URL(link).origin === CONFIG.website)
));

test('the public guides cross-link and use direct, public tool routes', () => {
    const validPaths = new Set(Array.from(text.matchAll(/\]\((https:\/\/[^)]+)\)/g), match => new URL(match[1]).pathname));
    validPaths.add('/llms.txt');
    for (const guide of content.slice(1)) {
        assert.match(guide, /^# ShotEasy /);
        assert.ok(guide.includes(CONFIG.website + '/tools/'));
        assert.ok(guide.includes(CONFIG.website + '/privacy-policy/'));
    }
    for (const url of siteLinks) assert.ok(validPaths.has(new URL(url).pathname), url);
});

test('published guides and sitemap cover the current localized tool catalog', { skip: !process.env.GEO_CHECK_BUILD }, async () => {
    const built = name => readFile(new URL('../.vercel/output/static/' + name, import.meta.url), 'utf8');
    for (const [index, name] of guides.entries()) assert.equal(await built(name), content[index], name);
    const sitemap = await built('sitemap.xml');
    const urls = new Set(Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]));
    const check = path => assert.ok(urls.has(CONFIG.website + path), path);
    for (const locale of workspaceLocales) {
        for (const { slug } of workspaces) check(toolUrl(slug, locale));
    }
    for (const locale of convertModeLocales) {
        for (const { value } of convertModes) check(getRelativeLocaleUrl(locale, '/convert/' + value));
    }
    for (const url of siteLinks) {
        const { pathname } = new URL(url);
        if (pathname.endsWith('/')) check(pathname);
    }
});
