import { UploadAction } from './UploadAction';
import { notifyToolSuccess } from '@lib/toolSuccess';
import usePaste from '@lib/usePaste';
import React, { useEffect, useRef, useState } from 'react';

// Birthday card + invitation card maker (kind: 'birthday' | 'invitation').
// Pure frontend: the card is drawn locally on canvas, photos never uploaded.
// Example photo is a self-hosted free picjumbo image, honestly labeled.

const SERIF = 'Georgia, "Times New Roman", "Noto Serif", serif';
const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

const BIRTHDAY_THEMES = [
    { id: 'pink', bg: '#fff0f4', bg2: '#ffd9e4', ink: '#5b2333', accent: '#e0507a', accent2: '#f2a03d' },
    { id: 'sky', bg: '#eaf4fd', bg2: '#c9e2f8', ink: '#1e3a5f', accent: '#3b82c4', accent2: '#f2a03d' },
    { id: 'mint', bg: '#ecf7ef', bg2: '#cdeeda', ink: '#1f4030', accent: '#2e9e6b', accent2: '#e0507a' },
    { id: 'lavender', bg: '#f2eefc', bg2: '#ddd2f5', ink: '#3a2a5f', accent: '#7c5cd6', accent2: '#e0507a' },
    { id: 'night', bg: '#1d1830', bg2: '#33254f', ink: '#f7f0e1', accent: '#f2c14e', accent2: '#e0507a' }
];
const OCCASIONS = ['birthday', 'wedding', 'baby', 'party'];
const OCCASION_THEMES = {
    birthday: { bg: '#fff6ec', bg2: '#ffe3c2', ink: '#5f3a1e', accent: '#e07856', accent2: '#e0507a' },
    wedding: { bg: '#fdfaf3', bg2: '#f3ead8', ink: '#4a3f2a', accent: '#b08d4f', accent2: '#c9a86a' },
    baby: { bg: '#eef6fd', bg2: '#fdeef2', ink: '#33506b', accent: '#6aa9d8', accent2: '#e58bb1' },
    party: { bg: '#191423', bg2: '#2c2140', ink: '#f5efe6', accent: '#f2c14e', accent2: '#e0507a' }
};
const STICKERS = ['balloon', 'cake', 'gift', 'star', 'heart', 'sparkle'];
const EXAMPLE = { birthday: '/christmas/bg-gifts-bokeh.jpg', invitation: '/christmas/bg-tree-bokeh.jpg' };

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

