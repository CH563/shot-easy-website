import { UploadAction } from './UploadAction';
import { notifyToolSuccess } from '@lib/toolSuccess';
import { useFilePaste } from '@lib/usePaste';
import React, { useEffect, useMemo, useRef, useState } from 'react';

// Photo Dump / Instagram collage carousel maker.
// Pure frontend: photos are drawn locally on canvas and never uploaded.
// Example slides use self-hosted free picjumbo photos, honestly labeled.

const THEMES = [
    { id: 'cream', bg: '#faf3e7', bg2: '#f3e2c7', ink: '#3f2d20', accent: '#e07856' },
    { id: 'pink', bg: '#fdeef2', bg2: '#f9d3dd', ink: '#5b2333', accent: '#e0507a' },
    { id: 'sage', bg: '#eef3ea', bg2: '#d7e4cf', ink: '#2e4030', accent: '#6d9c59' },
    { id: 'sky', bg: '#eaf2fb', bg2: '#cbdef5', ink: '#1e3a5f', accent: '#3b82c4' },
    { id: 'night', bg: '#191423', bg2: '#2c2140', ink: '#f5efe6', accent: '#f2c14e' }
];
const LAYOUTS = ['scrapbook', 'polaroid', 'grid', 'film'];
const STICKERS = ['star', 'heart', 'sparkle', 'tape'];
const EXAMPLES = ['/christmas/sample-woman-tree.jpg', '/christmas/sample-dog-santa.jpg', '/christmas/bg-tree-bokeh.jpg', '/christmas/bg-gifts-bokeh.jpg', '/christmas/bg-field-tree.jpg', '/christmas/bg-holly.jpg'];
const SERIF = 'Georgia, "Times New Roman", "Noto Serif", serif';
const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

const roundRect = (ctx, x, y, w, h, r) => {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
};

const drawCover = (ctx, img, x, y, w, h, r = 24) => {
    if (!img) return;
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.save();
    roundRect(ctx, x, y, w, h, r);
    ctx.clip();
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();
};

const drawStar = (ctx, cx, cy, r, fill) => {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
        const rad = i % 2 === 0 ? r : r * 0.45;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
};

const drawHeart = (ctx, cx, cy, r, fill) => {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(cx, cy + r * 0.85);
    ctx.bezierCurveTo(cx - r * 1.5, cy, cx - r * 0.8, cy - r * 1.1, cx, cy - r * 0.35);
    ctx.bezierCurveTo(cx + r * 0.8, cy - r * 1.1, cx + r * 1.5, cy, cx, cy + r * 0.85);
    ctx.fill();
    ctx.restore();
};

const drawSparkle = (ctx, cx, cy, r, fill) => {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx, cy, cx + r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + r);
    ctx.quadraticCurveTo(cx, cy, cx - r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - r);
    ctx.fill();
    ctx.restore();
};

const drawSticker = (ctx, type, x, y, size, accent) => {
    if (type === 'star') drawStar(ctx, x, y, size, accent);
    else if (type === 'heart') drawHeart(ctx, x, y, size, '#e0507a');
    else if (type === 'sparkle') drawSparkle(ctx, x, y, size, accent);
    else if (type === 'tape') {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.5);
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = '#f6d98a';
        ctx.fillRect(-size * 1.4, -size * 0.32, size * 2.8, size * 0.64);
        ctx.restore();
    }
};

const wrapText = (ctx, text, maxWidth) => {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (const word of words) {
        const next = line ? `${line} ${word}` : word;
        if (ctx.measureText(next).width > maxWidth && line) {
            lines.push(line);
            line = word;
        } else line = next;
    }
    if (line) lines.push(line);
    return lines.slice(0, 3);
};

// Build slide list: cover + content slides (3 photos each, max 4 content slides).
export const buildSlides = (photos) => {
    const slides = [{ kind: 'cover', photos: photos.slice(0, 3) }];
    for (let i = 0; i < photos.length && slides.length < 5; i += 3) {
        slides.push({ kind: 'collage', photos: photos.slice(i, i + 3) });
    }
    if (slides.length === 1) slides.push({ kind: 'collage', photos: [] });
    return slides;
};

