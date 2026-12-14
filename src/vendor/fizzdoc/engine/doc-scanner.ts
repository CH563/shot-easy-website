// Document Scanner engine: auto-detect page edges, manual 4-corner perspective flatten,
// scan filters (magic colour, grayscale, B&W adaptive threshold), and multi-page PDF assembly.
import { PDFDocument } from 'pdf-lib';

export interface Point {
  x: number;
  y: number;
}

/** Four page corners in clockwise order: [topLeft, topRight, bottomRight, bottomLeft]. */
export type Quad = [Point, Point, Point, Point];

export type ScanFilter = 'magic' | 'bw' | 'gray' | 'original';

/** Orders 4 arbitrary corner points into [topLeft, topRight, bottomRight, bottomLeft]. */
export function orderCorners(points: Point[]): Quad {
  if (points.length !== 4) throw new Error('Expected 4 corner points');
  const sortedBySum = [...points].sort((a, b) => a.x + a.y - (b.x + b.y));
  const topLeft = sortedBySum[0];
  const bottomRight = sortedBySum[3];
  const rest = [sortedBySum[1], sortedBySum[2]].sort((a, b) => a.y - a.x - (b.y - b.x));
  const topRight = rest[0];
  const bottomLeft = rest[1];
  return [topLeft, topRight, bottomRight, bottomLeft];
}

/**
 * Estimates a clean output width and height from the 4 page corners,
 * preserving the document's aspect ratio while capping the longest edge at maxDim.
 */
export function estimateOutputSize(quad: Quad, maxDim = 1800): { width: number; height: number } {
  const dist = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
  const rawW = Math.max(dist(quad[0], quad[1]), dist(quad[3], quad[2]), 1);
  const rawH = Math.max(dist(quad[0], quad[3]), dist(quad[1], quad[2]), 1);
  const scale = Math.min(1, maxDim / Math.max(rawW, rawH));
  return {
    width: Math.max(16, Math.round(rawW * scale)),
    height: Math.max(16, Math.round(rawH * scale)),
  };
}

/**
 * Auto-detects the brightest document region against a darker desk/background
 * and returns an ordered 4-corner quad. Falls back to a safe 6% inset if contrast is low.
 */
export function detectPageQuad(rgba: Uint8ClampedArray, width: number, height: number): Quad {
  const fallback: Quad = [
    { x: Math.round(width * 0.06), y: Math.round(height * 0.06) },
    { x: Math.round(width * 0.94), y: Math.round(height * 0.06) },
    { x: Math.round(width * 0.94), y: Math.round(height * 0.94) },
    { x: Math.round(width * 0.06), y: Math.round(height * 0.94) },
  ];
  if (width < 16 || height < 16) return fallback;

  const step = Math.max(1, Math.floor(Math.max(width, height) / 160));
  const lumas: number[] = [];
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const i = (y * width + x) * 4;
      lumas.push(0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2]);
    }
  }
  lumas.sort((a, b) => a - b);
  const p25 = lumas[Math.floor(lumas.length * 0.25)];
  const p85 = lumas[Math.floor(lumas.length * 0.85)];
  if (p85 - p25 < 25) return fallback;

  const threshold = p25 + (p85 - p25) * 0.55;
  let minSum = Infinity;
  let maxSum = -Infinity;
  let minDiff = Infinity;
  let maxDiff = -Infinity;
  let tl: Point | null = null;
  let br: Point | null = null;
  let tr: Point | null = null;
  let bl: Point | null = null;
  let hits = 0;

  for (let y = step; y < height - step; y += step) {
    for (let x = step; x < width - step; x += step) {
      const i = (y * width + x) * 4;
      const luma = 0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2];
      if (luma < threshold) continue;
      hits++;
      const sum = x + y;
      const diff = y - x;
      if (sum < minSum) { minSum = sum; tl = { x, y }; }
      if (sum > maxSum) { maxSum = sum; br = { x, y }; }
      if (diff < minDiff) { minDiff = diff; tr = { x, y }; }
      if (diff > maxDiff) { maxDiff = diff; bl = { x, y }; }
    }
  }

  if (!tl || !tr || !br || !bl || hits < 16) return fallback;
  const quad = orderCorners([tl, tr, br, bl]);
  const est = estimateOutputSize(quad, Math.max(width, height));
  // Reject tiny or collapsed quads
  if (est.width < width * 0.2 || est.height < height * 0.2) return fallback;
  return quad;
}

/**
 * Computes the 3x3 projective homography matrix H (9 numbers, h8 = 1) mapping src -> dst.
 * Uses Gaussian elimination with partial pivoting.
 */
export function computeHomography(src: Quad, dst: Quad): number[] {
  const A: number[][] = [];
  const b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const { x, y } = src[i];
    const { x: u, y: v } = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }
  const n = 8;
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[pivot][col])) pivot = row;
    }
    [A[col], A[pivot]] = [A[pivot], A[col]];
    [b[col], b[pivot]] = [b[pivot], b[col]];
    const diag = A[col][col];
    if (Math.abs(diag) < 1e-10) throw new Error('Degenerate quad for perspective transform');
    for (let j = col; j < n; j++) A[col][j] /= diag;
    b[col] /= diag;
    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = A[row][col];
      for (let j = col; j < n; j++) A[row][j] -= factor * A[col][j];
      b[row] -= factor * b[col];
    }
  }
  return [...b, 1];
}

/**
 * Flattens a 4-corner document quad into a straight outW x outH RGBA buffer
 * using inverse homography and bilinear interpolation.
 */
