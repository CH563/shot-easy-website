import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { notifyToolSuccess } from '../src/lib/toolSuccess.js';

// Exercise the browser actions in isolation from React and the image codecs.
const source = readFileSync(new URL('../src/lib/utils.js', import.meta.url), 'utf8');
const actions = source.slice(source.indexOf('export const copyAsBlob'), source.indexOf('export const computedSize'));

function browser({ clipboard, click = () => {}, execCommand } = {}) {
    const window = new EventTarget();
    const events = [];
    window.addEventListener('shoteasy:tool-success', event => events.push(event));
    const document = {
        body: { appendChild() {}, removeChild() {} },
        createElement: () => ({ click, select() {} }),
        execCommand,
    };
    const api = vm.runInNewContext(`
        ${notifyToolSuccess.toString()}
        ${actions.replaceAll('export const', 'const')}
        ({ copyAsBlob, copyText, toDownloadFile })
    `, { window, Event, document, navigator: { clipboard }, ClipboardItem: class {} });
    return { ...api, events };
}

test('tool success is inert when rendering on the server', () => {
    assert.doesNotThrow(() => notifyToolSuccess());
});

test('download handoff precedes an event containing no file data', () => {
    const api = browser({ click: () => assert.equal(api.events.length, 0) });
    api.toDownloadFile('blob:input', 'unsupported.doc', { original: true });
    assert.equal(api.events.length, 0);
    api.toDownloadFile('blob:private', 'private.pdf');
    assert.equal(api.events.length, 1);
    assert.equal(api.events[0].detail, undefined);
    const failed = browser({ click() { throw Error('blocked'); } });
    assert.throws(() => failed.toDownloadFile('blob:private', 'private.pdf'), /blocked/);
    assert.equal(failed.events.length, 0);
});

test('copy requires a successful clipboard write or fallback', async () => {
    const image = new Blob(['image'], { type: 'image/png' });
    const api = browser({ clipboard: { async write() {}, async writeText() { throw Error('denied'); } } });
    await assert.rejects(api.copyText('private text'), /denied/);
    await assert.rejects(api.copyAsBlob(null), /Nothing to copy/);
    assert.equal(api.events.length, 0);
    const pending = api.copyAsBlob(image);
    assert.equal(api.events.length, 0);
    await pending;
    assert.equal(api.events.length, 1);
    const fallback = browser({ execCommand: cmd => cmd === 'copy' });
    await fallback.copyText('private text');
    assert.equal(fallback.events.length, 1);
    const denied = browser({ execCommand: () => false });
    await assert.rejects(denied.copyText('private text'), /Copy failed/);
    assert.equal(denied.events.length, 0);
});
