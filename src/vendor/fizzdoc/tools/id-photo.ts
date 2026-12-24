// Passport, visa and ID photo editor: preset sizes, AI background replacement, head-guide crop,
// 300 DPI print sheets (4x6 in / A4), and optional KB cap for government form uploads.
import './remove-bg.css';
import './photo-edit.css';
import { removeBackground } from '../engine/background';
import { convertImages } from '../engine/compress';
import { DPI, ID_PRESETS, setJpegDpi, sheetLayout, type IdPreset, type SheetKind } from '../engine/id-photo';
import { baseName, type Output } from '../engine/local';
import { frame } from '../engine/photo';
import { t, type UiKey } from '../i18n';
import { bringIntoView, button, decode, element, row, saveButton, slider, throttle } from './editor-ui';

export interface IdPhotoEditor {
  save: (options: Record<string, string>, onProgress?: (fraction: number) => void) => Promise<Output>;
  destroy: () => void;
}

const BACKDROPS: { label: UiKey; color: string | null }[] = [
  { label: 'bg.white', color: '#ffffff' },
  { label: 'id.blueBg', color: '#2f6fd0' },
  { label: 'id.red', color: '#c0272d' },
  { label: 'id.grey', color: '#e5e7eb' },
  { label: 'pe.original', color: null },
];

