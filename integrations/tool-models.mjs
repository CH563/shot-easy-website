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
    }
  }
};
