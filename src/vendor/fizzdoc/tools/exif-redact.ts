// EXIF Viewer & Remover + Keyboard-accessible Image Redactor (black box or blur over sensitive regions).
import './remove-bg.css';
import './photo-edit.css';
import { readExif, stripImageMetadata } from '../engine/exif';
import { notifyToolSuccess } from '../../../lib/toolSuccess';
import { baseName, type Output } from '../engine/local';
import { t } from '../i18n';
import { bringIntoView, button, decode, element, row, saveButton, throttle } from './editor-ui';

export interface SimpleEditor {
  save: (options: Record<string, string>, onProgress?: (fraction: number) => void) => Promise<Output>;
  update?: (files: File[]) => void;
  destroy: () => void;
}

export async function openExifViewer(initialFiles: File[], viewer: HTMLElement): Promise<SimpleEditor> {
  let current = [...initialFiles];
  viewer.innerHTML = '';
  viewer.className = 'viewer bg-editor';

  const optsBar = element('div', 'options');
  const mkCheck = (label: string) => {
    const l = element('label', 'check');
    const cb = Object.assign(element('input'), { type: 'checkbox', checked: true });
    l.append(cb, ` ${label}`);
    optsBar.append(l);
    return cb;
  };
  const cbExif = mkCheck(t('ex.optExif'));
  const cbXmp = mkCheck(t('ex.optXmp'));
  const cbOther = mkCheck(t('ex.optOther'));

  const body = element('div', 'bg-group');
  viewer.append(optsBar, body);

  async function render() {
    body.innerHTML = '';
    for (const f of current) {
      const bytes = new Uint8Array(await f.arrayBuffer());
      const info = readExif(bytes);
      const card = element('div', 'bg-group');
      card.append(element('strong', '', f.name));
      if (info.aiMetadata) {
        card.append(element('p', 'bg-note', t('ex.aiFound')));
      }
      if (info.gps) {
        const warn = element(
          'p',
          'bg-note',
          t('ex.gps', { lat: info.gps.lat, lon: info.gps.lon }),
        );
        card.append(warn);
      }
      const pairs: [string, string | undefined][] = [
        [t('ex.make'), info.make],
        [t('ex.model'), info.model],
        [t('ex.date'), info.date],
        [t('ex.software'), info.software],
      ];
      const present = pairs.filter(([, v]) => v);
      if (present.length) {
        const list = element('ul');
        for (const [k, v] of present) list.append(element('li', '', `${k}: ${v}`));
        card.append(list);
      } else if (!info.gps) {
        card.append(element('p', 'bg-note', t(info.hasMetadata ? 'ex.otherOnly' : 'ex.none')));
      }
      body.append(card);
      if (info.hasMetadata && card.isConnected) notifyToolSuccess();
    }
  }

  await render();
  bringIntoView(viewer);

  return {
    async save() {
      return stripImageMetadata(current, { exif: cbExif.checked, xmp: cbXmp.checked, iptcAndComments: cbOther.checked });
    },
    update(next) {
      current = [...next];
      void render();
    },
    destroy() {
      viewer.innerHTML = '';
    },
  };
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  mode: 'black' | 'blur';
}

