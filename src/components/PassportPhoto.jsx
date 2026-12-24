import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Button, Progress, Segmented, Select, Slider, Steps, Switch, message } from 'antd';
import { UploadDragger } from './UploadDragger';
import { Icon } from './Icons';
import { ID_PRESETS, DPI, setJpegDpi, sheetLayout } from '../vendor/fizzdoc/engine/id-photo';
import { frame } from '../vendor/fizzdoc/engine/photo';
import { notifyToolSuccess } from '@lib/toolSuccess';

const STR = {
  en: {
    step1: 'Upload photo', step2: 'Country & background', step3: 'Align & download',
    country: 'Country / document', background: 'Background', white: 'White', blue: 'Blue', red: 'Red', grey: 'Grey', original: 'Original',
    zoom: 'Zoom', guide: 'ICAO head guide', layout: 'Print layout', single: 'Single photo', a4: 'A4 sheet', sheet46: '4 × 6 in sheet',
    limit: 'File size limit', best: 'Best quality', under: (kb) => `Under ${kb} KB`,
    downloadSingle: 'Download photo', downloadSheet: 'Download print sheet',
    removing: 'Removing the background on your device…', downloadingModel: 'Downloading the background-removal model (first use only)…',
    removed: 'Background removed — pick a colour, align the head inside the guide, then download.',
    removeFailed: 'Background removal failed on this device. Your original photo is kept — tap Retry, or continue with the original background.',
    retry: 'Retry background removal', replace: 'Use another photo',
    dragHint: 'Drag the photo to position it. Scroll or pinch to zoom. Align crown, eyes and chin with the guide lines.',
    headRange: 'Head height range', eyeLine: 'Eye line', rotate: 'Rotate', brightness: 'Brightness', contrast: 'Contrast',
    mockup: 'In-document preview', sizeIs: (p) => `${p.widthMm} × ${p.heightMm} mm · ${p.widthPx} × ${p.heightPx} px · ${DPI} DPI`,
    copies: (n, s) => `${n} copies on ${s} · ${DPI} DPI`,
  },
  ru: {
    step1: 'Загрузите фото', step2: 'Страна и фон', step3: 'Выровняйте и скачайте',
    country: 'Страна / документ', background: 'Фон', white: 'Белый', blue: 'Синий', red: 'Красный', grey: 'Серый', original: 'Оригинал',
    zoom: 'Масштаб', guide: 'Направляющие ICAO', layout: 'Печатный лист', single: 'Одно фото', a4: 'Лист A4', sheet46: 'Лист 4 × 6 дюйма',
    limit: 'Лимит размера файла', best: 'Лучшее качество', under: (kb) => `До ${kb} КБ`,
    downloadSingle: 'Скачать фото', downloadSheet: 'Скачать лист для печати',
    removing: 'Удаляем фон на вашем устройстве…', downloadingModel: 'Скачиваем модель удаления фона (только первый раз)…',
    removed: 'Фон удалён — выберите цвет, совместите голову с направляющими и скачайте.',
    removeFailed: 'Не удалось удалить фон на этом устройстве. Оригинал сохранён — нажмите «Повторить» или продолжите с исходным фоном.',
    retry: 'Повторить удаление фона', replace: 'Другое фото',
    mockup: 'Предпросмотр в документе', dragHint: 'Перетаскивайте фото, колесо мыши или щипок — масштаб. Совместите макушку, глаза и подбородок с линиями.',
    headRange: 'Высота головы', eyeLine: 'Линия глаз', rotate: 'Повернуть', brightness: 'Яркость', contrast: 'Контраст',
    mockup: 'In-document preview', sizeIs: (p) => `${p.widthMm} × ${p.heightMm} мм · ${p.widthPx} × ${p.heightPx} px · ${DPI} DPI`,
    copies: (n, s) => `${n} шт. на листе ${s} · ${DPI} DPI`,
  },
};

const BACKDROPS = [
  { key: 'white', color: '#ffffff' },
  { key: 'blue', color: '#2f6fd0' },
  { key: 'red', color: '#c0272d' },
  { key: 'grey', color: '#e5e7eb' },
  { key: 'original', color: null },
];

