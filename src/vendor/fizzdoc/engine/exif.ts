// Zero-dependency JPEG EXIF/GPS reader and lossless metadata stripper (APP1 EXIF/XMP, APP11 C2PA/JUMBF, APP13 IPTC, COM).
// Pure byte parsing so unit tests run directly in Node without browser globals.
import { zipSync } from 'fflate';
import { baseName, type Output } from './local';

export interface ExifInfo {
  make?: string;
  model?: string;
  date?: string;
  software?: string;
  orientation?: number;
  gps?: { lat: number; lon: number };
  hasMetadata: boolean;
  /** C2PA/JUMBF credentials or XMP AI-source markers (DigitalSourceType) found. */
  aiMetadata?: boolean;
}

function readAscii(view: DataView, start: number, len: number): string {
  let out = '';
  for (let i = 0; i < len && start + i < view.byteLength; i++) {
    const ch = view.getUint8(start + i);
    if (ch === 0) break;
    out += String.fromCharCode(ch);
  }
  return out.trim();
}

function readRational(view: DataView, offset: number, le: boolean): number {
  if (offset + 8 > view.byteLength) return 0;
  const num = view.getUint32(offset, le);
  const den = view.getUint32(offset + 4, le);
  return den ? num / den : 0;
}

function parseIfd(view: DataView, tiffStart: number, ifdOffset: number, le: boolean): Map<number, { type: number; count: number; valueOffset: number }> {
  const map = new Map<number, { type: number; count: number; valueOffset: number }>();
  const pos = tiffStart + ifdOffset;
  if (pos + 2 > view.byteLength) return map;
  const count = view.getUint16(pos, le);
  for (let i = 0; i < count; i++) {
    const entry = pos + 2 + i * 12;
    if (entry + 12 > view.byteLength) break;
    const tag = view.getUint16(entry, le);
    const type = view.getUint16(entry + 2, le);
    const cnt = view.getUint32(entry + 4, le);
    const sizes: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
    const total = (sizes[type] ?? 1) * cnt;
    const valueOffset = total <= 4 ? entry + 8 : tiffStart + view.getUint32(entry + 8, le);
    map.set(tag, { type, count: cnt, valueOffset });
  }
  return map;
}

/** Reads common camera, date and GPS tags from a JPEG's EXIF APP1 segment. */
export function readExif(bytes: Uint8Array): ExifInfo {
  const info: ExifInfo = { hasMetadata: false };
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return info;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let pos = 2;
  while (pos + 4 <= bytes.length) {
    if (bytes[pos] !== 0xff) break;
    const marker = bytes[pos + 1];
    if (marker === 0xda || marker === 0xd9) break;
    const segLen = view.getUint16(pos + 2, false);
    if (segLen < 2 || pos + 2 + segLen > bytes.length) break;
    if (marker === 0xe1 || marker === 0xeb || marker === 0xed || marker === 0xfe) info.hasMetadata = true;
    if (marker === 0xeb) info.aiMetadata = true; // APP11 carries C2PA/JUMBF content credentials
    if (marker === 0xe1 && readAscii(view, pos + 4, 6) !== 'Exif') {
      const xmp = new TextDecoder('latin1').decode(bytes.subarray(pos + 4, pos + 2 + Math.min(segLen, 16384)));
      if (/DigitalSourceType|trainedAlgorithmicMedia|compositeWithTrainedAlgorithmicMedia/.test(xmp)) info.aiMetadata = true;
    }
    if (marker === 0xe1 && segLen > 14 && readAscii(view, pos + 4, 6) === 'Exif') {
      const tiff = pos + 10;
      const order = readAscii(view, tiff, 2);
      const le = order === 'II';
      if (order !== 'II' && order !== 'MM') {
        pos += 2 + segLen;
        continue;
      }
      const ifd0Offset = view.getUint32(tiff + 4, le);
      const ifd0 = parseIfd(view, tiff, ifd0Offset, le);
      const str = (m: typeof ifd0, tag: number) => {
        const e = m.get(tag);
        return e ? readAscii(view, e.valueOffset, e.count) : undefined;
      };
      info.make = str(ifd0, 0x010f) || undefined;
      info.model = str(ifd0, 0x0110) || undefined;
      info.software = str(ifd0, 0x0131) || undefined;
      info.date = str(ifd0, 0x0132) || undefined;
      const orient = ifd0.get(0x0112);
      if (orient && orient.valueOffset + 2 <= view.byteLength) info.orientation = view.getUint16(orient.valueOffset, le);

      const exifPtr = ifd0.get(0x8769);
      if (exifPtr && exifPtr.valueOffset + 4 <= view.byteLength) {
        const exifIfd = parseIfd(view, tiff, view.getUint32(exifPtr.valueOffset, le), le);
        info.date = str(exifIfd, 0x9003) || info.date;
      }

      const gpsPtr = ifd0.get(0x8825);
      if (gpsPtr && gpsPtr.valueOffset + 4 <= view.byteLength) {
        const gpsIfd = parseIfd(view, tiff, view.getUint32(gpsPtr.valueOffset, le), le);
        const latRef = str(gpsIfd, 0x0001);
        const latTag = gpsIfd.get(0x0002);
        const lonRef = str(gpsIfd, 0x0003);
        const lonTag = gpsIfd.get(0x0004);
        if (latTag && lonTag && latTag.count >= 3 && lonTag.count >= 3) {
          const dms = (off: number) =>
            readRational(view, off, le) + readRational(view, off + 8, le) / 60 + readRational(view, off + 16, le) / 3600;
          let lat = dms(latTag.valueOffset);
          let lon = dms(lonTag.valueOffset);
          if (latRef === 'S') lat = -lat;
          if (lonRef === 'W') lon = -lon;
          if (Number.isFinite(lat) && Number.isFinite(lon)) {
            info.gps = { lat: Number(lat.toFixed(6)), lon: Number(lon.toFixed(6)) };
          }
        }
      }
    }
    pos += 2 + segLen;
  }
  return info;
}