export const drawSlide = (ctx, W, H, slide, opts) => {
    const { theme, layout, title, subtitle, caption, stickers, slideIndex, slideCount } = opts;
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, theme.bg);
    grad.addColorStop(1, theme.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // dotted scrapbook texture
    ctx.save();
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = 0.14;
    for (let x = 48; x < W; x += 72) for (let y = 48; y < H; y += 72) {
        ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    const photos = slide.photos || [];
    if (slide.kind === 'cover') {
        if (photos[0]) drawCover(ctx, photos[0].img, 70, 90, W - 140, H * 0.52, 36);
        if (photos[1]) {
            ctx.save();
            ctx.translate(W - 250, H * 0.52);
            ctx.rotate(0.06);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-150, -130, 300, 330);
            drawCover(ctx, photos[1].img, -132, -112, 264, 250, 8);
            ctx.restore();
        }
        ctx.fillStyle = theme.ink;
        ctx.textAlign = 'center';
        ctx.font = `700 ${Math.round(W * 0.085)}px ${SERIF}`;
        wrapText(ctx, title, W - 160).forEach((line, i) => {
            ctx.fillText(line, W / 2, H * 0.72 + i * W * 0.095);
        });
        ctx.font = `400 ${Math.round(W * 0.036)}px ${SANS}`;
        ctx.globalAlpha = 0.85;
        ctx.fillText(subtitle || '', W / 2, H * 0.90);
        ctx.globalAlpha = 1;
        drawSparkle(ctx, 110, H * 0.66, 34, theme.accent);
        drawStar(ctx, W - 110, 110, 30, theme.accent);
    } else if (layout === 'film') {
        ctx.fillStyle = '#141414';
        ctx.fillRect(60, 60, W - 120, H - 220);
        ctx.fillStyle = '#f5f5f5';
        for (let y = 100; y < H - 220; y += 72) {
            roundRect(ctx, 84, y, 34, 44, 8); ctx.fill();
            roundRect(ctx, W - 118, y, 34, 44, 8); ctx.fill();
        }
        const cellH = (H - 340) / Math.max(photos.length, 1);
        photos.forEach((p, i) => drawCover(ctx, p.img, 150, 100 + i * cellH, W - 300, cellH - 24, 10));
    } else if (layout === 'grid') {
        const cells = [
            [60, 70, W - 120, H * 0.48],
            [60, H * 0.52, (W - 140) / 2, H * 0.34],
            [80 + (W - 140) / 2, H * 0.52, (W - 140) / 2, H * 0.34]
        ];
        photos.slice(0, 3).forEach((p, i) => drawCover(ctx, p.img, ...cells[i], 28));
    } else {
        // scrapbook / polaroid scatter
        const spots = layout === 'polaroid'
            ? [[90, 90, W * 0.62, H * 0.46, -0.04], [W * 0.36, H * 0.38, W * 0.56, H * 0.40, 0.05], [110, H * 0.62, W * 0.5, H * 0.28, -0.03]]
            : [[70, 80, W * 0.66, H * 0.44, -0.02], [W * 0.40, H * 0.36, W * 0.52, H * 0.38, 0.04], [90, H * 0.60, W * 0.56, H * 0.30, -0.03]];
        photos.slice(0, 3).forEach((p, i) => {
            const [x, y, w, h, rot] = spots[i];
            ctx.save();
            ctx.translate(x + w / 2, y + h / 2);
            ctx.rotate(rot);
            ctx.shadowColor = 'rgba(0,0,0,0.22)';
            ctx.shadowBlur = 28;
            ctx.shadowOffsetY = 12;
            ctx.fillStyle = '#ffffff';
            const pad = layout === 'polaroid' ? 26 : 14;
            const bottom = layout === 'polaroid' ? 84 : 14;
            ctx.fillRect(-w / 2 - pad, -h / 2 - pad, w + pad * 2, h + pad + bottom);
            ctx.shadowColor = 'transparent';
            drawCover(ctx, p.img, -w / 2, -h / 2, w, h, 6);
            ctx.restore();
            drawSticker(ctx, 'tape', x + w / 2, y - 6, 42, theme.accent);
        });
    }

    if (slide.kind !== 'cover' && caption) {
        ctx.fillStyle = theme.ink;
        ctx.textAlign = 'center';
        ctx.font = `italic 400 ${Math.round(W * 0.04)}px ${SERIF}`;
        wrapText(ctx, caption, W - 180).forEach((line, i) => {
            ctx.fillText(line, W / 2, H - 92 + i * W * 0.05);
        });
    }
    (stickers || []).forEach((s) => drawSticker(ctx, s.type, s.x * W, s.y * H, 46 * (s.scale || 1), theme.accent));
    // slide counter
    ctx.fillStyle = theme.ink;
    ctx.globalAlpha = 0.65;
    ctx.textAlign = 'right';
    ctx.font = `600 ${Math.round(W * 0.03)}px ${SANS}`;
    ctx.fillText(`${slideIndex + 1} / ${slideCount}`, W - 56, H - 44);
    ctx.globalAlpha = 1;
};

const loadImage = (src) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
});