/** Ruler ticks for a length in mm: minor every 5 mm, label every 10 mm (US preset also gets inch ticks). */
function Ruler({ lengthMm, vertical, preset, t }) {
  const ticks = [];
  for (let mm = 0; mm <= lengthMm + 0.01; mm += 5) {
    const pct = (mm / lengthMm) * 100;
    const major = Math.round(mm) % 10 === 0;
    ticks.push(
      <span key={mm} className="absolute bg-slate-400" style={vertical
        ? { top: `${pct}%`, right: 0, width: major ? 10 : 6, height: 1 }
        : { left: `${pct}%`, top: 0, height: major ? 10 : 6, width: 1 }} />
    );
    if (major) ticks.push(
      <span key={`l${mm}`} className="absolute text-[9px] leading-none text-slate-500" style={vertical
        ? { top: `calc(${pct}% - 4px)`, right: 13, width: 20, textAlign: 'right' }
        : { left: `calc(${pct}% - 6px)`, top: 12 }}>{Math.round(mm)}</span>
    );
  }
  const extras = [];
  if (vertical && preset) {
    const top = preset.topMargin * 100;
    const chinMin = (preset.topMargin + preset.headMin) * 100;
    const chinMax = (preset.topMargin + preset.headMax) * 100;
    extras.push(
      <span key="head" title={t.headRange} className="absolute right-0 w-[5px] rounded bg-amber-400/80"
        style={{ top: `${top}%`, height: `${chinMax - top}%` }} />,
      <span key="chin" className="absolute right-0 w-[9px] h-[2px] bg-amber-600" style={{ top: `${chinMin}%` }} />,
      <span key="eye" title={t.eyeLine} className="absolute right-0 w-[9px] h-[2px] bg-blue-600" style={{ top: `${preset.eyeLine * 100}%` }} />
    );
  }
  return (
    <div aria-hidden="true" className="relative select-none" style={vertical ? { width: 38, height: '100%' } : { height: 26, width: '100%' }}>
      {ticks}{extras}
      <span className="absolute text-[9px] font-semibold text-slate-500" style={vertical ? { bottom: -14, right: 2 } : { right: 0, top: 12 }}>mm</span>
    </div>
  );
}

