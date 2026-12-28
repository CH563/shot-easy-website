import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { modelSource } from '../src/vendor/fizzdoc/engine/modelSource.js';

// The source manifests remain usable for offline builds. Advertise the mirror
// only once every part of this model has been verified and written.
export async function mirrorModel(dir, folder, get = fetch) {
  const manifestURL = new URL(folder + 'manifest.json', dir);
  const manifest = JSON.parse(await readFile(manifestURL, 'utf8'));
  const signal = AbortSignal.timeout(30000);
  const files = await Promise.all(manifest.files.map(async file => {
    const hash = createHash('sha256');
    const parts = await Promise.all(file.parts.map(async part => {
      const response = await get(modelSource + folder + part, { signal });
      if (!response.ok) throw new Error(part + ' returned ' + response.status);
      return { part, data: new Uint8Array(await response.arrayBuffer()) };
    }));
    let size = 0;
    for (const { data } of parts) {
      hash.update(data);
      size += data.length;
    }
    if (size !== file.size || hash.digest('hex') !== file.sha256) {
      throw new Error('Invalid model file ' + file.path);
    }
    return parts;
  }));
  for (const { part, data } of files.flat()) {
    const path = new URL(part, manifestURL);
    await mkdir(new URL('.', path), { recursive: true });
    await writeFile(path, data);
  }
  await writeFile(manifestURL, JSON.stringify({ ...manifest, mirrored: true }));
}

// tinyasr speech engine + models (dkaraush/tinyasr, GPL-3.0), mirrored
// same-origin at build time so the page CSP (connect-src 'self') holds and
// visitors never fetch from a third party. Hashes pinned 2026-12-28.
const TINYASR_SOURCE = 'https://dkaraush.github.io/tinyasr/';
const TINYASR_FILES = [
  ['web/tinyasr.wasm', 'tinyasr.wasm', 'feaf674f85b66ff80243397f3c10f103d5eef92ffae277490601ea45af2eb0e7'],
  ['web/tinyasr-relaxed.wasm', 'tinyasr-relaxed.wasm', '02f5b68c069a71596817992adfdfeb1657e979b39fdb9463c48ecbef7acf1e1d'],
  ['models/silero_vad.onnx.gz', 'silero_vad.onnx.gz', '4f4fd094f7d05a852d037c5c190c91fd2c0b87047f4f788da63ad7322e7fbc13'],
  ['models/tinypar.tpar.gz', 'tinypar.tpar.gz', 'e8b35212b43fd673de7fd86ced813fe44a2b126132a52b1c394d227e04917f4c'],
  ['models/zh.tzf.gz', 'zh.tzf.gz', '5c381dab6ed388ac485c957835e3fe0d67edaebf00c98163b0666dabab478eea'],
  ['models/en-ru-uk.tzf.gz', 'en-ru-uk.tzf.gz', '5215d4e6c90b9c119f1267862d83833ba5b6ea9c28c5df4ebefe4265e26f2f53']
];

export async function mirrorTinyasr(dir, get = fetch) {
  await Promise.all(TINYASR_FILES.map(async ([source, name, sha256]) => {
    const response = await get(TINYASR_SOURCE + source, { signal: AbortSignal.timeout(180000) });
    if (!response.ok) throw new Error(source + ' returned ' + response.status);
    const data = new Uint8Array(await response.arrayBuffer());
    if (createHash('sha256').update(data).digest('hex') !== sha256) {
      throw new Error('Invalid tinyasr file ' + source);
    }
    const path = new URL('tinyasr/' + name, dir);
    await mkdir(new URL('.', path), { recursive: true });
    await writeFile(path, data);
  }));
}

export const toolModels = {
  name: 'shoteasy-tool-models',
  hooks: {
    'astro:build:done': async ({ dir, logger }) => {
      if ((process.env.SHOTEASY_MIRROR_MODELS ?? process.env.VERCEL) !== '1') return;
      await Promise.all(['bg/u2netp/', 'whisper/whisper-tiny/'].map(async folder => {
        try {
          await mirrorModel(dir, folder);
          logger.info('Verified local model files for ' + folder);
        } catch (error) {
          logger.warn('Using pinned upstream for ' + folder + ' (' + error.message + ')');
        }
      }));
      try {
        await mirrorTinyasr(dir);
        logger.info('Verified local tinyasr engine and models');
      } catch (error) {
        logger.warn('tinyasr mirror failed (' + error.message + ')');
      }
    }
  }
};
