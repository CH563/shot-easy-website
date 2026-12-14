import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { strFromU8, unzipSync } from 'fflate';
import { PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';
import ts from 'typescript';

// These browser modules use extensionless imports and TS parameter properties.
// Load just the engine files in memory, without a running Vite server.
const engine = new URL('../src/vendor/fizzdoc/engine/', import.meta.url).href;
const loader = registerHooks({
    resolve(id, context, next) {
        if (context.parentURL?.startsWith(engine) && id.startsWith('./')) id += '.ts';
        return next(id, context);
    },
    load(url, context, next) {
        if (!url.startsWith(engine) || !url.endsWith('.ts')) return next(url, context);
        const { outputText } = ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
            compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
        });
        return { format: 'module', shortCircuit: true, source: outputText };
    },
});
const { compressPdfBytes } = await import(engine + 'compress.ts');
const { buildDocxPackage } = await import(engine + 'office.ts');
loader.deregister();

test('PDF to Word connects heading styles and keeps line breaks inside one run', () => {
    const heading = { text: 'Report', fontSize: 18 };
    const body = { text: 'First line\r\nSecond line & more', fontSize: 12 };
    const { zipped } = buildDocxPackage([[heading, body], [heading, body]], { widthPt: 420, heightPt: 560 }, 'Report');
    const parts = unzipSync(zipped);
    assert.match(strFromU8(parts['word/_rels/document.xml.rels']), /Type="[^"]+\/styles" Target="styles.xml"/);
    assert.match(strFromU8(parts['word/styles.xml']), /w:styleId="Heading1"/);
    const document = strFromU8(parts['word/document.xml']);
    assert.match(document, /<w:pStyle w:val="Heading1"/);
    assert.match(document, /First line<\/w:t><w:br\/><w:t xml:space="preserve">Second line &amp; more/);
});

// ASCII85-encoded Flate stream for two RGB pixels, red then green.
const pixels = new TextEncoder().encode('Gb"ZW^qfH3!<<B(!WN~>');
async function imagePdf(width = 2) {
    const doc = await PDFDocument.create();
    doc.addPage();
    const stream = doc.context.stream(pixels, {
        Type: 'XObject', Subtype: 'Image', ColorSpace: 'DeviceRGB', BitsPerComponent: 8,
        Width: width, Height: 1, Filter: ['ASCII85Decode', 'FlateDecode'],
    });
    doc.context.register(stream);
    return doc.save();
}

async function imageFrom(bytes) {
    const { context } = await PDFDocument.load(bytes);
    return context.enumerateIndirectObjects().find(([, stream]) =>
        stream instanceof PDFRawStream && stream.dict.lookup(PDFName.of('Subtype')) === PDFName.of('Image')
    )[1];
}

test('PDF compression unwraps ASCII85 before decoding the original image', async () => {
    let rgba;
    const result = await compressPdfBytes(await imagePdf(), 'medium', {
        async recompressRaw(bytes, width, height) {
            rgba = [...bytes];
            return { width, height, data: Uint8Array.of(255, 216, 255, 217) };
        },
    });
    assert.deepEqual(rgba, [255, 0, 0, 255, 0, 255, 0, 255]);
    const output = await imageFrom(result);
    assert.equal(output.dict.lookup(PDFName.of('Filter')), PDFName.of('DCTDecode'));
});

test('PDF compression keeps the original stream on invalid size or failed encoding', async () => {
    let calls = 0;
    for (const width of [1, 2, 100_000_000]) {
        const result = await compressPdfBytes(await imagePdf(width), 'high', {
            async recompressRaw() { calls++; throw new Error('Cannot encode'); },
        });
        const output = await imageFrom(result);
        assert.deepEqual(output.getContents(), pixels);
        assert.equal(output.dict.lookup(PDFName.of('Filter')).toString(), '[ /ASCII85Decode /FlateDecode ]');
    }
    assert.equal(calls, 1);
});
