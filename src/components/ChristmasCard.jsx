import React, { useEffect, useRef, useState } from 'react';

// Christmas / New Year card maker. Everything is drawn locally on a canvas:
// the photo never leaves the device and no external assets are loaded.
// Designs are procedural (gradients, snow, stars, simple tree/ornament
// shapes) with a seeded random generator so the preview is stable.

const DESIGNS = [
    { id: 'evergreen', top: '#0b3d2e', bottom: '#14532d', accent: '#fbbf24', text: '#ffffff', motif: 'tree' },
    { id: 'cranberry', top: '#7f1d1d', bottom: '#b91c1c', accent: '#fde68a', text: '#ffffff', motif: 'ornaments' },
    { id: 'midnight', top: '#0f172a', bottom: '#1e3a5f', accent: '#facc15', text: '#ffffff', motif: 'stars' },
    { id: 'frost', top: '#e0f2fe', bottom: '#f8fafc', accent: '#0284c7', text: '#0c4a6e', motif: 'snow' },
    { id: 'gold', top: '#fef3c7', bottom: '#fde68a', accent: '#b45309', text: '#78350f', motif: 'ornaments' },
    { id: 'plum', top: '#3b0764', bottom: '#6d28d9', accent: '#fbbf24', text: '#ffffff', motif: 'stars' }
];

const TEXT_COLORS = ['#ffffff', '#fde68a', '#fbbf24', '#0c4a6e', '#78350f', '#7f1d1d'];

// Deterministic pseudo-random generator (mulberry32) so snow/star layouts
// do not jump around between redraws.
const seededRandom = (seed) => {
    let a = seed >>> 0;
    return () => {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

const roundRectPath = (ctx, x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
};

const drawStar = (ctx, cx, cy, r, color) => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
        const radius = i % 2 === 0 ? r : r * 0.45;
        const angle = (Math.PI / 5) * i - Math.PI / 2;
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
};

const drawTree = (ctx, cx, baseY, height, color, accent) => {
    ctx.save();
    ctx.fillStyle = color;
    const tiers = 3;
    for (let i = 0; i < tiers; i += 1) {
        const tierH = height / tiers;
        const tierW = (height * 0.62) * (1 - i * 0.22);
        const topY = baseY - height + i * tierH * 0.82;
        ctx.beginPath();
        ctx.moveTo(cx, topY);
        ctx.lineTo(cx - tierW / 2, topY + tierH);
        ctx.lineTo(cx + tierW / 2, topY + tierH);
        ctx.closePath();
        ctx.fill();
    }
    ctx.fillRect(cx - height * 0.035, baseY - height * 0.06, height * 0.07, height * 0.06);
    drawStar(ctx, cx, baseY - height - height * 0.045, height * 0.055, accent);
    ctx.restore();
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
        } else {
            line = next;
        }
    }
    if (line) lines.push(line);
    return lines;
};

