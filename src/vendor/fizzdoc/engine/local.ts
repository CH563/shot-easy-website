// Adapted for the PDF.js and browser stream types used by ShotEasy. See README.md.
// Conversions that don't need qpdf. Office files (.docx/.xlsx/.pptx, including Google Docs,
// Sheets and Slides downloads) are ZIP packages, so fflate is enough to work on them.
import { strFromU8, strToU8, unzipSync, zipSync, type Zippable } from 'fflate';

export interface Output {
  blob: Blob;
  name: string;
  /** Human summary, e.g. "3 images". */
  summary: string;
  /** UI keys of things worth knowing about the result, listed under it. */
  notes?: string[];
}

export class LocalError extends Error {
  constructor(
    readonly code:
      | 'NOT_OFFICE' | 'NO_IMAGES' | 'BAD_IMAGE' | 'PDF_PASSWORD' | 'INVALID_PDF' | 'BAD_SIZE' | 'BAD_SCALE' | 'TOO_LARGE'
      | 'BAD_TARGET' | 'TARGET_TOO_SMALL' | 'NO_TEXT' | 'NO_IMAGE_TEXT' | 'NO_WATERMARK' | 'BAD_JSON' | 'BAD_JSON_AT' | 'SHEET_TOO_BIG'
      | 'NO_DIAGRAM' | 'BAD_DIAGRAM' | 'NO_AUDIO_TRACK' | 'NO_SPEECH' | 'SETUP_FAILED' | 'TRANSCRIBE_FAILED'
      | 'BG_SETUP_FAILED' | 'BACKGROUND_FAILED' | 'IMAGE_TOO_LARGE' | 'BAD_VIDEO' | 'NO_VIDEO_ENCODER' | 'VIDEO_TOO_LONG',
    /** Values for the message, e.g. { line: 3, column: 5 }. */
    readonly vars?: Record<string, number | string>,
  ) {
    super(code);
  }
}

export const baseName = (file: File) => file.name.replace(/\.[^.]+$/, '');
export const bytes = async (file: Blob) => new Uint8Array(await file.arrayBuffer());

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
export type PdfDoc = Awaited<ReturnType<PdfJs['getDocument']>['promise']>;
type PdfPage = Awaited<ReturnType<PdfDoc['getPage']>>;

/** Opens a PDF with pdf.js (legacy = polyfilled for browsers from 2023 on); a password or a damaged file becomes a LocalError. */
export async function openPdf(data: Blob | Uint8Array): Promise<PdfDoc> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  // In Node (unit tests) pdf.js runs in-process; in the browser it uses its bundled worker.
  if (typeof window !== 'undefined') {
    pdfjs.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')).default;
  }
  try {
    return await pdfjs.getDocument({ data: data instanceof Uint8Array ? data : await bytes(data) }).promise;
  } catch (error) {
    throw new LocalError((error as { name?: string }).name === 'PasswordException' ? 'PDF_PASSWORD' : 'INVALID_PDF');
  }
}

/** Draws a page at `dpi` on white paper (PDFs assume it, and JPEG has no transparency) and encodes it. */
export async function renderPage(page: PdfPage, dpi: number, type: 'image/jpeg' | 'image/png', quality?: number) {
  const viewport = page.getViewport({ scale: dpi / 72 }); // PDF units are 1/72 inch
  const canvas = new OffscreenCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: context as unknown as CanvasRenderingContext2D, viewport }).promise;
  return { blob: await canvas.convertToBlob({ type, quality }), width: canvas.width, height: canvas.height };
}

function openPackage(data: Uint8Array) {
  try {
    const entries = unzipSync(data);
    if (!entries['[Content_Types].xml']) throw new Error();
    return entries;
  } catch {
    throw new LocalError('NOT_OFFICE');
  }
}

// Fields shown by "Inspect document" in Office; dates are kept because blanking them breaks validation.
const CORE_FIELDS = ['dc:creator', 'cp:lastModifiedBy', 'dc:title', 'dc:subject', 'dc:description', 'cp:keywords', 'cp:category', 'cp:contentStatus'];
const APP_FIELDS = ['Company', 'Manager', 'HyperlinkBase'];

const blank = (xml: string, tags: string[]) =>
  tags.reduce((out, tag) => out.replace(new RegExp(`<${tag}(\\s[^>]*)?>[\\s\\S]*?</${tag}>`, 'g'), `<${tag}$1></${tag}>`), xml);

