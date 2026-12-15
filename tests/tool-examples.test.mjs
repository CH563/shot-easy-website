import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONFIG } from '../src/lib/config.js';
import { toolExamples } from '../src/i18n/toolExamples.js';

const read = path => readFileSync(new URL('..' + path, import.meta.url));
const examples = {
    'merge-pdf': ['PdfToolsPage', 'A.pdf', 'B.pdf'],
    'batch-webp': ['ConvertPage', 'PNG', 'JPG', 'WebP'],
    'compress-jpg': ['CompressorPage', '1200 × 600']
};

test('tool examples have local artwork and localized alternatives describing the illustrated files', () => {
    for (const [kind, [page, ...labels]] of Object.entries(examples)) {
        const svg = read('/public/examples/' + kind + '.svg').toString();
        const template = read('/src/components/' + page + '.astro').toString();
        assert.ok(template.includes('<ToolExample kind="' + kind + '"'), page);
        assert.match(svg, /viewBox="0 0 400 136"/);
        for (const label of labels) assert.ok(svg.includes(label), label);
        for (const locale of CONFIG.locals) {
            const alt = toolExamples[locale]?.[kind];
            assert.ok(alt && labels.every(label => alt.includes(label)), locale + ' ' + kind);
            if (!locale.startsWith('en')) assert.notEqual(alt, toolExamples.en[kind]);
        }
    }
});

test('screenshot guide links use distinct cover images and explain the destination', () => {
    const guides = [
        ['how-to-take-a-screenshot-online', /crop/i],
        ['how-online-screenshot-tools-work-screen-capture-api', /Screen Capture API/i]
    ];
    const covers = guides.map(([slug, topic]) => {
        const markdown = read('/src/content/blog/' + slug + '.md').toString();
        const cover = markdown.match(/^cover: "([^"]+)"/m)?.[1];
        assert.match(markdown.match(/^coverAlt: "([^"]+)"/m)?.[1], topic);
        assert.match(cover, /^\/blog\/.+\.webp$/);
        assert.equal(read('/public' + cover).toString('ascii', 8, 12), 'WEBP');
        return cover;
    });
    assert.notEqual(covers[0], covers[1]);
});