const drawCard = (canvas, state) => {
    const { design, photo, greeting, message, sender, senderPrefix, textColor, greetingScale, square } = state;
    const W = 1080;
    const H = square ? 1080 : 1350;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const rand = seededRandom(design.id.length * 7919 + (square ? 13 : 7));

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, design.top);
    grad.addColorStop(1, design.bottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Snow / stars scattered over the background.
    for (let i = 0; i < 140; i += 1) {
        const x = rand() * W;
        const y = rand() * H;
        const r = 1.5 + rand() * 3.5;
        ctx.save();
        ctx.globalAlpha = 0.25 + rand() * 0.6;
        ctx.fillStyle = design.id === 'frost' || design.id === 'gold' ? '#ffffff' : '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    if (design.motif === 'stars') {
        for (let i = 0; i < 14; i += 1) {
            drawStar(ctx, rand() * W, rand() * H * 0.7, 6 + rand() * 10, design.accent);
        }
    }
    if (design.motif === 'ornaments') {
        for (let i = 0; i < 9; i += 1) {
            const x = 70 + rand() * (W - 140);
            const y = 40 + rand() * 150;
            const r = 16 + rand() * 22;
            ctx.save();
            ctx.strokeStyle = design.accent;
            ctx.globalAlpha = 0.8;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, y - r);
            ctx.stroke();
            ctx.globalAlpha = 1;
            ctx.fillStyle = i % 2 === 0 ? design.accent : '#ffffff';
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    // Inner border frame.
    ctx.save();
    ctx.strokeStyle = design.accent;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 4;
    roundRectPath(ctx, 36, 36, W - 72, H - 72, 28);
    ctx.stroke();
    ctx.restore();

    const centerX = W / 2;
    const photoBox = square
        ? { x: 150, y: 110, w: W - 300, h: 430 }
        : { x: 130, y: 130, w: W - 260, h: 560 };

    if (photo) {
        ctx.save();
        roundRectPath(ctx, photoBox.x, photoBox.y, photoBox.w, photoBox.h, 24);
        ctx.clip();
        const scale = Math.max(photoBox.w / photo.naturalWidth, photoBox.h / photo.naturalHeight);
        const dw = photo.naturalWidth * scale;
        const dh = photo.naturalHeight * scale;
        ctx.drawImage(photo, photoBox.x + (photoBox.w - dw) / 2, photoBox.y + (photoBox.h - dh) / 2, dw, dh);
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = design.accent;
        ctx.lineWidth = 5;
        roundRectPath(ctx, photoBox.x, photoBox.y, photoBox.w, photoBox.h, 24);
        ctx.stroke();
        ctx.restore();
    } else if (design.motif === 'tree') {
        drawTree(ctx, centerX, photoBox.y + photoBox.h, photoBox.h * 0.92, 'rgba(255,255,255,0.16)', design.accent);
    } else {
        drawTree(ctx, centerX, photoBox.y + photoBox.h, photoBox.h * 0.92, 'rgba(0,0,0,0.14)', design.accent);
    }

    const fontStack = 'Georgia, "Times New Roman", "Noto Serif", serif';
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    let y = photoBox.y + photoBox.h + (square ? 34 : 52);
    const greetingSize = Math.round((square ? 72 : 84) * greetingScale);
    ctx.font = `bold ${greetingSize}px ${fontStack}`;
    for (const line of wrapText(ctx, greeting, W - 200)) {
        ctx.fillText(line, centerX, y);
        y += greetingSize * 1.18;
    }

    y += 18;
    const messageSize = square ? 36 : 40;
    ctx.font = `${messageSize}px ${fontStack}`;
    for (const line of wrapText(ctx, message, W - 240).slice(0, 4)) {
        ctx.fillText(line, centerX, y);
        y += messageSize * 1.35;
    }

    if (sender.trim()) {
        y += 14;
        ctx.font = `italic ${square ? 34 : 38}px ${fontStack}`;
        ctx.fillText(`${senderPrefix}${sender.trim()}`, centerX, y);
    }
};

export default function ChristmasCard({ ui }) {
    const canvasRef = useRef(null);
    const fileRef = useRef(null);
    const [designIdx, setDesignIdx] = useState(0);
    const [photo, setPhoto] = useState(null);
    const [photoName, setPhotoName] = useState('');
    const [greeting, setGreeting] = useState(ui.greetingDefault);
    const [message, setMessage] = useState(ui.messageDefault);
    const [sender, setSender] = useState('');
    const [textColor, setTextColor] = useState(DESIGNS[0].text);
    const [greetingScale, setGreetingScale] = useState(1);
    const [square, setSquare] = useState(false);
    const [error, setError] = useState('');

    const design = DESIGNS[designIdx];

    useEffect(() => {
        if (canvasRef.current) {
            drawCard(canvasRef.current, {
                design, photo, greeting, message, sender,
                senderPrefix: ui.senderPrefix, textColor, greetingScale, square
            });
        }
    }, [design, photo, greeting, message, sender, textColor, greetingScale, square, ui.senderPrefix]);

    const pickDesign = (idx) => {
        setDesignIdx(idx);
        setTextColor(DESIGNS[idx].text);
    };

    const loadPhoto = (file) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setError(ui.errorNotImage);
            return;
        }
        setError('');
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            setPhoto(img);
            setPhotoName(file.name);
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            setError(ui.errorNotImage);
        };
        img.src = url;
    };

    const download = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.toBlob((blob) => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = square ? 'christmas-card-1080x1080.png' : 'christmas-card-1080x1350.png';
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
        }, 'image/png');
    };

    const inputClass = 'w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none';
    const labelClass = 'mb-1 block text-sm font-semibold text-slate-700';

    return (
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
            <div className="flex items-start justify-center">
                <canvas
                    ref={canvasRef}
                    className="w-full max-w-[420px] rounded-lg shadow-lg"
                    aria-label={ui.greetingDefault}
                />
            </div>
            <div className="space-y-4 text-left">
                <div>
                    <span className={labelClass}>{ui.designLabel}</span>
                    <div className="flex flex-wrap gap-2">
                        {DESIGNS.map((d, i) => (
                            <button
                                key={d.id}
                                type="button"
                                onClick={() => pickDesign(i)}
                                className={`rounded-md border px-3 py-1.5 text-sm ${i === designIdx ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-blue-400'}`}
                            >
                                {ui.designs[i] || d.id}
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <span className={labelClass}>{ui.photoLabel}</span>
                    <div
                        role="button"
                        tabIndex={0}
                        onClick={() => fileRef.current?.click()}
                        onKeyDown={(e) => { if (e.key === 'Enter') fileRef.current?.click(); }}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => { e.preventDefault(); loadPhoto(e.dataTransfer.files?.[0]); }}
                        className="cursor-pointer rounded-md border border-dashed border-slate-300 bg-white/70 px-3 py-4 text-center hover:border-blue-400"
                    >
                        <div className="text-sm font-medium text-slate-700">{photoName || ui.addPhoto}</div>
                        <div className="mt-1 text-xs text-slate-500">{ui.addPhotoDesc}</div>
                    </div>
                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => loadPhoto(e.target.files?.[0])}
                    />
                    {photo && (
                        <button
                            type="button"
                            onClick={() => { setPhoto(null); setPhotoName(''); }}
                            className="mt-2 text-sm text-red-600 hover:underline"
                        >
                            {ui.removePhoto}
                        </button>
                    )}
                    {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                </div>
                <div>
                    <label className={labelClass} htmlFor="card-greeting">{ui.greetingLabel}</label>
                    <input id="card-greeting" className={inputClass} value={greeting} maxLength={60} onChange={(e) => setGreeting(e.target.value)} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="card-message">{ui.messageLabel}</label>
                    <textarea id="card-message" className={inputClass} rows={3} value={message} maxLength={220} onChange={(e) => setMessage(e.target.value)} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="card-sender">{ui.senderLabel}</label>
                    <input id="card-sender" className={inputClass} value={sender} maxLength={40} placeholder={ui.senderPlaceholder} onChange={(e) => setSender(e.target.value)} />
                </div>
                <div className="flex flex-wrap items-end gap-6">
                    <div>
                        <span className={labelClass}>{ui.textColorLabel}</span>
                        <div className="flex items-center gap-2">
                            {TEXT_COLORS.map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    aria-label={c}
                                    onClick={() => setTextColor(c)}
                                    className={`h-7 w-7 rounded-full border ${textColor === c ? 'ring-2 ring-blue-600 ring-offset-1' : 'border-slate-300'}`}
                                    style={{ backgroundColor: c }}
                                />
                            ))}
                            <input
                                type="color"
                                value={textColor}
                                onChange={(e) => setTextColor(e.target.value)}
                                className="h-7 w-9 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                                aria-label={ui.textColorLabel}
                            />
                        </div>
                    </div>
                    <div>
                        <label className={labelClass} htmlFor="card-greeting-size">{ui.greetingSizeLabel}</label>
                        <input
                            id="card-greeting-size"
                            type="range"
                            min="0.7"
                            max="1.3"
                            step="0.05"
                            value={greetingScale}
                            onChange={(e) => setGreetingScale(Number(e.target.value))}
                        />
                    </div>
                </div>
                <div>
                    <span className={labelClass}>{ui.sizeLabel}</span>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => setSquare(false)}
                            className={`rounded-md border px-3 py-1.5 text-sm ${!square ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-blue-400'}`}
                        >
                            {ui.sizePortrait}
                        </button>
                        <button
                            type="button"
                            onClick={() => setSquare(true)}
                            className={`rounded-md border px-3 py-1.5 text-sm ${square ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-blue-400'}`}
                        >
                            {ui.sizeSquare}
                        </button>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={download}
                    className="w-full rounded-md bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700"
                >
                    {ui.download}
                </button>
            </div>
        </div>
    );
}