/** Removes author, editor, company, title and the embedded first-page thumbnail. Content is untouched. */
export async function cleanOffice(file: File): Promise<Output> {
  const entries = openPackage(await bytes(file));
  const edit = (path: string, change: (xml: string) => string) => {
    if (entries[path]) entries[path] = strToU8(change(strFromU8(entries[path])));
  };
  edit('docProps/core.xml', (xml) => blank(xml, CORE_FIELDS));
  edit('docProps/app.xml', (xml) => blank(xml, APP_FIELDS));
  edit('docProps/custom.xml', (xml) => xml.replace(/(<vt:[a-z0-9]+>)[\s\S]*?(<\/vt:[a-z0-9]+>)/gi, '$1$2'));
  const thumbnail = Object.keys(entries).find((path) => /^docProps\/thumbnail\.\w+$/.test(path));
  if (thumbnail) {
    delete entries[thumbnail];
    // The package must not point at a part that no longer exists, or Office reports the file as damaged.
    edit('_rels/.rels', (xml) => xml.replace(new RegExp(`<Relationship[^>]*Target="/?${thumbnail.replace('.', '\\.')}"[^>]*/>`), ''));
  }
  const zipped = zipSync(entries as Zippable, { level: 6 });
  const extension = file.name.split('.').pop() ?? 'docx';
  return { blob: new Blob([zipped as Uint8Array<ArrayBuffer>], { type: file.type }), name: `${baseName(file)}-clean.${extension}`, summary: 'Metadata removed' };
}

/** Collects every picture embedded in a Word, Excel or PowerPoint file into one ZIP. */
export async function extractOfficeImages(file: File): Promise<Output> {
  const entries = openPackage(await bytes(file));
  const media: Zippable = {};
  for (const [path, data] of Object.entries(entries)) {
    const match = /^(?:word|xl|ppt)\/media\/(.+)$/.exec(path);
    if (match) media[match[1]] = [data, { level: 0 }];
  }
  const count = Object.keys(media).length;
  if (!count) throw new LocalError('NO_IMAGES');
  const zipped = zipSync(media);
  return {
    blob: new Blob([zipped as Uint8Array<ArrayBuffer>], { type: 'application/zip' }),
    name: `${baseName(file)}-images.zip`,
    summary: `${count} ${count === 1 ? 'image' : 'images'}`,
  };
}

/** One page per image, sized to the image. JPEG and PNG are embedded as-is; other formats go through a canvas. */
export async function imagesToPdf(files: File[]): Promise<Output> {
  const { PDFDocument } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  for (const file of files) {
    let data = await bytes(file);
    let type = file.type;
    if (type !== 'image/jpeg' && type !== 'image/png') {
      // WebP, GIF, BMP, AVIF…: the browser decodes them, we store a high-quality JPEG.
      try {
        const bitmap = await createImageBitmap(file);
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
        canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
        data = await bytes(await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.92 }));
        type = 'image/jpeg';
      } catch {
        throw new LocalError('BAD_IMAGE');
      }
    }
    let image;
    try {
      image = type === 'image/png' ? await pdf.embedPng(data) : await pdf.embedJpg(data);
    } catch {
      throw new LocalError('BAD_IMAGE');
    }
    pdf.addPage([image.width, image.height]).drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
  }
  const saved = await pdf.save();
  const pages = files.length;
  return {
    blob: new Blob([saved as Uint8Array<ArrayBuffer>], { type: 'application/pdf' }),
    name: `${baseName(files[0])}${pages > 1 ? '-and-more' : ''}.pdf`,
    summary: `${pages} ${pages === 1 ? 'page' : 'pages'}`,
  };
}

/** Renders every page to a JPEG (or PNG) at `dpi` (150 by default) with pdf.js; several pages come back as a ZIP. */
export async function pdfToImages(file: File, format: 'jpg' | 'png' = 'jpg', dpi = 150): Promise<Output> {
  const doc = await openPdf(file);
  // Every page's JPEG is held in memory until the ZIP is built; stream the ZIP if
  // 1000-page PDFs on phones become a real use case.
  const images: Zippable = {};
  const name = baseName(file);
  let last: Blob | undefined;
  for (let number = 1; number <= doc.numPages; number++) {
    const page = await doc.getPage(number);
    last = (await (format === 'png' ? renderPage(page, dpi, 'image/png') : renderPage(page, dpi, 'image/jpeg', 0.9))).blob;
    images[`${name}-page-${String(number).padStart(3, '0')}.${format}`] = [await bytes(last), { level: 0 }];
    page.cleanup();
  }
  const pages = doc.numPages;
  await doc.loadingTask.destroy();
  if (pages === 1) return { blob: last!, name: `${name}.${format}`, summary: '1 image' };
  return { blob: new Blob([zipSync(images) as Uint8Array<ArrayBuffer>], { type: 'application/zip' }), name: `${name}-images.zip`, summary: `${pages} images` };
}