export default function PhotoDump({ ui }) {
    const t = ui || {};
    const [photos, setPhotos] = useState([]);
    const [isExample, setIsExample] = useState(true);
    const [title, setTitle] = useState(t.titleDefault || 'December dump');
    const [subtitle, setSubtitle] = useState(t.subtitleDefault || 'little moments, kept');
    const [caption, setCaption] = useState(t.captionDefault || '');
    const [themeIdx, setThemeIdx] = useState(0);
    const [layout, setLayout] = useState('scrapbook');
    const [square, setSquare] = useState(false);
    const [slideIdx, setSlideIdx] = useState(0);
    const [stickers, setStickers] = useState({});
    const [error, setError] = useState('');
    const canvasRef = useRef(null);
    const thumbRefs = useRef([]);
    const dragRef = useRef(null);

    const W = 1080;
    const H = square ? 1080 : 1350;
    const slides = useMemo(() => buildSlides(photos), [photos]);
    const theme = THEMES[themeIdx];

    useEffect(() => {
        let alive = true;
        Promise.all(EXAMPLES.map(loadImage)).then((imgs) => {
            if (alive) setPhotos(imgs.map((img, i) => ({ id: `ex-${i}`, img })));
        }).catch(() => {});
        return () => { alive = false; };
    }, []);

    useEffect(() => { if (slideIdx >= slides.length) setSlideIdx(0); }, [slides.length, slideIdx]);

    const renderTo = (canvas, idx, scale = 1) => {
        if (!canvas || !slides[idx]) return;
        canvas.width = W * scale;
        canvas.height = H * scale;
        const ctx = canvas.getContext('2d');
        ctx.save();
        ctx.scale(scale, scale);
        drawSlide(ctx, W, H, slides[idx], {
            theme, layout, title, subtitle, caption,
            stickers: stickers[idx] || [], slideIndex: idx, slideCount: slides.length
        });
        ctx.restore();
    };

    useEffect(() => { renderTo(canvasRef.current, slideIdx, 0.5); });
    useEffect(() => { slides.forEach((_, i) => renderTo(thumbRefs.current[i], i, 0.14)); });

    const addFiles = async (files) => {
        const list = [...files].filter((f) => f.type.startsWith('image/'));
        if (!list.length) { setError(t.errorNotImage || 'Only image files are supported.'); return; }
        setError('');
        const loaded = [];
        for (const file of list.slice(0, 12)) {
            const url = URL.createObjectURL(file);
            try { loaded.push({ id: `${Date.now()}-${loaded.length}`, img: await loadImage(url) }); } catch { /* skip */ }
        }
        if (loaded.length) {
            setPhotos((prev) => (isExample ? loaded : [...prev, ...loaded].slice(0, 12)));
            setIsExample(false);
            setSlideIdx(0);
        }
    };

    useFilePaste(addFiles);

    const exportSlide = (idx) => new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        renderTo(canvas, idx, 1);
        canvas.toBlob((blob) => resolve(blob), 'image/png');
    });

    const download = (blob, name) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        if (blob.size) notifyToolSuccess();
    };

    const downloadOne = async () => download(await exportSlide(slideIdx), `photo-dump-${slideIdx + 1}.png`);
    const downloadAll = async () => {
        const jszip = await import('jszip');
        const zip = new jszip.default();
        for (let i = 0; i < slides.length; i += 1) {
            zip.file(`photo-dump-${i + 1}.png`, await exportSlide(i));
        }
        download(await zip.generateAsync({ type: 'blob' }), 'photo-dump-carousel.zip');
    };

    const addSticker = (type) => {
        setStickers((prev) => ({
            ...prev,
            [slideIdx]: [...(prev[slideIdx] || []), { type, x: 0.5, y: 0.42, scale: 1 }]
        }));
    };

    const onPointer = (e, phase) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const list = stickers[slideIdx] || [];
        if (phase === 'down') {
            const hit = list.map((s, i) => ({ s, i })).reverse()
                .find(({ s }) => Math.hypot(s.x - x, s.y - y) < 0.09);
            dragRef.current = hit ? hit.i : null;
        } else if (phase === 'move' && dragRef.current !== null && dragRef.current !== undefined) {
            const i = dragRef.current;
            setStickers((prev) => ({
                ...prev,
                [slideIdx]: (prev[slideIdx] || []).map((s, j) => (j === i ? { ...s, x, y } : s))
            }));
        } else dragRef.current = null;
    };

    const btn = 'rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 hover:border-blue-300 hover:text-blue-600';
    const btnOn = 'rounded-md border border-blue-600 bg-blue-600 px-3 py-1.5 text-sm text-white';

    return (
        <div className="mx-auto max-w-5xl">
            <div className="flex flex-col items-center gap-4 md:flex-row md:items-start">
                <div className="w-full max-w-[420px] shrink-0">
                    <canvas
                        ref={canvasRef}
                        className="w-full rounded-xl shadow-lg touch-none cursor-grab"
                        onPointerDown={(e) => onPointer(e, 'down')}
                        onPointerMove={(e) => onPointer(e, 'move')}
                        onPointerUp={(e) => onPointer(e, 'up')}
                    />
                    <div className="mt-3 flex justify-center gap-2">
                        {slides.map((_, i) => (
                            <button key={i} type="button" onClick={() => setSlideIdx(i)} className={i === slideIdx ? 'ring-2 ring-blue-500 rounded-md' : 'opacity-70 hover:opacity-100'}>
                                <canvas ref={(el) => { thumbRefs.current[i] = el; }} className="w-14 rounded-md" />
                            </button>
                        ))}
                    </div>
                    {isExample && <p className="mt-2 text-center text-xs text-slate-500">{t.exampleHint}</p>}
                </div>
                <div className="w-full flex-1 space-y-4 text-left">
                    <label
                        className="block cursor-pointer rounded-xl border-2 border-dashed border-slate-300 bg-white/70 p-4 text-center hover:border-blue-400"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
                    >
                        <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => addFiles(e.target.files)} />
                        <UploadAction kind="image" />
                        <span className="mt-2 block text-sm text-slate-700">{t.addPhoto}</span>
                        <span className="block text-xs text-slate-500">{t.addPhotoDesc}</span>
                    </label>
                    {error && <p className="text-sm text-red-600">{error}</p>}
                    {!isExample && photos.length > 0 && (
                        <button type="button" className={btn} onClick={() => { setPhotos([]); setIsExample(true); }}>{t.removePhoto}</button>
                    )}
                    <div>
                        <label className="text-sm font-semibold text-slate-700">{t.titleLabel}</label>
                        <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2" />
                    </div>
                    <div>
                        <label className="text-sm font-semibold text-slate-700">{t.subtitleLabel}</label>
                        <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2" />
                    </div>
                    <div>
                        <label className="text-sm font-semibold text-slate-700">{t.captionLabel}</label>
                        <input value={caption} onChange={(e) => setCaption(e.target.value)} className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2" />
                    </div>
                    <div>
                        <span className="text-sm font-semibold text-slate-700">{t.layoutLabel}</span>
                        <div className="mt-1 flex flex-wrap gap-2">
                            {LAYOUTS.map((l, i) => (
                                <button key={l} type="button" className={layout === l ? btnOn : btn} onClick={() => setLayout(l)}>{(t.layouts || [])[i] || l}</button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <span className="text-sm font-semibold text-slate-700">{t.themeLabel}</span>
                        <div className="mt-1 flex flex-wrap gap-2">
                            {THEMES.map((th, i) => (
                                <button key={th.id} type="button" aria-label={(t.themes || [])[i] || th.id} title={(t.themes || [])[i] || th.id}
                                    className={`h-9 w-9 rounded-full border ${i === themeIdx ? 'ring-2 ring-blue-500' : 'border-slate-200'}`}
                                    style={{ background: `linear-gradient(135deg, ${th.bg}, ${th.bg2})` }}
                                    onClick={() => setThemeIdx(i)} />
                            ))}
                        </div>
                    </div>
                    <div>
                        <span className="text-sm font-semibold text-slate-700">{t.stickersLabel}</span>
                        <div className="mt-1 flex flex-wrap gap-2">
                            {STICKERS.map((s, i) => (
                                <button key={s} type="button" className={btn} onClick={() => addSticker(s)}>{(t.stickers || [])[i] || s}</button>
                            ))}
                            {(stickers[slideIdx] || []).length > 0 && (
                                <button type="button" className={btn} onClick={() => setStickers((p) => ({ ...p, [slideIdx]: [] }))}>{t.clearStickers}</button>
                            )}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">{t.dragHint}</p>
                    </div>
                    <div>
                        <span className="text-sm font-semibold text-slate-700">{t.sizeLabel}</span>
                        <div className="mt-1 flex gap-2">
                            <button type="button" className={!square ? btnOn : btn} onClick={() => setSquare(false)}>1080 × 1350</button>
                            <button type="button" className={square ? btnOn : btn} onClick={() => setSquare(true)}>1080 × 1080</button>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2">
                        <button type="button" className="rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700" onClick={downloadOne}>{t.downloadSlide}</button>
                        <button type="button" className="rounded-md bg-slate-800 px-4 py-2 font-semibold text-white hover:bg-slate-900" onClick={downloadAll}>{t.downloadAll}</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