export default function PassportPhoto({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [messageApi, contextHolder] = message.useMessage();
  const canvasRef = useRef(null);
  const mockRef = useRef(null);
  const fileRef = useRef(null);
  const sourceRef = useRef(null);   // ImageBitmap
  const cutoutRef = useRef(null);   // canvas with transparency
  const [hasPhoto, setHasPhoto] = useState(false);
  const [presetId, setPresetId] = useState(ID_PRESETS[0].id);
  const [backdrop, setBackdrop] = useState('#ffffff');
  const [sheet, setSheet] = useState('single');
  const [maxKb, setMaxKb] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ cx: 0.5, cy: 0.45 });
  const [showGuide, setShowGuide] = useState(true);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [bgState, setBgState] = useState('idle'); // idle|working|done|failed
  const [bgProgress, setBgProgress] = useState(null);
  const preset = ID_PRESETS.find((p) => p.id === presetId) || ID_PRESETS[0];

  const renderSingle = useCallback((ctx, w, h, withGuide) => {
    ctx.fillStyle = backdrop ?? '#ffffff';
    ctx.fillRect(0, 0, w, h);
    const useCut = backdrop && cutoutRef.current;
    const img = useCut ? cutoutRef.current : sourceRef.current;
    if (!img) return;
    const [sx, sy, bw, bh] = frame(img.width, img.height, w / h, zoom, pos.cx, pos.cy);
    ctx.imageSmoothingQuality = 'high';
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
    ctx.drawImage(img, sx, sy, bw, bh, 0, 0, w, h);
    ctx.filter = 'none';
    if (withGuide && showGuide) {
      const headH = h * ((preset.headMin + preset.headMax) / 2);
      const headCy = h * preset.topMargin + headH / 2;
      ctx.save();
      ctx.strokeStyle = 'rgba(245,158,11,0.95)';
      ctx.lineWidth = Math.max(2, w / 180);
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(w / 2, headCy, headH * 0.36, headH / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(37,99,235,0.85)';
      ctx.lineWidth = Math.max(1.5, w / 260);
      for (const y of [h * preset.topMargin, h * preset.eyeLine, h * preset.topMargin + headH]) {
        ctx.beginPath(); ctx.moveTo(w * 0.06, y); ctx.lineTo(w * 0.94, y); ctx.stroke();
      }
      ctx.restore();
    }
  }, [backdrop, zoom, pos, brightness, contrast, showGuide, preset]);

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !sourceRef.current) return;
    if (sheet === 'single') {
      canvas.width = preset.widthPx;
      canvas.height = preset.heightPx;
      renderSingle(canvas.getContext('2d'), canvas.width, canvas.height, true);
    } else {
      const l = sheetLayout(preset, sheet);
      const scale = Math.min(1, 900 / Math.max(l.sheetW, l.sheetH));
      canvas.width = Math.round(l.sheetW * scale);
      canvas.height = Math.round(l.sheetH * scale);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (const [x, y, w, h] of l.cells) {
        ctx.save();
        ctx.translate(x * scale, y * scale);
        renderSingle(ctx, w * scale, h * scale, false);
        ctx.strokeStyle = '#cbd5e1';
        ctx.strokeRect(0, 0, w * scale, h * scale);
        ctx.restore();
      }
    }
  }, [sheet, preset, renderSingle]);

  useEffect(() => {
    paint();
    const m = mockRef.current;
    if (m && sourceRef.current) {
      m.width = preset.widthPx; m.height = preset.heightPx;
      renderSingle(m.getContext('2d'), m.width, m.height, false);
    }
  }, [paint, hasPhoto, bgState, preset, renderSingle]);

  const runRemoveBg = useCallback(async () => {
    if (!fileRef.current) return;
    setBgState('working');
    setBgProgress(null);
    try {
      const { removeBackground } = await import('../vendor/fizzdoc/engine/background');
      const bmp = await createImageBitmap(fileRef.current);
      const { cutout } = await removeBackground(bmp, {
        onSetup: (loaded, total) => setBgProgress(total ? Math.round((loaded / total) * 100) : null),
        onProgress: (f) => setBgProgress(Math.round(f * 100)),
      });
      bmp.close();
      const c = document.createElement('canvas');
      c.width = cutout.width; c.height = cutout.height;
      c.getContext('2d').putImageData(cutout, 0, 0);
      cutoutRef.current = c;
      setBgState('done');
      setBackdrop((b) => b ?? '#ffffff');
    } catch (e) {
      console.error('passport bg removal failed', e);
      cutoutRef.current = null;
      setBgState('failed');
      setBackdrop(null);
    } finally {
      setBgProgress(null);
    }
  }, []);

  const onFile = async (file) => {
    if (!file) return false;
    try {
      sourceRef.current?.close?.();
      sourceRef.current = await createImageBitmap(file);
    } catch {
      messageApi.error('Could not read that image.');
      return false;
    }
    fileRef.current = file;
    cutoutRef.current = null;
    setZoom(1); setPos({ cx: 0.5, cy: 0.45 });
    setBackdrop('#ffffff');
    setHasPhoto(true);
    runRemoveBg();
    return false;
  };

  const rotate = () => {
    const rot = (img) => {
      if (!img) return img;
      const c = document.createElement('canvas');
      c.width = img.height; c.height = img.width;
      const ctx = c.getContext('2d');
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      return c;
    };
    sourceRef.current = rot(sourceRef.current);
    if (cutoutRef.current) cutoutRef.current = rot(cutoutRef.current);
    paint();
  };

  const download = async (kind) => {
    const single = new OffscreenCanvas(preset.widthPx, preset.heightPx);
    renderSingle(single.getContext('2d'), preset.widthPx, preset.heightPx, false);
    let out = single;
    let suffix = preset.id;
    if (kind !== 'single') {
      const l = sheetLayout(preset, kind);
      out = new OffscreenCanvas(l.sheetW, l.sheetH);
      const ctx = out.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, l.sheetW, l.sheetH);
      for (const [x, y, w, h] of l.cells) {
        ctx.drawImage(single, x, y, w, h);
        ctx.strokeStyle = '#d4d4d8';
        ctx.strokeRect(x, y, w, h);
      }
      suffix = `${preset.id}-${kind}-sheet`;
    }
    // KB cap by quality only — pixel size must stay exactly the preset size.
    let quality = 0.94;
    let blob = await out.convertToBlob({ type: 'image/jpeg', quality });
    if (kind === 'single' && maxKb > 0) {
      while (blob.size > maxKb * 1024 && quality > 0.3) {
        quality -= 0.08;
        blob = await out.convertToBlob({ type: 'image/jpeg', quality });
      }
    }
    const stamped = setJpegDpi(new Uint8Array(await blob.arrayBuffer()), DPI);
    const url = URL.createObjectURL(new Blob([stamped.buffer], { type: 'image/jpeg' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `passport-photo-${suffix}.jpg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    notifyToolSuccess();
  };

  const dragRef = useRef(null);
  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY, ...pos };
  };
  const onPointerMove = (e) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.id) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      cx: Math.min(1, Math.max(0, d.cx - (e.clientX - d.x) / (rect.width * zoom))),
      cy: Math.min(1, Math.max(0, d.cy - (e.clientY - d.y) / (rect.height * zoom))),
    });
  };
  const onWheel = (e) => {
    setZoom((z) => Math.min(3, Math.max(1, z * (e.deltaY < 0 ? 1.05 : 0.95))));
  };

  const layout = sheet !== 'single' ? sheetLayout(preset, sheet) : null;
  const currentStep = !hasPhoto ? 0 : bgState === 'working' ? 1 : 2;

  return (
    <div className="text-left">
      {contextHolder}
      <Steps size="small" current={currentStep} className="mb-5"
        items={[{ title: t.step1 }, { title: t.step2 }, { title: t.step3 }]} />
      {!hasPhoto ? (
        <UploadDragger accept="image/*" beforeUpload={onFile} desc="JPG / PNG / WebP" />
      ) : (
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_320px]">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            {bgState === 'working' && (
              <Alert type="info" showIcon className="mb-3"
                message={bgProgress !== null && bgProgress < 100 ? t.downloadingModel : t.removing}
                description={bgProgress !== null ? <Progress percent={bgProgress} size="small" /> : undefined} />
            )}
            {bgState === 'done' && <Alert type="success" showIcon className="mb-3" message={t.removed} />}
            {bgState === 'failed' && (
              <Alert type="warning" showIcon className="mb-3" message={t.removeFailed}
                action={<Button size="small" onClick={runRemoveBg}>{t.retry}</Button>} />
            )}
            {/* Preview with mm rulers on top + left; head-range band and eye line marked on the left ruler */}
            <div className="mx-auto w-fit max-w-full">
              <div className="flex">
                <div style={{ width: 38 }} />
                <div style={{ width: sheet === 'single' ? `min(420px, ${Math.round(420 * preset.widthMm / Math.max(preset.widthMm, preset.heightMm))}px)` : 420, maxWidth: 'calc(100vw - 140px)' }}>
                  <Ruler lengthMm={sheet === 'single' ? preset.widthMm : (sheet === 'a4' ? 210 : 152.4)} vertical={false} t={t} />
                </div>
              </div>
              <div className="flex items-stretch">
                <Ruler lengthMm={sheet === 'single' ? preset.heightMm : (sheet === 'a4' ? 297 : 101.6)} vertical preset={sheet === 'single' ? preset : null} t={t} />
                <canvas ref={canvasRef} role="img" aria-label={t.dragHint}
                  className="block h-auto cursor-grab touch-none rounded-md border border-slate-300 bg-[repeating-conic-gradient(#e4e4e7_0%_25%,#fafafa_0%_50%)] bg-[length:20px_20px] active:cursor-grabbing"
                  style={{ width: sheet === 'single' ? `min(420px, ${Math.round(420 * preset.widthMm / Math.max(preset.widthMm, preset.heightMm))}px)` : 420, maxWidth: 'calc(100vw - 140px)' }}
                  onPointerDown={onPointerDown} onPointerMove={onPointerMove}
                  onPointerUp={() => { dragRef.current = null; }} onPointerCancel={() => { dragRef.current = null; }}
                  onWheel={onWheel} />
              </div>
            </div>
            <p className="mt-3 text-center text-sm font-medium text-slate-700">
              {sheet === 'single' ? t.sizeIs(preset) : t.copies(layout.cells.length, sheet === 'a4' ? 'A4' : '4 × 6 in')}
            </p>
            <p className="mt-1 text-center text-xs text-slate-500">{t.dragHint}</p>
            <div className="mx-auto mt-5 w-full max-w-[430px]">
              <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">{t.mockup} · {preset.widthMm} × {preset.heightMm} mm</p>
              {/* Rough passport-page line drawing (88 × 125 mm); photo box keeps the preset's real share of the page */}
              <div className="relative mx-auto w-full rounded-[10px] border-2 border-slate-300 bg-slate-50" style={{ aspectRatio: '88 / 125' }}>
                <div className="absolute left-[6%] top-[5%] h-[3%] w-[45%] rounded bg-slate-300" />
                <div className="absolute left-[6%] top-[10%] overflow-hidden rounded-[3px] border border-slate-400 bg-white"
                  style={{ width: `${(preset.widthMm / 88) * 100}%`, aspectRatio: `${preset.widthMm} / ${preset.heightMm}` }}>
                  <canvas ref={mockRef} className="block h-full w-full" />
                </div>
                <div className="absolute top-[10%] flex flex-col gap-[0.55rem]" style={{ left: `${6 + (preset.widthMm / 88) * 100 + 4}%`, right: '6%' }}>
                  {[85, 65, 75, 55, 70, 45].map((w, i) => (
                    <div key={i} className="h-[7px] rounded bg-slate-300" style={{ width: `${w}%` }} />
                  ))}
                </div>
                <div className="absolute bottom-[16%] left-[6%] flex h-[9%] w-[16%] items-center justify-center rounded-md border-2 border-slate-400">
                  <div className="h-[55%] w-[65%] rounded-sm border border-slate-400" />
                </div>
                <div className="absolute bottom-[5%] left-[6%] right-[6%] flex flex-col gap-1.5 font-mono text-[10px] tracking-[0.18em] text-slate-400">
                  <span className="truncate">P&lt;UTO{'<'.repeat(24)}</span>
                  <span className="truncate">{'0'.repeat(9)}{'<'.repeat(18)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">{t.country}</span>
              <Select className="w-full" value={presetId} onChange={setPresetId} showSearch optionFilterProp="label"
                options={ID_PRESETS.map((p) => ({ value: p.id, label: `${p.label} · ${p.widthPx}×${p.heightPx}px` }))} />
            </label>
            <div>
              <span className="mb-1 block text-sm font-semibold text-slate-700">{t.background}</span>
              <div className="flex flex-wrap gap-2">
                {BACKDROPS.map(({ key, color }) => (
                  <Button key={key} size="middle"
                    type={backdrop === color ? 'primary' : 'default'}
                    className={backdrop === color ? 'bg-black' : ''}
                    onClick={async () => {
                      if (color && !cutoutRef.current) { setBackdrop(color); await runRemoveBg(); }
                      else setBackdrop(color);
                    }}>
                    {color && <span className="mr-1 inline-block h-3 w-3 rounded-full border border-slate-300 align-[-1px]" style={{ background: color }} />}
                    {t[key]}
                  </Button>
                ))}
              </div>
            </div>
            <label className="block">
              <span className="mb-1 flex justify-between text-sm font-semibold text-slate-700">{t.zoom}<span>{zoom.toFixed(2)}×</span></span>
              <Slider min={1} max={3} step={0.01} value={zoom} onChange={setZoom} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-slate-600">{t.brightness}</span>
                <Slider min={60} max={140} value={brightness} onChange={setBrightness} />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-slate-600">{t.contrast}</span>
                <Slider min={60} max={140} value={contrast} onChange={setContrast} />
              </label>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">{t.guide}</span>
              <Switch checked={showGuide} onChange={setShowGuide} />
            </div>
            <Button onClick={rotate}>{t.rotate} 90°</Button>
            <div>
              <span className="mb-1 block text-sm font-semibold text-slate-700">{t.layout}</span>
              <Segmented block value={sheet} onChange={setSheet}
                options={[{ value: 'single', label: t.single }, { value: 'a4', label: t.a4 }, { value: '4x6', label: t.sheet46 }]} />
            </div>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-slate-700">{t.limit}</span>
              <Select className="w-full" value={maxKb} onChange={setMaxKb}
                options={[0, 20, 50, 100].map((kb) => ({ value: kb, label: kb ? t.under(kb) : t.best }))} />
            </label>
            <Button type="primary" size="large" className="bg-black" icon={<Icon name="Download" />}
              disabled={bgState === 'working'} onClick={() => download('single')}>
              {t.downloadSingle} · {preset.widthPx}×{preset.heightPx}
            </Button>
            <Button size="large" icon={<Icon name="Download" />}
              disabled={bgState === 'working'} onClick={() => download(sheet === 'single' ? 'a4' : sheet)}>
              {t.downloadSheet} (A4)
            </Button>
            <UploadDragger accept="image/*" beforeUpload={onFile} rootClassName="!py-2" desc={t.replace} />
          </div>
        </div>
      )}
    </div>
  );
}
