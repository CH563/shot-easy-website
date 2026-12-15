// Document Scanner UI: capture from camera or choose photos, adjust 4 corners,
// apply scan filters (Magic colour, B&W, Grayscale), and combine pages into one PDF.
import {
  applyScanFilter,
  buildScannedPdf,
  detectPageQuad,
  estimateOutputSize,
  warpPerspective,
  type Quad,
  type ScanFilter,
} from '../engine/doc-scanner';
import { t } from '../i18n';
import { element } from './editor-ui';
import { notifyToolSuccess } from '../../../lib/toolSuccess';

interface ScannedPage {
  jpeg: Uint8Array;
  width: number;
  height: number;
  thumbUrl: string;
}

const el = element;
const btn = (text: string, className = 'button') => Object.assign(el('button', className, text), { type: 'button' as const });

export function openDocScanner(root: HTMLElement) {
  const controls = el('div', 'actions');
  const camBtn = btn(t('ds.camera'), 'button primary');
  const captureBtn = btn(t('ds.capture'), 'button primary');
  captureBtn.hidden = true;
  const stopCamBtn = btn(t('ds.closeCamera'));
  stopCamBtn.hidden = true;
  const photoBtn = btn(t('ds.choose'));
  const fileInput = Object.assign(el('input'), { type: 'file', accept: 'image/*', multiple: true, hidden: true });
  fileInput.setAttribute('aria-label', t('ds.choose'));
  controls.append(camBtn, captureBtn, stopCamBtn, photoBtn, fileInput);

  const status = el('p', 'status');
  status.setAttribute('role', 'status');

  // Camera live view
  const video = Object.assign(el('video'), { muted: true, playsInline: true });
  video.hidden = true;
  video.style.width = '100%';
  video.style.maxHeight = '360px';
  video.style.borderRadius = '10px';
  video.style.background = '#000';

  // Interactive 4-corner adjustment canvas
  const editorWrap = el('div', 'doc-scanner-editor');
  editorWrap.hidden = true;
  const canvas = el('canvas');
  canvas.style.width = '100%';
  canvas.style.maxHeight = '460px';
  canvas.style.objectFit = 'contain';
  canvas.style.touchAction = 'none';
  canvas.style.borderRadius = '8px';
  canvas.style.cursor = 'crosshair';
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', t('ds.canvas'));

  const filterRow = el('div', 'options');
  const filterLabel = el('label', '', t('ds.filter'));
  const filterSelect = el('select');
  for (const [val, label] of [
    ['magic', t('ds.magic')],
    ['bw', t('ds.bw')],
    ['gray', t('ds.gray')],
    ['original', t('pe.original')],
  ] as const) {
    filterSelect.append(Object.assign(el('option', '', label), { value: val }));
  }
  filterLabel.append(filterSelect);
  filterRow.append(filterLabel);

  const editorActions = el('div', 'actions');
  const autoBtn = btn(t('ds.auto'));
  const resetBtn = btn(t('ds.full'));
  const addPageBtn = btn(t('ds.add'), 'button primary');
  editorActions.append(autoBtn, resetBtn, addPageBtn);
  editorWrap.append(canvas, filterRow, editorActions);

  // Multi-page tray + Save PDF
  const pagesWrap = el('div', 'doc-scanner-pages');
  pagesWrap.hidden = true;
  const pagesTitle = el('p', 'hint');
  const pagesList = el('ol', 'file-list');
  const savePdfBtn = btn(t('ds.download'), 'button primary');
  pagesWrap.append(pagesTitle, pagesList, savePdfBtn);

  root.replaceChildren(controls, status, video, editorWrap, pagesWrap);

  let stream: MediaStream | null = null;
  let sourceImageData: ImageData | null = null;
  let quad: Quad | null = null;
  let activeCorner = -1;
  let keyboardCorner = 0;
  const photoQueue: File[] = [];
  const pages: ScannedPage[] = [];

  const stopCamera = () => {
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    video.srcObject = null;
    video.hidden = true;
    captureBtn.hidden = true;
    stopCamBtn.hidden = true;
    camBtn.hidden = false;
  };

  const drawEditor = () => {
    if (!sourceImageData || !quad) return;
    canvas.width = sourceImageData.width;
    canvas.height = sourceImageData.height;
    const ctx = canvas.getContext('2d')!;
    ctx.putImageData(sourceImageData, 0, 0);

    // Draw translucent quad overlay + bright border
    ctx.save();
    ctx.strokeStyle = '#e5322d';
    ctx.lineWidth = Math.max(3, Math.round(canvas.width / 220));
    ctx.beginPath();
    ctx.moveTo(quad[0].x, quad[0].y);
    for (let i = 1; i < 4; i++) ctx.lineTo(quad[i].x, quad[i].y);
    ctx.closePath();
    ctx.stroke();

    const r = Math.max(10, Math.round(canvas.width / 55));
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(quad[i].x, quad[i].y, r, 0, Math.PI * 2);
      ctx.fillStyle = i === activeCorner ? '#111' : '#fff';
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };

  const loadBitmapIntoEditor = (bmp: ImageBitmap | HTMLVideoElement, w: number, h: number) => {
    const maxW = 1600;
    const scale = Math.min(1, maxW / Math.max(w, h));
    const cw = Math.max(16, Math.round(w * scale));
    const ch = Math.max(16, Math.round(h * scale));
    const off = document.createElement('canvas');
    off.width = cw;
    off.height = ch;
    const ctx = off.getContext('2d')!;
    ctx.drawImage(bmp, 0, 0, cw, ch);
    sourceImageData = ctx.getImageData(0, 0, cw, ch);
    quad = detectPageQuad(sourceImageData.data, cw, ch);
    editorWrap.hidden = false;
    status.textContent = t('ds.adjust');
    drawEditor();
  };

  const canvasCoords = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(canvas.width, ((e.clientX - rect.left) / rect.width) * canvas.width)),
      y: Math.max(0, Math.min(canvas.height, ((e.clientY - rect.top) / rect.height) * canvas.height)),
    };
  };

  canvas.onpointerdown = (e) => {
    if (!quad) return;
    const pt = canvasCoords(e);
    let best = -1;
    let bestDist = Infinity;
    for (let i = 0; i < 4; i++) {
      const d = Math.hypot(quad[i].x - pt.x, quad[i].y - pt.y);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    if (bestDist <= Math.max(40, canvas.width * 0.08)) {
      activeCorner = best;
      canvas.setPointerCapture(e.pointerId);
      drawEditor();
    }
  };

  canvas.onpointermove = (e) => {
    if (activeCorner < 0 || !quad) return;
    quad[activeCorner] = canvasCoords(e);
    drawEditor();
  };

  canvas.onpointerup = () => {
    activeCorner = -1;
    drawEditor();
  };

  canvas.onkeydown = (e) => {
    if (!quad) return;
    if (e.key >= '1' && e.key <= '4') {
      keyboardCorner = Number(e.key) - 1;
      activeCorner = keyboardCorner;
      drawEditor();
      return;
    }
    const step = e.shiftKey ? 20 : 5;
    let dx = 0;
    let dy = 0;
    if (e.key === 'ArrowLeft') dx = -step;
    else if (e.key === 'ArrowRight') dx = step;
    else if (e.key === 'ArrowUp') dy = -step;
    else if (e.key === 'ArrowDown') dy = step;
    else return;
    e.preventDefault();
    const pt = quad[keyboardCorner];
    quad[keyboardCorner] = {
      x: Math.max(0, Math.min(canvas.width - 1, pt.x + dx)),
      y: Math.max(0, Math.min(canvas.height - 1, pt.y + dy)),
    };
    activeCorner = keyboardCorner;
    drawEditor();
  };

  const renderPages = () => {
    pagesWrap.hidden = pages.length === 0;
    pagesTitle.textContent = t('ds.pages', { n: pages.length });
    pagesList.replaceChildren();
    pages.forEach((p, idx) => {
      const li = el('li');
      li.style.display = 'flex';
      li.style.alignItems = 'center';
      li.style.gap = '10px';
      const img = Object.assign(el('img'), { src: p.thumbUrl, alt: t('ds.page', { n: idx + 1 }) });
      img.style.height = '56px';
      img.style.borderRadius = '4px';
      const label = el('span', '', t('ds.page', { n: idx + 1 }));
      const up = btn('↑');
      up.disabled = idx === 0;
      up.setAttribute('aria-label', t('ds.up', { n: idx + 1 }));
      up.onclick = () => {
        if (idx === 0) return;
        [pages[idx - 1], pages[idx]] = [pages[idx], pages[idx - 1]];
        renderPages();
      };
      const down = btn('↓');
      down.disabled = idx === pages.length - 1;
      down.setAttribute('aria-label', t('ds.down', { n: idx + 1 }));
      down.onclick = () => {
        if (idx === pages.length - 1) return;
        [pages[idx], pages[idx + 1]] = [pages[idx + 1], pages[idx]];
        renderPages();
      };
      const del = btn(t('app.remove'));
      del.onclick = () => {
        URL.revokeObjectURL(p.thumbUrl);
        pages.splice(idx, 1);
        renderPages();
      };
      li.append(img, label, up, down, del);
      pagesList.append(li);
    });
  };

  camBtn.onclick = async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      video.srcObject = stream;
      await video.play();
      video.hidden = false;
      captureBtn.hidden = false;
      stopCamBtn.hidden = false;
      camBtn.hidden = true;
      status.textContent = t('ds.point');
    } catch {
      status.textContent = t('ds.noCamera');
    }
  };

  captureBtn.onclick = () => {
    if (!video.videoWidth || !video.videoHeight) return;
    loadBitmapIntoEditor(video, video.videoWidth, video.videoHeight);
    stopCamera();
  };
  stopCamBtn.onclick = stopCamera;

  photoBtn.onclick = () => fileInput.click();
  const loadNextQueuedPhoto = async () => {
    const next = photoQueue.shift();
    if (!next) return false;
    const bmp = await createImageBitmap(next);
    loadBitmapIntoEditor(bmp, bmp.width, bmp.height);
    bmp.close();
    if (photoQueue.length) {
      status.textContent = t('ds.queued', { n: photoQueue.length });
    }
    return true;
  };

  fileInput.onchange = async () => {
    const list = Array.from(fileInput.files ?? []);
    fileInput.value = '';
    if (!list.length) return;
    photoQueue.push(...list);
    await loadNextQueuedPhoto();
  };

  autoBtn.onclick = () => {
    if (!sourceImageData) return;
    quad = detectPageQuad(sourceImageData.data, sourceImageData.width, sourceImageData.height);
    drawEditor();
  };

  resetBtn.onclick = () => {
    if (!sourceImageData) return;
    const w = sourceImageData.width;
    const h = sourceImageData.height;
    quad = [
      { x: 0, y: 0 },
      { x: w - 1, y: 0 },
      { x: w - 1, y: h - 1 },
      { x: 0, y: h - 1 },
    ];
    drawEditor();
  };

  addPageBtn.onclick = async () => {
    if (!sourceImageData || !quad) return;
    status.textContent = t('ds.working');
    try {
      const { width: outW, height: outH } = estimateOutputSize(quad, 1800);
      const flat = warpPerspective(sourceImageData.data, sourceImageData.width, sourceImageData.height, quad, outW, outH);
      applyScanFilter(flat, outW, outH, filterSelect.value as ScanFilter);

      const outCanvas = document.createElement('canvas');
      outCanvas.width = outW;
      outCanvas.height = outH;
      outCanvas.getContext('2d')!.putImageData(new ImageData(flat as Uint8ClampedArray<ArrayBuffer>, outW, outH), 0, 0);

      const blob = await new Promise<Blob>((resolve, reject) =>
        outCanvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Encoding failed'))), 'image/jpeg', 0.9),
      );
      const jpeg = new Uint8Array(await blob.arrayBuffer());
      pages.push({ jpeg, width: outW, height: outH, thumbUrl: URL.createObjectURL(blob) });
      renderPages();
      if (!(await loadNextQueuedPhoto())) {
        status.textContent = t('ds.added', { n: pages.length });
      }
    } catch {
      status.textContent = t('ds.bad');
    }
  };

  savePdfBtn.onclick = async () => {
    if (!pages.length) return;
    status.textContent = t('ds.building');
    const pdfBytes = await buildScannedPdf(pages);
    const url = URL.createObjectURL(new Blob([pdfBytes as Uint8Array<ArrayBuffer>], { type: 'application/pdf' }));
    Object.assign(el('a'), { href: url, download: 'scanned-document.pdf' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    status.textContent = t('ds.saved', { n: pages.length });
    notifyToolSuccess();
  };

  addEventListener('pagehide', stopCamera);
}