export async function openIdPhoto(file: File, viewer: HTMLElement): Promise<IdPhotoEditor> {
  const source = await decode(file);
  let cutout: HTMLCanvasElement | null = null;
  let preset: IdPreset = ID_PRESETS[0];
  let backdrop: string | null = '#ffffff';
  let sheet: SheetKind = 'single';
  let maxKb = 0;
  let zoom = 1;
  let cx = 0.5;
  let cy = 0.45;
  let showGuide = true;
  let busyBg = false;
  let bgFailed = false;

  viewer.innerHTML = '';
  viewer.className = 'viewer bg-editor pe-editor';
  const top = element('div', 'pe-top');
  const status = element('span', 'bg-note');
  top.append(status, saveButton(t('ws.download')));

  const stage = element('div', 'bg-stage');
  const canvas = element('canvas', 'bg-canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', t('id.preview'));
  stage.append(canvas);

  const controls = element('div', 'bg-group pe-panel');

  async function ensureCutout(): Promise<boolean> {
    if (cutout) return true;
    if (busyBg) return false;
    busyBg = true;
    status.textContent = t('id.removing');
    let bmp: ImageBitmap | null = null;
    try {
      bmp = await createImageBitmap(file);
      const { cutout: imgData } = await removeBackground(bmp);
      const c = document.createElement('canvas');
      c.width = imgData.width;
      c.height = imgData.height;
      c.getContext('2d')!.putImageData(imgData, 0, 0);
      cutout = c;
      bgFailed = false;
      return true;
    } catch {
      bgFailed = true;
      status.textContent = t('id.removeFailed');
      return false;
    } finally {
      bmp?.close();
      busyBg = false;
    }
  }

  // Preset picker: 13 countries in a dropdown so the panel stays compact on mobile.
  const presetRow = row(t('id.size'), 'bg-row');
  const presetSelect = element('select');
  presetSelect.setAttribute('aria-label', t('id.size'));
  for (const p of ID_PRESETS) {
    const opt = element('option', '', t(`id.${p.id}` as UiKey));
    opt.value = p.id;
    presetSelect.append(opt);
  }
  presetSelect.value = preset.id;
  presetSelect.onchange = () => {
    preset = ID_PRESETS.find((p) => p.id === presetSelect.value) ?? ID_PRESETS[0];
    sync();
    schedule();
  };
  presetRow.append(presetSelect);

  // Background picker (triggers on-device removeBackground only when a solid colour is chosen)
  const bgRow = row(t('id.background'), 'bg-row');
  const bgBtns = BACKDROPS.map((item) => {
    const b = button(t(item.label));
    b.onclick = async () => {
      if (item.color && !(await ensureCutout())) return;
      backdrop = item.color;
      sync();
      schedule();
    };
    bgRow.append(b);
    return { item, b };
  });

  // Zoom slider + guide toggle
  const zoomSlider = slider(t('pe.zoom'), 1, 3, 0.05, (v) => `${v.toFixed(2)}×`, (v) => {
    zoom = v;
    schedule();
  });
  const guideBtn = button(t('id.guide'));
  guideBtn.onclick = () => {
    showGuide = !showGuide;
    sync();
    schedule();
  };

  // Sheet & KB cap
  const sheetRow = row(t('id.layout'), 'bg-row');
  const sheetOpts: [SheetKind, string][] = [['single', t('id.single')], ['4x6', t('id.sheet4x6')], ['a4', t('id.sheetA4')]];
  const sheetBtns = sheetOpts.map(([k, label]) => {
    const b = button(label);
    b.onclick = () => {
      sheet = k;
      sync();
      schedule();
    };
    sheetRow.append(b);
    return { k, b };
  });

  const kbRow = row(t('id.limit'), 'bg-row');
  const kbOpts: [number, string][] = [[0, t('id.best')], [20, t('id.under', { kb: 20 })], [50, t('id.under', { kb: 50 })], [100, t('id.under', { kb: 100 })]];
  const kbBtns = kbOpts.map(([kb, label]) => {
    const b = button(label);
    b.onclick = () => {
      maxKb = kb;
      sync();
    };
    kbRow.append(b);
    return { kb, b };
  });

  controls.append(presetRow, bgRow, zoomSlider.wrap, guideBtn, sheetRow, kbRow);
  viewer.append(top, stage, controls);
  bringIntoView(viewer);

  // Pan on canvas
  let drag: { id: number; x: number; y: number; cx: number; cy: number } | null = null;
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx, cy };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const rect = canvas.getBoundingClientRect();
    cx = Math.min(1, Math.max(0, drag.cx - (e.clientX - drag.x) / (rect.width * zoom)));
    cy = Math.min(1, Math.max(0, drag.cy - (e.clientY - drag.y) / (rect.height * zoom)));
    schedule();
  });
  const endDrag = () => { drag = null; };
  canvas.addEventListener('pointerup', endDrag);
  // Arrow keys move the photo inside the frame, for people who don't use a mouse.
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', (e) => {
    const step = (e.shiftKey ? 0.05 : 0.01) / zoom;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    cx = Math.min(1, Math.max(0, cx + move[0]));
    cy = Math.min(1, Math.max(0, cy + move[1]));
    schedule();
  });
  canvas.addEventListener('pointercancel', endDrag);

  function renderSingle(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, w: number, h: number) {
    ctx.fillStyle = backdrop ?? '#ffffff';
    ctx.fillRect(0, 0, w, h);
    const img: CanvasImageSource = backdrop && cutout ? cutout : source;
    const sw = backdrop && cutout ? cutout.width : source.width;
    const sh = backdrop && cutout ? cutout.height : source.height;
    const [sx, sy, bw, bh] = frame(sw, sh, w / h, zoom, cx, cy);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, bw, bh, 0, 0, w, h);
  }

  function paint() {
    if (sheet === 'single') {
      canvas.width = preset.widthPx;
      canvas.height = preset.heightPx;
      const ctx = canvas.getContext('2d')!;
      renderSingle(ctx, canvas.width, canvas.height);
      if (showGuide) {
        const headH = canvas.height * ((preset.headMin + preset.headMax) / 2);
        const rx = headH * 0.36;
        const ry = headH * 0.5;
        const headCy = canvas.height * preset.topMargin + ry;
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 181, 71, 0.9)';
        ctx.lineWidth = Math.max(2, canvas.width / 180);
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.ellipse(canvas.width / 2, headCy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Crown, eye line and chin guides for manual ICAO alignment.
        ctx.strokeStyle = 'rgba(47, 111, 208, 0.85)';
        for (const y of [canvas.height * preset.topMargin, canvas.height * preset.eyeLine, canvas.height * preset.topMargin + headH]) {
          ctx.beginPath();
          ctx.moveTo(canvas.width * 0.08, y);
          ctx.lineTo(canvas.width * 0.92, y);
          ctx.stroke();
        }
        ctx.restore();
      }
      return;
    }
    const layout = sheetLayout(preset, sheet);
    const scale = Math.min(1, 900 / Math.max(layout.sheetW, layout.sheetH));
    canvas.width = Math.round(layout.sheetW * scale);
    canvas.height = Math.round(layout.sheetH * scale);
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (const [x, y, w, h] of layout.cells) {
      ctx.save();
      ctx.translate(x * scale, y * scale);
      renderSingle(ctx, w * scale, h * scale);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.strokeRect(0, 0, w * scale, h * scale);
      ctx.restore();
    }
  }

  const schedule = throttle(paint);

  function sync() {
    presetSelect.value = preset.id;
    for (const { item, b } of bgBtns) b.setAttribute('aria-pressed', String(item.color === backdrop));
    for (const { k, b } of sheetBtns) b.setAttribute('aria-pressed', String(k === sheet));
    for (const { kb, b } of kbBtns) b.setAttribute('aria-pressed', String(kb === maxKb));
    guideBtn.setAttribute('aria-pressed', String(showGuide));
    zoomSlider.set(zoom);
    if (bgFailed) {
      status.textContent = t('id.removeFailed');
    } else if (sheet === 'single') {
      status.textContent = `${preset.widthPx} × ${preset.heightPx} px · ${DPI} DPI`;
    } else {
      const l = sheetLayout(preset, sheet);
      status.textContent = t('id.copies', { n: l.cells.length, sheet: sheet === '4x6' ? '4 × 6 in' : 'A4', dpi: DPI });
    }
  }

  sync();
  paint();
  // Default white background: run the on-device removal right away; fall back to Original if it fails.
  void ensureCutout().then((ok) => {
    if (!ok && backdrop) backdrop = null;
    sync();
    schedule();
  });

  return {
    async save() {
      const single = new OffscreenCanvas(preset.widthPx, preset.heightPx);
      renderSingle(single.getContext('2d')!, preset.widthPx, preset.heightPx);

      let outCanvas = single;
      let suffix = preset.id;
      if (sheet !== 'single') {
        const l = sheetLayout(preset, sheet);
        outCanvas = new OffscreenCanvas(l.sheetW, l.sheetH);
        const ctx = outCanvas.getContext('2d')!;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, l.sheetW, l.sheetH);
        for (const [x, y, w, h] of l.cells) {
          ctx.drawImage(single, x, y, w, h);
          ctx.strokeStyle = '#d4d4d8';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, w, h);
        }
        suffix = `${preset.id}-${sheet}-sheet`;
      }

      let rawBlob = await outCanvas.convertToBlob({ type: 'image/jpeg', quality: 0.94 });
      if (sheet === 'single' && maxKb > 0) {
        const tmpFile = new File([rawBlob], `${baseName(file)}-${suffix}.jpg`, { type: 'image/jpeg' });
        const compressed = await convertImages([tmpFile], { format: 'jpeg', quality: 0.9, targetKb: maxKb });
        rawBlob = compressed.blob;
      }
      const stamped = setJpegDpi(new Uint8Array(await rawBlob.arrayBuffer()), DPI);
      const blob = new Blob([stamped.buffer as ArrayBuffer], { type: 'image/jpeg' });
      const name = `${baseName(file)}-${suffix}.jpg`;
      return {
        blob,
        name,
        summary: `${outCanvas.width} × ${outCanvas.height} px · ${DPI} DPI · ${Math.max(1, Math.round(blob.size / 1024))} KB`,
      };
    },
    destroy() {
      source.close();
      cutout = null;
    },
  };
}