export interface StripOptions {
  /** Strip EXIF/GPS APP1 segment (camera, date, location). Default true. */
  exif?: boolean;
  /** Strip XMP APP1 segment (editing history). Default true. */
  xmp?: boolean;
  /** Strip IPTC/Photoshop (APP13), C2PA/JUMBF credentials (APP11) and JPEG comments (COM). Default true. */
  iptcAndComments?: boolean;
}

/** A tiny EXIF block holding only the rotation (Orientation tag). */
const orientationOnly = (turn: number) =>
  new Uint8Array([0xff, 0xe1, 0, 34, 0x45, 0x78, 0x69, 0x66, 0, 0, 0x4d, 0x4d, 0, 0x2a, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, turn, 0, 0, 0, 0, 0, 0]);

/** Losslessly strips all or selected metadata segments (EXIF/GPS, XMP, C2PA/JUMBF, IPTC, COM) from a JPEG. */
export function stripJpegMetadata(bytes: Uint8Array, opts: StripOptions = {}): Uint8Array {
  const dropExif = opts.exif ?? true;
  const dropXmp = opts.xmp ?? true;
  const dropOther = opts.iptcAndComments ?? true;
  // Phone photos are often stored sideways with a rotation tag; keep just that tag so they stay upright.
  const turn = dropExif ? readExif(bytes).orientation : undefined;
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return bytes;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const chunks: Uint8Array[] = [bytes.subarray(0, 2)];
  let pos = 2;
  while (pos + 2 <= bytes.length) {
    if (bytes[pos] !== 0xff) {
      chunks.push(bytes.subarray(pos));
      break;
    }
    while (pos + 1 < bytes.length && bytes[pos + 1] === 0xff) pos++;
    if (pos + 2 > bytes.length) break;
    const marker = bytes[pos + 1];
    if (marker === 0xda || marker === 0xd9) {
      chunks.push(bytes.subarray(pos));
      break;
    }
    if (pos + 4 > bytes.length) break;
    const segLen = view.getUint16(pos + 2, false);
    const next = pos + 2 + segLen;
    if (segLen < 2 || next > bytes.length) {
      chunks.push(bytes.subarray(pos));
      break;
    }
    let drop = false;
    if (marker === 0xe1) {
      const header = readAscii(view, pos + 4, 6);
      if (header === 'Exif') {
        drop = dropExif;
        if (drop && turn && turn > 1 && turn <= 8) chunks.push(orientationOnly(turn));
      } else drop = dropXmp;
    } else if (marker === 0xeb || marker === 0xed || marker === 0xfe) {
      drop = dropOther;
    }
    if (!drop) chunks.push(bytes.subarray(pos, next));
    pos = next;
  }
  const total = chunks.reduce((sum, c) => sum + c.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

async function cleanOneImage(file: File, opts: StripOptions = {}): Promise<{ name: string; bytes: Uint8Array; type: string }> {
  const raw = new Uint8Array(await file.arrayBuffer());
  if (raw.length >= 2 && raw[0] === 0xff && raw[1] === 0xd8) {
    return { name: `${baseName(file)}-clean.jpg`, bytes: stripJpegMetadata(raw, opts), type: 'image/jpeg' };
  }
  const bmp = await createImageBitmap(file);
  const c = new OffscreenCanvas(bmp.width, bmp.height);
  c.getContext('2d')!.drawImage(bmp, 0, 0);
  bmp.close();
  const type = file.type === 'image/webp' ? 'image/webp' : 'image/png';
  const ext = type === 'image/webp' ? 'webp' : 'png';
  const blob = await c.convertToBlob({ type });
  return { name: `${baseName(file)}-clean.${ext}`, bytes: new Uint8Array(await blob.arrayBuffer()), type };
}

/** Strips metadata from one image or a batch (returned as a ZIP when more than one file is given). */
export async function stripImageMetadata(files: File[], opts: StripOptions = {}): Promise<Output> {
  if (files.length === 1) {
    const cleaned = await cleanOneImage(files[0], opts);
    const blob = new Blob([cleaned.bytes.buffer as ArrayBuffer], { type: cleaned.type });
    return { blob, name: cleaned.name, summary: 'Metadata removed' };
  }
  const entries: Record<string, Uint8Array> = {};
  for (const f of files) {
    const cleaned = await cleanOneImage(f, opts);
    let key = cleaned.name;
    let i = 2;
    while (entries[key]) key = `${baseName(f)}-clean-${i++}${cleaned.name.slice(cleaned.name.lastIndexOf('.'))}`;
    entries[key] = cleaned.bytes;
  }
  const zipped = zipSync(entries, { level: 0 });
  const blob = new Blob([zipped.buffer as ArrayBuffer], { type: 'application/zip' });
  return { blob, name: 'fizzdoc-clean-images.zip', summary: `${files.length} images · Metadata removed` };
}
