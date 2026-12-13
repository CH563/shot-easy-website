import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { buildAudioArgs, atempoChain, pitchFilter } from '../src/lib/audioTools.js';
import { getAudioToolsCopy } from '../src/lib/audioToolsCopy.js';

const LOCALES = ['en', 'zh-CN', 'ru', 'uk', 'fr', 'de', 'ko'];

test('copy: every locale has complete audio page copy', () => {
  for (const locale of LOCALES) {
    const copy = getAudioToolsCopy(locale);
    for (const key of ['title', 'description', 'keywords', 'badge', 'h1', 'tip', 'introTitle', 'intro', 'techTitle', 'howTitle', 'faqTitle']) {
      assert.equal(typeof copy[key], 'string', `${locale}.${key} should be a string`);
      assert.ok(copy[key].length > 0, `${locale}.${key} should not be empty`);
    }
    assert.equal(copy.cards.length, 3, `${locale} should have 3 cards`);
    assert.equal(copy.tech.length, 4, `${locale} should have 4 tech items`);
    assert.equal(copy.steps.length, 4, `${locale} should have 4 steps`);
    assert.equal(copy.faqs.length, 4, `${locale} should have 4 FAQs`);
    assert.ok(copy.tool.operations.convert, `${locale} should have tool operations`);
  }
});

test('copy: localized titles differ from English and unknown locale falls back', () => {
  const en = getAudioToolsCopy('en').title;
  for (const locale of LOCALES.filter(lang => lang !== 'en')) assert.notEqual(getAudioToolsCopy(locale).title, en);
  assert.equal(getAudioToolsCopy('xx').title, en);
  assert.equal(getAudioToolsCopy(undefined).title, en);
});

test('args: convert/extract writes audio-only output with selected codec', () => {
  const { args, outputExt } = buildAudioArgs({ operation: 'convert', inputName: 'input.mp4', format: 'opus', bitrate: 128, sampleRate: '48000', channels: '1' });
  assert.equal(outputExt, 'opus');
  assert.deepEqual(args.slice(0, 3), ['-i', 'input.mp4', '-vn']);
  assert.ok(args.includes('libopus'));
  assert.ok(args.includes('128k'));
  assert.ok(args.includes('48000'));
  assert.equal(args.at(-1), 'output.opus');
});

test('args: trim, speed, pitch, fade, loop and metadata are bounded', () => {
  const trimmed = buildAudioArgs({ operation: 'speed', inputName: 'input.wav', duration: 20, trim: { start: 2, end: 8 }, speed: 3 });
  assert.deepEqual(trimmed.args.slice(0, 4), ['-ss', '2.000', '-t', '6.000']);
  assert.ok(trimmed.args.join(' ').includes('atempo=2,atempo=1.5'));
  assert.equal(atempoChain(0.25), 'atempo=0.5,atempo=0.5');
  assert.match(pitchFilter(2), /aresample=48000,asetrate=53878,aresample=48000,atempo=/);
  const fade = buildAudioArgs({ operation: 'fade', inputName: 'input.mp3', duration: 10, trim: { start: 0, end: 10 }, fadeDuration: 2 });
  assert.ok(fade.args.join(' ').includes('afade=t=out:st=8.000:d=2'));
  const loop = buildAudioArgs({ operation: 'loop', inputName: 'input.mp3', loopCount: 3 });
  assert.deepEqual(loop.args.slice(0, 2), ['-stream_loop', '2']);
  const metadata = buildAudioArgs({ operation: 'metadata', inputName: 'input.mp3' });
  assert.ok(metadata.args.includes('-map_metadata'));
});

test('routes, sitemap, locale guard and nav include audio-tools', () => {
  for (const path of [
    'src/pages/audio-tools/index.astro',
    'src/pages/[locale]/audio-tools/index.astro',
    'src/components/AudioToolsPage.astro',
    'src/components/AudioTools.jsx',
    'src/lib/audioTools.js',
    'src/lib/audioToolsCopy.js',
  ]) assert.ok(existsSync(new URL(`../${path}`, import.meta.url)), `${path} should exist`);
  assert.ok(readFileSync(new URL('../astro.config.mjs', import.meta.url), 'utf8').includes("'audio-tools'"));
  assert.ok(readFileSync(new URL('../src/lib/localeGuard.js', import.meta.url), 'utf8').includes("'audio-tools'"));
  for (const locale of ['en', 'ru', 'uk', 'fr']) {
    assert.ok(readFileSync(new URL(`../src/i18n/${locale}/nav.js`, import.meta.url), 'utf8').includes('audioTools'));
  }
  const header = readFileSync(new URL('../src/components/Header.astro', import.meta.url), 'utf8');
  assert.ok(header.includes("item('/audio-tools', 'audioTools')"));
});
