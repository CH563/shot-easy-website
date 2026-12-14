import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import { mirrorModel } from '../integrations/tool-models.mjs';

test('only advertise a local model after its parts match the full digest in order', async t => {
    const dir = await mkdtemp(join(tmpdir(), 'shoteasy-model-'));
    t.after(() => rm(dir, { recursive: true, force: true }));
    const base = pathToFileURL(dir + '/');
    const manifestURL = new URL('model/manifest.json', base);
    const manifest = {
        files: [{
            path: 'onnx/model', size: 6, parts: ['onnx/a', 'onnx/b'],
            sha256: createHash('sha256').update('abcdef').digest('hex')
        }]
    };
    await mkdir(new URL('model/', base));
    await writeFile(manifestURL, JSON.stringify(manifest));

    await assert.rejects(mirrorModel(base, 'model/', async () => new Response('bad')), /Invalid model/);
    assert.deepEqual(JSON.parse(await readFile(manifestURL)), manifest);
    await assert.rejects(readFile(new URL('model/onnx/a', base)), { code: 'ENOENT' });

    await mirrorModel(base, 'model/', async url => new Response(url.endsWith('/a') ? 'abc' : 'def'));
    assert.deepEqual(JSON.parse(await readFile(manifestURL)), { ...manifest, mirrored: true });
    assert.equal(await readFile(new URL('model/onnx/b', base), 'utf8'), 'def');
});