export function warpPerspective(
  srcRgba: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  quad: Quad,
  outW: number,
  outH: number,
): Uint8ClampedArray {
  const dstQuad: Quad = [
    { x: 0, y: 0 },
    { x: outW - 1, y: 0 },
    { x: outW - 1, y: outH - 1 },
    { x: 0, y: outH - 1 },
  ];
  const H = computeHomography(dstQuad, quad);
  const out = new Uint8ClampedArray(outW * outH * 4);

  for (let y = 0; y < outH; y++) {
    for (let x = 0; x < outW; x++) {
      const denom = H[6] * x + H[7] * y + H[8];
      const sx = (H[0] * x + H[1] * y + H[2]) / denom;
      const sy = (H[3] * x + H[4] * y + H[5]) / denom;
      const dstIdx = (y * outW + x) * 4;

      if (sx < 0 || sy < 0 || sx >= srcW - 1 || sy >= srcH - 1) {
        out[dstIdx] = 255;
        out[dstIdx + 1] = 255;
        out[dstIdx + 2] = 255;
        out[dstIdx + 3] = 255;
        continue;
      }

      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      const fx = sx - x0;
      const fy = sy - y0;
      const i00 = (y0 * srcW + x0) * 4;
      const i10 = i00 + 4;
      const i01 = i00 + srcW * 4;
      const i11 = i01 + 4;

      for (let c = 0; c < 3; c++) {
        const top = srcRgba[i00 + c] * (1 - fx) + srcRgba[i10 + c] * fx;
        const bot = srcRgba[i01 + c] * (1 - fx) + srcRgba[i11 + c] * fx;
        out[dstIdx + c] = Math.round(top * (1 - fy) + bot * fy);
      }
      out[dstIdx + 3] = 255;
    }
  }
  return out;
}

/** Applies a document scan filter (magic colour, grayscale, adaptive B&W, or original) in place. */
export function applyScanFilter(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  filter: ScanFilter,
): Uint8ClampedArray {
  if (filter === 'original') return rgba;
  const n = width * height;

  if (filter === 'gray') {
    for (let i = 0; i < n; i++) {
      const p = i * 4;
      const g = 0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2];
      const boosted = Math.max(0, Math.min(255, Math.round((g - 128) * 1.25 + 138)));
      rgba[p] = rgba[p + 1] = rgba[p + 2] = boosted;
    }
    return rgba;
  }

  if (filter === 'magic') {
    // Stretch paper whites to 255 and deepen ink while preserving stamps/highlights.
    let p90 = 220;
    const sample: number[] = [];
    const stride = Math.max(1, Math.floor(n / 4000));
    for (let i = 0; i < n; i += stride) {
      const p = i * 4;
      sample.push(0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2]);
    }
    sample.sort((a, b) => a - b);
    if (sample.length) p90 = Math.max(140, sample[Math.floor(sample.length * 0.9)]);
    const whiteGain = 255 / p90;
    for (let i = 0; i < n; i++) {
      const p = i * 4;
      for (let c = 0; c < 3; c++) {
        let v = rgba[p + c] * whiteGain;
        v = (v - 128) * 1.2 + 134;
        rgba[p + c] = Math.max(0, Math.min(255, Math.round(v)));
      }
    }
    return rgba;
  }

  // 'bw': Fast O(N) Bradley adaptive local-mean threshold using an integral image.
  const integral = new Float64Array((width + 1) * (height + 1));
  const gray = new Uint8Array(n);
  for (let y = 0; y < height; y++) {
    let rowSum = 0;
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const p = idx * 4;
      const g = Math.round(0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2]);
      gray[idx] = g;
      rowSum += g;
      integral[(y + 1) * (width + 1) + (x + 1)] = integral[y * (width + 1) + (x + 1)] + rowSum;
    }
  }
  const radius = Math.max(6, Math.round(Math.min(width, height) / 24));
  for (let y = 0; y < height; y++) {
    const y1 = Math.max(0, y - radius);
    const y2 = Math.min(height - 1, y + radius);
    for (let x = 0; x < width; x++) {
      const x1 = Math.max(0, x - radius);
      const x2 = Math.min(width - 1, x + radius);
      const count = (x2 - x1 + 1) * (y2 - y1 + 1);
      const sum =
        integral[(y2 + 1) * (width + 1) + (x2 + 1)] -
        integral[y1 * (width + 1) + (x2 + 1)] -
        integral[(y2 + 1) * (width + 1) + x1] +
        integral[y1 * (width + 1) + x1];
      const val = gray[y * width + x] * count < sum * 0.88 ? 0 : 255;
      const p = (y * width + x) * 4;
      rgba[p] = rgba[p + 1] = rgba[p + 2] = val;
    }
  }
  return rgba;
}

/** Combines one or more flattened JPEG page scans into a single PDF using pdf-lib. */
export async function buildScannedPdf(
  pages: { jpeg: Uint8Array; width: number; height: number }[],
): Promise<Uint8Array> {
  if (!pages.length) throw new Error('Add at least one scanned page');
  const pdf = await PDFDocument.create();
  for (const p of pages) {
    const img = await pdf.embedJpg(p.jpeg);
    // Fit page into A4 width (595 pt) preserving aspect ratio
    const pageW = 595;
    const pageH = Math.max(100, Math.round((p.height / Math.max(1, p.width)) * pageW));
    const page = pdf.addPage([pageW, pageH]);
    page.drawImage(img, { x: 0, y: 0, width: pageW, height: pageH });
  }
  return pdf.save();
}
