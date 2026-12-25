// Passport, visa and ID photo presets, 300 DPI print-sheet layout, and JFIF DPI stamping.
// Pure maths and byte operations so unit tests verify pixel sizes, sheet geometry and DPI headers.

export interface IdPreset {
  id: string;
  label: string;
  widthMm: number;
  heightMm: number;
  widthPx: number;
  heightPx: number;
  /** Recommended head height as a fraction of photo height (for the alignment oval). */
  headMin: number;
  headMax: number;
  /** Ideal top-of-head margin as a fraction of photo height. */
  topMargin: number;
  /** Eye line as a fraction of photo height from the top (alignment guide only). */
  eyeLine: number;
}

export const DPI = 300;
export const mmToPx = (mm: number, dpi = DPI) => Math.round((mm / 25.4) * dpi);

export const ID_PRESETS: readonly IdPreset[] = [
  // 13 country presets. Head ranges are chin-to-crown as a fraction of photo height,
  // from published ICAO / issuing-authority specifications (see guide on the tool page).
  { id: 'russia', label: 'Russia passport (35 × 45 mm)', widthMm: 35, heightMm: 45, widthPx: mmToPx(35), heightPx: mmToPx(45), headMin: 0.71, headMax: 0.8, topMargin: 0.11, eyeLine: 0.45 },
  { id: 'uk-schengen', label: 'Schengen visa (35 × 45 mm)', widthMm: 35, heightMm: 45, widthPx: mmToPx(35), heightPx: mmToPx(45), headMin: 0.7, headMax: 0.8, topMargin: 0.1, eyeLine: 0.45 },
  { id: 'us-passport', label: 'US passport / visa (2 × 2 in)', widthMm: 50.8, heightMm: 50.8, widthPx: 600, heightPx: 600, headMin: 0.5, headMax: 0.69, topMargin: 0.16, eyeLine: 0.38 },
  { id: 'uk', label: 'UK passport (35 × 45 mm)', widthMm: 35, heightMm: 45, widthPx: mmToPx(35), heightPx: mmToPx(45), headMin: 0.64, headMax: 0.76, topMargin: 0.12, eyeLine: 0.44 },
  { id: 'ukraine', label: 'Ukraine passport booklet (35 × 45 mm)', widthMm: 35, heightMm: 45, widthPx: mmToPx(35), heightPx: mmToPx(45), headMin: 0.71, headMax: 0.8, topMargin: 0.11, eyeLine: 0.45 },
  { id: 'canada', label: 'Canada passport (50 × 70 mm)', widthMm: 50, heightMm: 70, widthPx: mmToPx(50), heightPx: mmToPx(70), headMin: 0.44, headMax: 0.51, topMargin: 0.18, eyeLine: 0.4 },
  { id: 'china', label: 'China passport / travel document (33 × 48 mm)', widthMm: 33, heightMm: 48, widthPx: mmToPx(33), heightPx: mmToPx(48), headMin: 0.58, headMax: 0.69, topMargin: 0.1, eyeLine: 0.39 },
  { id: 'india-passport', label: 'India passport photo, under 4 (35 × 45 mm)', widthMm: 35, heightMm: 45, widthPx: mmToPx(35), heightPx: mmToPx(45), headMin: 0.65, headMax: 0.78, topMargin: 0.08, eyeLine: 0.42 },
  { id: 'japan', label: 'Japan passport (35 × 45 mm)', widthMm: 35, heightMm: 45, widthPx: mmToPx(35), heightPx: mmToPx(45), headMin: 0.71, headMax: 0.8, topMargin: 0.09, eyeLine: 0.43 },
  { id: 'korea', label: 'South Korea passport (35 × 45 mm)', widthMm: 35, heightMm: 45, widthPx: mmToPx(35), heightPx: mmToPx(45), headMin: 0.71, headMax: 0.8, topMargin: 0.1, eyeLine: 0.45 },
  { id: 'australia', label: 'Australia passport (35 × 45 mm)', widthMm: 35, heightMm: 45, widthPx: mmToPx(35), heightPx: mmToPx(45), headMin: 0.71, headMax: 0.8, topMargin: 0.1, eyeLine: 0.45 },
  { id: 'turkey', label: 'Turkey biometric (50 × 60 mm)', widthMm: 50, heightMm: 60, widthPx: mmToPx(50), heightPx: mmToPx(60), headMin: 0.62, headMax: 0.78, topMargin: 0.08, eyeLine: 0.4 },
  { id: 'brazil', label: 'Brazil passport photo, under 5 (50 × 70 mm)', widthMm: 50, heightMm: 70, widthPx: mmToPx(50), heightPx: mmToPx(70), headMin: 0.44, headMax: 0.51, topMargin: 0.18, eyeLine: 0.4 },
];