export async function openImageRedactor(file: File, viewer: HTMLElement): Promise<SimpleEditor> {
  const source = await decode(file);
  const boxes: Box[] = [];
  let mode: 'black' | 'blur' = 'black';
  let selected = -1;

  viewer.innerHTML = '';
  viewer.className = 'viewer bg-editor pe-editor';
  const top = element('div', 'pe-top');
  const note = element('span', 'bg-note', t('ri.hint'));
  top.append(note, saveButton(t('ws.download')));

  const stage = element('div', 'bg-stage');
  const canvas = element('canvas', 'bg-canvas');
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', t('ri.canvas'));
  stage.append(canvas);

  const controls = element('div', 'bg-group pe-panel');
  const modeRow = row(t('ri.style'), 'bg-row');
  const blackBtn = button(t('ri.black'));
  const blurBtn = button(t('bg.blur'));
  const addBtn = button(t('ri.add'));
  const delBtn = button(t('ri.remove'));
  const clearBtn = button(t('ri.clear'));

  blackBtn.onclick = () => { mode = 'black'; if (selected >= 0) boxes[selected].mode = 'black'; sync(); schedule(); };
  blurBtn.onclick = () => { mode = 'blur'; if (selected >= 0) boxes[selected].mode = 'blur'; sync(); schedule(); };
  addBtn.onclick = () => {
    boxes.push({ x: 0.25, y: 0.35, w: 0.5, h: 0.2, mode });
    selected = boxes.length - 1;
    sync();
    schedule();
    canvas.focus();
  };
  delBtn.onclick = () => {
    if (selected < 0) return;
    boxes.splice(selected, 1);
    selected = boxes.length - 1;
    sync();
    schedule();
  };
  clearBtn.onclick = () => {
    boxes.length = 0;
    selected = -1;
    sync();
    schedule();
  };
  modeRow.append(blackBtn, blurBtn, addBtn, delBtn, clearBtn);
  controls.append(modeRow);
  viewer.append(top, stage, controls);
  bringIntoView(viewer);

  // Pointer drawing
  let drawing: { id: number; x0: number; y0: number; idx: number } | null = null;
  canvas.style.touchAction = 'none';
  const rel = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) };
  };
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    const p = rel(e);
    boxes.push({ x: p.x, y: p.y, w: 0.01, h: 0.01, mode });
    selected = boxes.length - 1;
    drawing = { id: e.pointerId, x0: p.x, y0: p.y, idx: selected };
    sync();
    schedule();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drawing || e.pointerId !== drawing.id) return;
    const p = rel(e);
    const b = boxes[drawing.idx];
    b.x = Math.min(drawing.x0, p.x);
    b.y = Math.min(drawing.y0, p.y);
    b.w = Math.max(0.02, Math.abs(p.x - drawing.x0));
    b.h = Math.max(0.02, Math.abs(p.y - drawing.y0));
    schedule();
  });
  const endDraw = () => { drawing = null; };
  canvas.addEventListener('pointerup', endDraw);
  canvas.addEventListener('pointercancel', endDraw);

  // Keyboard navigation for accessibility
  canvas.addEventListener('keydown', (e) => {
    if (selected < 0 || !boxes[selected]) return;
    const b = boxes[selected];
    const step = e.shiftKey ? 0.05 : 0.01;
    if (e.key === 'ArrowLeft') b.x = Math.max(0, b.x - step);
    else if (e.key === 'ArrowRight') b.x = Math.min(1 - b.w, b.x + step);
    else if (e.key === 'ArrowUp') b.y = Math.max(0, b.y - step);
    else if (e.key === 'ArrowDown') b.y = Math.min(1 - b.h, b.y + step);
    else if (e.key === '+' || e.key === '=') { b.w = Math.min(1 - b.x, b.w + step); b.h = Math.min(1 - b.y, b.h + step); }
    else if (e.key === '-') { b.w = Math.max(0.03, b.w - step); b.h = Math.max(0.03, b.h - step); }
    else if (e.key === 'Delete' || e.key === 'Backspace') { boxes.splice(selected, 1); selected = boxes.length - 1; sync(); }
    else return;
    e.preventDefault();
    schedule();
  });

  function renderTo(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, w: number, h: number, preview: boolean) {
    ctx.drawImage(source, 0, 0, w, h);
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      const rx = Math.round(b.x * w);
      const ry = Math.round(b.y * h);
      const rw = Math.max(1, Math.round(b.w * w));
      const rh = Math.max(1, Math.round(b.h * h));
      if (b.mode === 'black') {
        ctx.fillStyle = '#000000';
        ctx.fillRect(rx, ry, rw, rh);
      } else {
        // Pixelate/blur permanently by downscaling region to 12px and drawing back with smoothing off
        const tiny = new OffscreenCanvas(Math.max(4, Math.round(rw / 16)), Math.max(4, Math.round(rh / 16)));
        const tctx = tiny.getContext('2d')!;
        tctx.drawImage(source, b.x * source.width, b.y * source.height, b.w * source.width, b.h * source.height, 0, 0, tiny.width, tiny.height);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tiny, 0, 0, tiny.width, tiny.height, rx, ry, rw, rh);
        ctx.restore();
      }
      if (preview && i === selected) {
        ctx.save();
        ctx.strokeStyle = '#ffb547';
        ctx.lineWidth = Math.max(2, w / 250);
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(rx, ry, rw, rh);
        ctx.restore();
      }
    }
  }

  function paint() {
    const scale = Math.min(1, 1400 / Math.max(source.width, source.height));
    canvas.width = Math.round(source.width * scale);
    canvas.height = Math.round(source.height * scale);
    renderTo(canvas.getContext('2d')!, canvas.width, canvas.height, true);
  }

  const schedule = throttle(paint);

  function sync() {
    blackBtn.setAttribute('aria-pressed', String(mode === 'black'));
    blurBtn.setAttribute('aria-pressed', String(mode === 'blur'));
    delBtn.disabled = selected < 0;
    clearBtn.disabled = boxes.length === 0;
    note.textContent = t('ri.count', { n: boxes.length });
  }

  sync();
  paint();

  return {
    async save() {
      const out = new OffscreenCanvas(source.width, source.height);
      renderTo(out.getContext('2d')!, source.width, source.height, false);
      const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      const ext = type === 'image/png' ? 'png' : 'jpg';
      const blob = await out.convertToBlob({ type, quality: 0.92 });
      return { blob, name: `${baseName(file)}-redacted.${ext}`, summary: `${source.width} × ${source.height} px · Metadata removed` };
    },
    destroy() {
      source.close();
    },
  };
}
