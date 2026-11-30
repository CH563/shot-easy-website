import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { progressForBytes } from '../src/lib/ffmpegLoader.js';

test('progressForBytes maps bytes into the requested percentage band', () => {
  assert.equal(progressForBytes(0, 100, 12, 90), 12);
  assert.equal(progressForBytes(50, 100, 12, 90), 51);
  assert.equal(progressForBytes(100, 100, 12, 90), 90);
  assert.equal(progressForBytes(250, 100, 12, 90), 90);
});

test('progressForBytes still moves without a content length', () => {
  const early = progressForBytes(1024, 0, 12, 90);
  const later = progressForBytes(10 * 1024 * 1024, 0, 12, 90);
  assert.ok(early > 12 && early < later && later < 90);
});

test('video and audio tools share the progress loader and show percentages', () => {
  const video = readFileSync(new URL('../src/components/VideoConvert.jsx', import.meta.url), 'utf8');
  const audio = readFileSync(new URL('../src/components/AudioTools.jsx', import.meta.url), 'utf8');
  assert.ok(video.includes('loadFFmpegWithProgress'));
  assert.ok(audio.includes('loadFFmpegWithProgress'));
  assert.ok(video.includes('{progress}%'));
  assert.ok(audio.includes('{progress}%'));
});
