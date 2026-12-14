// Keep the worker, WASM and language files at stable same-origin URLs in
// both Astro dev and production. No model weights go into the JS bundle.
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const dist = dirname(require.resolve('onnxruntime-web'));
export const webgpu = join(dist, 'ort.webgpu.min.mjs');

// Whisper runs on CPU. Keep its JS loader paired with the exact WASM
// binary below without overriding the existing editor's Transformers 3.x.
const speechDist = dirname(require.resolve('speech-transformers'));
export function speechRuntime() {
  return {
    name: 'shoteasy-whisper-wasm',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source === 'onnxruntime-web/webgpu' && importer && dirname(importer) === speechDist) {
        return join(dist, 'ort.wasm.min.mjs');
      }
    }
  };
}

const files = new Map();
// Use the ESM exports paired with the locked @ffmpeg/core version. The
// same-origin module worker imports this JS and supplies its WASM URL.
const ffmpegDist = join(dirname(require.resolve('@ffmpeg/core')), '..', 'esm');
for (const name of ['ffmpeg-core.js', 'ffmpeg-core.wasm']) {
  files.set('ffmpeg/0.12.10/' + name, join(ffmpegDist, name));
}
for (const [pkg, path] of [
  ['tesseract.js', 'dist/worker.min.js'],
  ['tesseract.js-core', 'tesseract-core-simd-lstm.js'],
  ['tesseract.js-core', 'tesseract-core-simd-lstm.wasm'],
  ['@tesseract.js-data/eng', '4.0.0_best_int/eng.traineddata.gz']
]) {
  files.set('ocr/' + path.split('/').pop(), join(dirname(require.resolve(pkg + '/package.json')), path));
}
for (const ext of ['mjs', 'wasm']) {
  for (const [folder, variant] of [['whisper', ''], ['bg', '.asyncify']]) {
    const name = 'ort-wasm-simd-threaded' + variant + '.' + ext;
    files.set(folder + '/ort/' + name, join(dist, name));
  }
}

export function toolAssets() {
  return {
    name: 'shoteasy-local-tool-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = files.get(req.url?.split('?')[0].slice(1));
        if (!path) return next();
        res.setHeader('Content-Type', path.endsWith('.wasm') ? 'application/wasm' :
          path.endsWith('.gz') ? 'application/gzip' : 'text/javascript');
        res.end(readFileSync(path));
      });
    },
    generateBundle() {
      if (this.environment?.config.build.ssr) return;
      for (const [fileName, path] of files) this.emitFile({ type: 'asset', fileName, source: readFileSync(path) });
    }
  };
}