const drawCover = (ctx, img, x, y, w, h, r = 28) => {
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

const seeded = (seed) => () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const confetti = (ctx, W, H, colors, n = 90, seed = 7) => {
    const rand = seeded(seed);
    ctx.save();
    for (let i = 0; i < n; i += 1) {
        ctx.fillStyle = colors[i % colors.length];
        ctx.globalAlpha = 0.55 + rand() * 0.45;
        const x = rand() * W; const y = rand() * H;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rand() * Math.PI);
        if (rand() > 0.5) ctx.fillRect(-9, -4, 18, 8);
        else { ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
    }
    ctx.restore();
};

const balloon = (ctx, x, y, r, color) => {
    ctx.save();
    ctx.strokeStyle = 'rgba(90,70,60,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + r * 1.25);
    ctx.bezierCurveTo(x - r * 0.4, y + r * 1.9, x + r * 0.4, y + r * 2.4, x, y + r * 3.1);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - r * 0.16, y + r * 1.02);
    ctx.lineTo(x + r * 0.16, y + r * 1.02);
    ctx.lineTo(x, y + r * 1.28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.3, y - r * 0.35, r * 0.18, r * 0.3, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
};

const cake = (ctx, cx, cy, s, theme) => {
    ctx.save();
    ctx.translate(cx, cy);
    const layers = [
        { w: 340, h: 92, y: 60, c: theme.accent },
        { w: 272, h: 84, y: -22, c: theme.accent2 },
        { w: 204, h: 76, y: -96, c: theme.accent }
    ];
    layers.forEach(({ w, h, y, c }) => {
        ctx.fillStyle = c;
        roundRect(ctx, -w / 2, y, w, h, 18); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        roundRect(ctx, -w / 2, y, w, 26, 13); ctx.fill();
    });
    [-64, 0, 64].forEach((x) => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 7, -176, 14, 72);
        ctx.fillStyle = '#f6b73c';
        ctx.beginPath();
        ctx.ellipse(x, -196, 13, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff3c4';
        ctx.beginPath();
        ctx.ellipse(x, -190, 6, 11, 0, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath();
    ctx.ellipse(0, 168, 210 * s, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
};

const star = (ctx, cx, cy, r, fill) => {
    ctx.save(); ctx.fillStyle = fill; ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
        const rad = i % 2 === 0 ? r : r * 0.45;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        const x = cx + Math.cos(a) * rad; const y = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
};

const heart = (ctx, cx, cy, r, fill) => {
    ctx.save(); ctx.fillStyle = fill; ctx.beginPath();
    ctx.moveTo(cx, cy + r * 0.85);
    ctx.bezierCurveTo(cx - r * 1.5, cy, cx - r * 0.8, cy - r * 1.1, cx, cy - r * 0.35);
    ctx.bezierCurveTo(cx + r * 0.8, cy - r * 1.1, cx + r * 1.5, cy, cx, cy + r * 0.85);
    ctx.fill(); ctx.restore();
};

const sparkle = (ctx, cx, cy, r, fill) => {
    ctx.save(); ctx.fillStyle = fill; ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx, cy, cx + r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + r);
    ctx.quadraticCurveTo(cx, cy, cx - r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - r);
    ctx.fill(); ctx.restore();
};

const gift = (ctx, cx, cy, r, theme) => {
    ctx.save();
    ctx.fillStyle = theme.accent;
    roundRect(ctx, cx - r, cy - r * 0.35, r * 2, r * 1.35, 10); ctx.fill();
    ctx.fillStyle = theme.accent2;
    roundRect(ctx, cx - r * 1.12, cy - r * 0.72, r * 2.24, r * 0.42, 10); ctx.fill();
    ctx.fillRect(cx - r * 0.16, cy - r * 0.72, r * 0.32, r * 1.72);
    ctx.strokeStyle = theme.accent2; ctx.lineWidth = r * 0.16;
    [-0.45, 0.45].forEach((d) => {
        ctx.beginPath();
        ctx.ellipse(cx + d * r, cy - r * 0.95, r * 0.34, r * 0.2, d, 0, Math.PI * 2);
        ctx.stroke();
    });
    ctx.restore();
};

const drawSticker = (ctx, type, x, y, size, theme) => {
    if (type === 'balloon') balloon(ctx, x, y - size * 0.6, size * 0.75, theme.accent);
    else if (type === 'cake') { ctx.save(); ctx.translate(x, y); ctx.scale(size / 190, size / 190); ctx.translate(-x, -y); cake(ctx, x, y, 1, theme); ctx.restore(); }
    else if (type === 'gift') gift(ctx, x, y, size * 0.8, theme);
    else if (type === 'star') star(ctx, x, y, size, theme.accent2);
    else if (type === 'heart') heart(ctx, x, y, size, '#e0507a');
    else sparkle(ctx, x, y, size, theme.accent);
};

const wrapText = (ctx, text, maxWidth, maxLines = 3) => {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = []; let line = '';
    for (const word of words) {
        const next = line ? `${line} ${word}` : word;
        if (ctx.measureText(next).width > maxWidth && line) { lines.push(line); line = word; }
        else line = next;
    }
    if (line) lines.push(line);
    return lines.slice(0, maxLines);
};

const centerLines = (ctx, text, cx, y, lineH, maxW, maxLines = 3) => {
    const lines = wrapText(ctx, text, maxW, maxLines);
    lines.forEach((line, i) => ctx.fillText(line, cx, y + i * lineH));
    return lines.length;
};

const bgGradient = (ctx, W, H, theme) => {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, theme.bg);
    grad.addColorStop(1, theme.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
};

const ageBadge = (ctx, x, y, age, theme) => {
    if (!String(age || '').trim()) return;
    ctx.save();
    ctx.fillStyle = theme.accent;
    ctx.beginPath(); ctx.arc(x, y, 74, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, 62, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `700 ${String(age).length > 2 ? 44 : 58}px ${SERIF}`;
    ctx.fillText(String(age).trim(), x, y + 2);
    ctx.restore();
};

export const drawBirthday = (ctx, W, H, opts) => {
    const { theme, layout, photo, fields, stickers } = opts;
    const f = fields;
    const onPhoto = layout === 'full' && photo;
    if (onPhoto) {
        drawCover(ctx, photo, 0, 0, W, H, 0);
        const scrim = ctx.createLinearGradient(0, H * 0.42, 0, H);
        scrim.addColorStop(0, 'rgba(20,12,24,0)');
        scrim.addColorStop(1, 'rgba(20,12,24,0.82)');
        ctx.fillStyle = scrim;
        ctx.fillRect(0, 0, W, H);
    } else {
        bgGradient(ctx, W, H, theme);
        confetti(ctx, W, H, [theme.accent, theme.accent2, '#f6d98a', '#7fc8a9'], layout === 'party' ? 110 : 55);
    }
    const ink = onPhoto ? '#ffffff' : theme.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    if (layout === 'party') {
        balloon(ctx, 150, 210, 82, theme.accent);
        balloon(ctx, W - 150, 190, 72, theme.accent2);
        balloon(ctx, W - 250, 300, 52, '#7fc8a9');
        cake(ctx, W / 2, H * 0.34, 1, theme);
    } else if (layout === 'photo') {
        if (photo) drawCover(ctx, photo, 70, 70, W - 140, H * 0.5, 36);
        else { balloon(ctx, W / 2 - 160, H * 0.24, 90, theme.accent); balloon(ctx, W / 2 + 150, H * 0.2, 74, theme.accent2); cake(ctx, W / 2, H * 0.36, 0.8, theme); }
        ageBadge(ctx, W - 150, H * 0.5 + 60, f.age, theme);
    }
    if (onPhoto) ageBadge(ctx, W - 140, 150, f.age, theme);

    const base = layout === 'party' ? H * 0.58 : H * 0.66;
    ctx.fillStyle = onPhoto ? '#ffd9a8' : theme.accent;
    ctx.font = `700 ${Math.round(W * 0.04)}px ${SANS}`;
    ctx.fillText(String(f.greeting || '').toUpperCase(), W / 2, base);
    ctx.fillStyle = ink;
    ctx.font = `700 ${Math.round(W * 0.1)}px ${SERIF}`;
    const nameLines = centerLines(ctx, f.name, W / 2, base + W * 0.11, W * 0.105, W - 170, 2);
    let y = base + W * 0.11 + nameLines * W * 0.105 + 26;
    if (layout === 'party' && String(f.age || '').trim()) {
        ageBadge(ctx, W / 2, y + 30, f.age, theme);
        y += 150;
    }
    ctx.font = `italic 400 ${Math.round(W * 0.04)}px ${SERIF}`;
    ctx.globalAlpha = 0.92;
    const msgLines = centerLines(ctx, f.message, W / 2, y, W * 0.052, W - 220, 3);
    ctx.globalAlpha = 1;
    if (f.sender) {
        ctx.font = `600 ${Math.round(W * 0.036)}px ${SANS}`;
        ctx.fillText(f.sender, W / 2, Math.min(y + msgLines * W * 0.052 + 44, H - 64));
    }
    (stickers || []).forEach((s) => drawSticker(ctx, s.type, s.x * W, s.y * H, 52 * (s.scale || 1), theme));
};

const motif = (ctx, occasion, cx, cy, theme) => {
    if (occasion === 'wedding') {
        ctx.save();
        ctx.strokeStyle = theme.accent; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.arc(cx - 42, cy, 52, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + 42, cy, 52, 0, Math.PI * 2); ctx.stroke();
        star(ctx, cx, cy - 78, 20, theme.accent2);
        ctx.restore();
    } else if (occasion === 'baby') {
        ctx.save();
        ctx.fillStyle = '#ffffff';
        [[-70, 18, 52], [0, -12, 68], [72, 18, 52], [0, 26, 62]].forEach(([dx, dy, r]) => {
            ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill();
        });
        star(ctx, cx, cy - 92, 24, theme.accent2);
        heart(ctx, cx + 118, cy - 52, 22, '#e58bb1');
        ctx.restore();
    } else if (occasion === 'party') {
        sparkle(ctx, cx - 90, cy, 34, theme.accent);
        heart(ctx, cx, cy, 38, '#e0507a');
        sparkle(ctx, cx + 90, cy, 34, theme.accent);
    } else {
        balloon(ctx, cx - 92, cy - 30, 46, theme.accent);
        balloon(ctx, cx, cy - 58, 54, theme.accent2);
        balloon(ctx, cx + 92, cy - 30, 46, '#7fc8a9');
    }
};

export const drawInvitation = (ctx, W, H, opts) => {
    const { theme, layout, photo, fields, stickers, occasion, occasionLabel } = opts;
    const f = fields;
    const onPhoto = layout === 'full' && photo;
    if (onPhoto) {
        drawCover(ctx, photo, 0, 0, W, H, 0);
        const scrim = ctx.createLinearGradient(0, H * 0.3, 0, H);
        scrim.addColorStop(0, 'rgba(18,14,20,0.18)');
        scrim.addColorStop(1, 'rgba(18,14,20,0.85)');
        ctx.fillStyle = scrim;
        ctx.fillRect(0, 0, W, H);
    } else bgGradient(ctx, W, H, theme);

    const ink = onPhoto ? '#ffffff' : theme.ink;
    ctx.strokeStyle = onPhoto ? 'rgba(255,255,255,0.75)' : theme.accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(46, 46, W - 92, H - 92);
    ctx.globalAlpha = 0.55;
    ctx.strokeRect(62, 62, W - 124, H - 124);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';

    let y;
    if (layout === 'photo' && photo) {
        drawCover(ctx, photo, 110, 100, W - 220, H * 0.34, 28);
        y = H * 0.34 + 190;
    } else if (layout === 'photo') {
        motif(ctx, occasion, W / 2, 210, theme);
        y = 360;
    } else if (!onPhoto) {
        motif(ctx, occasion, W / 2, 225, theme);
        y = 400;
    } else y = H * 0.44;

    ctx.fillStyle = onPhoto ? '#ffd9a8' : theme.accent;
    ctx.font = `700 ${Math.round(W * 0.034)}px ${SANS}`;
    ctx.fillText(String(occasionLabel || '').toUpperCase(), W / 2, y);
    ctx.fillStyle = ink;
    ctx.font = `700 ${Math.round(W * 0.088)}px ${SERIF}`;
    const titleLines = centerLines(ctx, f.title, W / 2, y + W * 0.1, W * 0.095, W - 210, 2);
    y = y + W * 0.1 + titleLines * W * 0.095 + 18;
    ctx.font = `italic 400 ${Math.round(W * 0.044)}px ${SERIF}`;
    const hostLines = centerLines(ctx, f.hosts, W / 2, y, W * 0.056, W - 230, 2);
    y += hostLines * W * 0.056 + 30;
    // divider
    ctx.strokeStyle = onPhoto ? 'rgba(255,255,255,0.8)' : theme.accent;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2 - 170, y); ctx.lineTo(W / 2 - 26, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W / 2 + 26, y); ctx.lineTo(W / 2 + 170, y); ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, y); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = theme.accent2;
    ctx.fillRect(-10, -10, 20, 20);
    ctx.restore();
    y += 74;
    ctx.fillStyle = ink;
    ctx.font = `700 ${Math.round(W * 0.05)}px ${SERIF}`;
    const when = [f.date, f.time].filter(Boolean).join('  ·  ');
    if (when) { centerLines(ctx, when, W / 2, y, W * 0.06, W - 210, 2); y += W * 0.075; }
    ctx.font = `400 ${Math.round(W * 0.04)}px ${SANS}`;
    if (f.venue) { const vl = centerLines(ctx, f.venue, W / 2, y, W * 0.052, W - 230, 2); y += vl * W * 0.052 + 26; }
    if (f.rsvp) {
        ctx.globalAlpha = 0.9;
        ctx.font = `600 ${Math.round(W * 0.034)}px ${SANS}`;
        centerLines(ctx, f.rsvp, W / 2, Math.min(y + 30, H - 110), W * 0.046, W - 230, 2);
        ctx.globalAlpha = 1;
    }
    (stickers || []).forEach((s) => drawSticker(ctx, s.type, s.x * W, s.y * H, 50 * (s.scale || 1), theme));
};

const loadImage = (src) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
});