export type SheetKind = 'single' | '4x6' | 'a4';

export interface SheetLayout {
  sheetW: number;
  sheetH: number;
  cols: number;
  rows: number;
  gap: number;
  cells: [number, number, number, number][];
}

/**
 * Computes a centred grid of ID photos on a 4×6 in or A4 sheet at 300 DPI.
 * Picks portrait or landscape on 4×6 in automatically to fit the most copies.
 */
export function sheetLayout(preset: IdPreset, kind: Exclude<SheetKind, 'single'>, gap = 24, margin = 36): SheetLayout {
  const candidates: [number, number][] = kind === '4x6' ? [[1800, 1200], [1200, 1800]] : [[2480, 3508]];
  let best = { sheetW: candidates[0][0], sheetH: candidates[0][1], cols: 0, rows: 0 };
  for (const [sw, sh] of candidates) {
    const cols = Math.max(1, Math.floor((sw - margin * 2 + gap) / (preset.widthPx + gap)));
    const rows = Math.max(1, Math.floor((sh - margin * 2 + gap) / (preset.heightPx + gap)));
    if (cols * rows > best.cols * best.rows) best = { sheetW: sw, sheetH: sh, cols, rows };
  }
  const usedW = best.cols * preset.widthPx + (best.cols - 1) * gap;
  const usedH = best.rows * preset.heightPx + (best.rows - 1) * gap;
  const ox = Math.floor((best.sheetW - usedW) / 2);
  const oy = Math.floor((best.sheetH - usedH) / 2);
  const cells: [number, number, number, number][] = [];
  for (let r = 0; r < best.rows; r++) {
    for (let c = 0; c < best.cols; c++) {
      cells.push([ox + c * (preset.widthPx + gap), oy + r * (preset.heightPx + gap), preset.widthPx, preset.heightPx]);
    }
  }
  return { ...best, gap, cells };
}

/**
 * Ensures a JPEG has a JFIF APP0 segment declaring the requested DPI (default 300).
 * Print shops and government portals inspect this header rather than pixel count alone.
 */
export function setJpegDpi(jpeg: Uint8Array, dpi = DPI): Uint8Array {
  if (jpeg.length < 4 || jpeg[0] !== 0xff || jpeg[1] !== 0xd8) return jpeg;
  // Standard 18-byte APP0 JFIF segment: FF E0 00 10 'JFIF\0' 01 01 <units=1> <Xdpi:2> <Ydpi:2> 00 00
  const hi = (dpi >> 8) & 0xff;
  const lo = dpi & 0xff;
  if (jpeg[2] === 0xff && jpeg[3] === 0xe0 && jpeg.length >= 20 && jpeg[6] === 0x4a && jpeg[7] === 0x46 && jpeg[8] === 0x49 && jpeg[9] === 0x46 && jpeg[10] === 0x00) {
    const out = jpeg.slice();
    out[13] = 1; // dots per inch
    out[14] = hi;
    out[15] = lo;
    out[16] = hi;
    out[17] = lo;
    return out;
  }
  const app0 = new Uint8Array([0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, hi, lo, hi, lo, 0x00, 0x00]);
  const out = new Uint8Array(jpeg.length + app0.length);
  out.set(jpeg.subarray(0, 2), 0);
  out.set(app0, 2);
  out.set(jpeg.subarray(2), 2 + app0.length);
  return out;
}
