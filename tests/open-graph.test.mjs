import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

test('layout uses the redesigned 1200x630 OG image by default', () => {
  const layout = readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');
  assert.ok(layout.includes('/og-image.png?v=2'));
  assert.ok(layout.includes('width: isDefaultOgImage ? 1200 : undefined'));
  assert.ok(layout.includes('height: isDefaultOgImage ? 630 : undefined'));
  assert.ok(existsSync(new URL('../public/og-image.png', import.meta.url)));
  const png = readFileSync(new URL('../public/og-image.png', import.meta.url));
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(layout.includes('imageAlt,'));
  assert.ok(layout.includes('alt: imageAlt'));
});

test('layout emits complete Open Graph and Twitter metadata', () => {
  const layout = readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');
  for (const token of ['description: headDesc', "siteName: 'ShotEasy'", 'locale: ogLocale', 'localeAlternate: ogLocaleAlternate', 'secureUrl: ogImage', 'type: ogImageType', 'title: ogTitle', 'image: ogImage']) {
    assert.ok(layout.includes(token), `Layout should include ${token}`);
  }
  assert.ok(layout.includes('new URL(image, CONFIG.website)'), 'relative page images should be resolved to absolute OG URLs');
});

test('blog fallback cover uses the OG image', () => {
  assert.ok(readFileSync(new URL('../src/pages/blog/[slug].astro', import.meta.url), 'utf8').includes("'/og-image.png'"));
  assert.ok(readFileSync(new URL('../src/pages/blog/index.astro', import.meta.url), 'utf8').includes("'/og-image.png'"));
});