const LAYOUTS = { birthday: ['photo', 'full', 'party'], invitation: ['classic', 'photo', 'full'] };
const FIELD_KEYS = {
    birthday: ['greeting', 'name', 'age', 'message', 'sender'],
    invitation: ['title', 'hosts', 'date', 'time', 'venue', 'rsvp']
};

export default function CelebrationCard({ ui, kind }) {
    const t = ui || {};
    const isBirthday = kind === 'birthday';
    const [photo, setPhoto] = useState(null);
    const [isExample, setIsExample] = useState(true);
    const [fields, setFields] = useState(() => ({ ...(t.defaults || {}) }));
    const [layout, setLayout] = useState(isBirthday ? 'photo' : 'classic');
    const [themeIdx, setThemeIdx] = useState(0);
    const [occasion, setOccasion] = useState('birthday');
    const [square, setSquare] = useState(false);
    const [stickers, setStickers] = useState([]);
    const [error, setError] = useState('');
    const canvasRef = useRef(null);
    const dragRef = useRef(null);

    const W = 1080;
    const H = square ? 1080 : 1350;
    const theme = isBirthday ? BIRTHDAY_THEMES[themeIdx] : OCCASION_THEMES[occasion];
    const occasionLabel = (t.occasions || [])[OCCASIONS.indexOf(occasion)] || '';

    useEffect(() => {
        let alive = true;
        loadImage(EXAMPLE[kind]).then((img) => { if (alive) setPhoto(img); }).catch(() => {});
        return () => { alive = false; };
    }, [kind]);

    const renderTo = (canvas, scale = 1) => {
        if (!canvas) return;
        canvas.width = W * scale;
        canvas.height = H * scale;
        const ctx = canvas.getContext('2d');
        ctx.save();
        ctx.scale(scale, scale);
        const opts = { theme, layout, photo, fields, stickers, occasion, occasionLabel };
        if (isBirthday) drawBirthday(ctx, W, H, opts);
        else drawInvitation(ctx, W, H, opts);
        ctx.restore();
    };

    useEffect(() => { renderTo(canvasRef.current, 0.5); });

    const addFile = async (file) => {
        if (!file || !file.type.startsWith('image/')) { setError(t.errorNotImage || 'Only image files are supported.'); return; }
        setError('');
        try {
            const img = await loadImage(URL.createObjectURL(file));
            setPhoto(img);
            setIsExample(false);
            if (layout === 'party' || layout === 'classic') setLayout('photo');
        } catch { setError(t.errorNotImage || 'Only image files are supported.'); }
    };

    usePaste(addFile);

    const download = () => {
        const canvas = document.createElement('canvas');
        renderTo(canvas, 1);
        canvas.toBlob((blob) => {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `${kind}-card.png`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 4000);
            if (blob.size) notifyToolSuccess();
        }, 'image/png');
    };

    const onPointer = (e, phase) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        if (phase === 'down') {
            const hit = stickers.map((s, i) => ({ s, i })).reverse()
                .find(({ s }) => Math.hypot(s.x - x, s.y - y) < 0.09);
            dragRef.current = hit ? hit.i : null;
        } else if (phase === 'move' && dragRef.current !== null && dragRef.current !== undefined) {
            const i = dragRef.current;
            setStickers((prev) => prev.map((s, j) => (j === i ? { ...s, x, y } : s)));
        } else dragRef.current = null;
    };

    const btn = 'rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 hover:border-blue-300 hover:text-blue-600';
    const btnOn = 'rounded-md border border-blue-600 bg-blue-600 px-3 py-1.5 text-sm text-white';
    const inputCls = 'mt-1 w-full rounded-md border border-slate-200 px-3 py-2';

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
                    {isExample && photo && layout !== 'party' && layout !== 'classic' && (
                        <p className="mt-2 text-center text-xs text-slate-500">{t.exampleHint}</p>
                    )}
                </div>
                <div className="w-full flex-1 space-y-4 text-left">
                    <label
                        className="block cursor-pointer rounded-xl border-2 border-dashed border-slate-300 bg-white/70 p-4 text-center hover:border-blue-400"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => { e.preventDefault(); addFile(e.dataTransfer.files[0]); }}
                    >
                        <input type="file" accept="image/*" className="sr-only" onChange={(e) => addFile(e.target.files[0])} />
                        <UploadAction kind="image" />
                        <span className="mt-2 block text-sm text-slate-700">{t.addPhoto}</span>
                        <span className="block text-xs text-slate-500">{t.addPhotoDesc}</span>
                    </label>
                    {error && <p className="text-sm text-red-600">{error}</p>}
                    {photo && (
                        <button type="button" className={btn} onClick={() => { setPhoto(null); setIsExample(false); }}>{t.removePhoto}</button>
                    )}
                    {!isBirthday && (
                        <div>
                            <span className="text-sm font-semibold text-slate-700">{t.occasionLabel}</span>
                            <div className="mt-1 flex flex-wrap gap-2">
                                {OCCASIONS.map((o, i) => (
                                    <button key={o} type="button" className={occasion === o ? btnOn : btn} onClick={() => setOccasion(o)}>{(t.occasions || [])[i] || o}</button>
                                ))}
                            </div>
                        </div>
                    )}
                    <div>
                        <span className="text-sm font-semibold text-slate-700">{t.layoutLabel}</span>
                        <div className="mt-1 flex flex-wrap gap-2">
                            {LAYOUTS[kind].map((l, i) => (
                                <button key={l} type="button" className={layout === l ? btnOn : btn} onClick={() => setLayout(l)}>{(t.layouts || [])[i] || l}</button>
                            ))}
                        </div>
                    </div>
                    {isBirthday && (
                        <div>
                            <span className="text-sm font-semibold text-slate-700">{t.themeLabel}</span>
                            <div className="mt-1 flex flex-wrap gap-2">
                                {BIRTHDAY_THEMES.map((th, i) => (
                                    <button key={th.id} type="button" aria-label={(t.themes || [])[i] || th.id} title={(t.themes || [])[i] || th.id}
                                        className={`h-9 w-9 rounded-full border ${i === themeIdx ? 'ring-2 ring-blue-500' : 'border-slate-200'}`}
                                        style={{ background: `linear-gradient(135deg, ${th.bg}, ${th.accent})` }}
                                        onClick={() => setThemeIdx(i)} />
                                ))}
                            </div>
                        </div>
                    )}
                    {FIELD_KEYS[kind].map((key) => (
                        <div key={key}>
                            <label className="text-sm font-semibold text-slate-700">{(t.labels || {})[key] || key}</label>
                            {key === 'message' ? (
                                <textarea rows={2} value={fields[key] || ''} onChange={(e) => setFields((p) => ({ ...p, [key]: e.target.value }))} className={inputCls} />
                            ) : (
                                <input value={fields[key] || ''} onChange={(e) => setFields((p) => ({ ...p, [key]: e.target.value }))} className={inputCls} />
                            )}
                        </div>
                    ))}
                    <div>
                        <span className="text-sm font-semibold text-slate-700">{t.stickersLabel}</span>
                        <div className="mt-1 flex flex-wrap gap-2">
                            {STICKERS.map((s, i) => (
                                <button key={s} type="button" className={btn} onClick={() => setStickers((p) => [...p, { type: s, x: 0.5, y: 0.4, scale: 1 }])}>{(t.stickers || [])[i] || s}</button>
                            ))}
                            {stickers.length > 0 && (
                                <button type="button" className={btn} onClick={() => setStickers([])}>{t.clearStickers}</button>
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
                    <div className="pt-2">
                        <button type="button" className="rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700" onClick={download}>{t.download}</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
