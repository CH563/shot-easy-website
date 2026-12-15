import { UploadAction } from './UploadAction';
import { notifyToolSuccess } from '@lib/toolSuccess';
import { useFilePaste } from '@lib/usePaste';
import React, { useEffect, useRef, useState } from 'react';

// Christmas / New Year card maker, photo-first redesign.
// Everything is drawn locally on a canvas: photos never leave the device,
// no external fonts are loaded; photo preset backgrounds are same-origin
// site assets. Scenes and stickers are detailed
// procedural vector art (layered gradients, shading, highlights).

const DESIGNS = [
    { id: 'evergreen', top: '#06231a', mid: '#0b3d2e', bottom: '#166534', accent: '#fbbf24', text: '#ffffff', scene: 'cabin' },
    { id: 'cranberry', top: '#450a0a', mid: '#7f1d1d', bottom: '#b91c1c', accent: '#fde68a', text: '#ffffff', scene: 'tree' },
    { id: 'midnight', top: '#020617', mid: '#0f172a', bottom: '#1e3a5f', accent: '#facc15', text: '#ffffff', scene: 'cabin' },
    { id: 'frost', top: '#7dd3fc', mid: '#bae6fd', bottom: '#f8fafc', accent: '#0369a1', text: '#0c4a6e', scene: 'tree' },
    { id: 'gold', top: '#451a03', mid: '#92400e', bottom: '#b45309', accent: '#fde68a', text: '#fffbeb', scene: 'tree' },
    { id: 'plum', top: '#2e1065', mid: '#4c1d95', bottom: '#7c3aed', accent: '#fbbf24', text: '#ffffff', scene: 'cabin' },
    // Real photo preset backgrounds (free picjumbo photos, self-hosted).
    { id: 'photo-tree-bokeh', top: '#052e22', mid: '#0b3d2e', bottom: '#14532d', accent: '#fbbf24', text: '#ffffff', scene: 'photo', image: '/christmas/bg-tree-bokeh.jpg' },
    { id: 'photo-gifts', top: '#2b1206', mid: '#451a03', bottom: '#7c2d12', accent: '#fde68a', text: '#ffffff', scene: 'photo', image: '/christmas/bg-gifts-bokeh.jpg' },
    { id: 'photo-field-tree', top: '#0c2a4a', mid: '#164e7e', bottom: '#1d6fa5', accent: '#fde68a', text: '#ffffff', scene: 'photo', image: '/christmas/bg-field-tree.jpg' },
    { id: 'photo-holly', top: '#052e22', mid: '#14532d', bottom: '#166534', accent: '#fca5a5', text: '#ffffff', scene: 'photo', image: '/christmas/bg-holly.jpg' }
];

const LAYOUTS = ['full', 'band', 'collage'];
const STICKER_TYPES = ['hat', 'antlers', 'snowman', 'tree', 'bauble', 'star', 'gift', 'garland', 'snowframe'];
const TEXT_COLORS = ['#ffffff', '#fde68a', '#fbbf24', '#0c4a6e', '#7f1d1d'];
const SERIF = 'Georgia, "Times New Roman", "Noto Serif", serif';
const SCRIPT = '"Segoe Script", "Brush Script MT", "Apple Chancery", Georgia, "Noto Serif", serif';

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
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
};

const circle = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); };

const drawStarShape = (ctx, cx, cy, r, fill) => {
    ctx.save();
    ctx.fillStyle = fill;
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

const goldGradient = (ctx, x, y, w, h) => {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#fef3c7');
    g.addColorStop(0.35, '#f59e0b');
    g.addColorStop(0.55, '#fde68a');
    g.addColorStop(0.8, '#d97706');
    g.addColorStop(1, '#fef3c7');
    return g;
};

// ---- Detailed procedural art -------------------------------------------

const drawDetailedTree = (ctx, cx, baseY, height) => {
    const w = height * 0.72;
    ctx.save();
    // trunk + pot shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(cx, baseY + 6, w * 0.34, height * 0.035, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(cx - height * 0.035, baseY - height * 0.09, height * 0.07, height * 0.09);
    // layered scalloped branches, dark base to lit tips
    const tiers = 6;
    for (let i = tiers - 1; i >= 0; i -= 1) {
        const t = i / (tiers - 1); // 0 top, 1 bottom
        const tierW = w * (0.34 + t * 0.66);
        const topY = baseY - height + t * height * 0.78;
        const tierH = height * 0.30;
        const grad = ctx.createLinearGradient(cx - tierW / 2, topY, cx + tierW / 2, topY + tierH);
        grad.addColorStop(0, '#14532d');
        grad.addColorStop(0.5, '#1d7a44');
        grad.addColorStop(1, '#0b3d2e');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(cx, topY);
        const scallops = 7;
        for (let s = 0; s <= scallops; s += 1) {
            const fx = cx - tierW / 2 + (tierW * s) / scallops;
            const fy = topY + tierH - Math.abs(s / scallops - 0.5) * tierH * 0.55;
            if (s === 0) ctx.lineTo(fx, fy);
            else {
                const px = cx - tierW / 2 + (tierW * (s - 0.5)) / scallops;
                ctx.quadraticCurveTo(px, fy + tierH * 0.22, fx, fy);
            }
        }
        ctx.closePath();
        ctx.fill();
        // snow dusting on branch tops
        ctx.save();
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(cx, topY + tierH * 0.30, tierW * 0.30, tierH * 0.10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    // garland swags
    ctx.save();
    ctx.strokeStyle = 'rgba(251,191,36,0.9)';
    ctx.lineWidth = Math.max(2, height * 0.006);
    for (let i = 0; i < 4; i += 1) {
        const y = baseY - height * (0.72 - i * 0.17);
        const sw = w * (0.30 + i * 0.13);
        ctx.beginPath();
        ctx.moveTo(cx - sw, y);
        ctx.quadraticCurveTo(cx, y + height * 0.09, cx + sw, y);
        ctx.stroke();
    }
    ctx.restore();
    // ornaments + lights (seeded, stable)
    const rand = seededRandom(4242);
    const baubleColors = ['#dc2626', '#f59e0b', '#38bdf8', '#f472b6', '#fde68a'];
    for (let i = 0; i < 34; i += 1) {
        const t = rand();
        const y = baseY - height * 0.06 - t * height * 0.82;
        const halfW = w * 0.5 * (1 - t * 0.62) * 0.86;
        const x = cx + (rand() * 2 - 1) * halfW;
        const r = height * (0.014 + rand() * 0.014);
        if (i % 2 === 0) {
            const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
            const c = baubleColors[i % baubleColors.length];
            g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, c); g.addColorStop(1, 'rgba(0,0,0,0.45)');
            ctx.fillStyle = g; circle(ctx, x, y, r); ctx.fill();
        } else {
            ctx.save();
            ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = height * 0.03;
            ctx.fillStyle = '#fef08a'; circle(ctx, x, y, r * 0.55); ctx.fill();
            ctx.restore();
        }
    }
    // star topper with glow
    ctx.save();
    ctx.shadowColor = '#facc15'; ctx.shadowBlur = height * 0.08;
    drawStarShape(ctx, cx, baseY - height - height * 0.035, height * 0.065, goldGradient(ctx, cx - 40, baseY - height - 60, 80, 80));
    ctx.restore();
    ctx.restore();
};

const drawPine = (ctx, x, baseY, height, color) => {
    ctx.save();
    ctx.fillStyle = color;
    for (let i = 0; i < 3; i += 1) {
        const tierW = height * 0.55 * (1 - i * 0.24);
        const topY = baseY - height + i * height * 0.27;
        ctx.beginPath();
        ctx.moveTo(x, topY);
        ctx.lineTo(x - tierW / 2, topY + height * 0.42);
        ctx.lineTo(x + tierW / 2, topY + height * 0.42);
        ctx.closePath(); ctx.fill();
    }
    ctx.fillRect(x - height * 0.03, baseY - height * 0.08, height * 0.06, height * 0.08);
    ctx.restore();
};

const drawCabin = (ctx, x, baseY, w) => {
    const h = w * 0.62;
    ctx.save();
    ctx.fillStyle = '#3f2a18';
    ctx.fillRect(x, baseY - h * 0.62, w, h * 0.62);
    ctx.fillStyle = '#54371f';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(x, baseY - h * 0.62 + i * h * 0.16, w, 3);
    // roof with snow
    ctx.fillStyle = '#2b1c0e';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.10, baseY - h * 0.60);
    ctx.lineTo(x + w / 2, baseY - h * 1.08);
    ctx.lineTo(x + w * 1.10, baseY - h * 0.60);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = h * 0.07; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.08, baseY - h * 0.63);
    ctx.lineTo(x + w / 2, baseY - h * 1.08);
    ctx.lineTo(x + w * 1.08, baseY - h * 0.63);
    ctx.stroke();
    // warm windows + door
    const win = (wx, wy, ww, wh) => {
        ctx.save();
        ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = 26;
        const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        g.addColorStop(0, '#fef3c7'); g.addColorStop(1, '#f59e0b');
        ctx.fillStyle = g; ctx.fillRect(wx, wy, ww, wh);
        ctx.restore();
        ctx.strokeStyle = '#2b1c0e'; ctx.lineWidth = 4;
        ctx.strokeRect(wx, wy, ww, wh);
        ctx.beginPath();
        ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
        ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2);
        ctx.stroke();
    };
    win(x + w * 0.12, baseY - h * 0.48, w * 0.20, h * 0.26);
    win(x + w * 0.68, baseY - h * 0.48, w * 0.20, h * 0.26);
    ctx.fillStyle = '#2b1c0e';
    ctx.fillRect(x + w * 0.42, baseY - h * 0.52, w * 0.17, h * 0.52);
    circle(ctx, x + w * 0.55, baseY - h * 0.27, 4); ctx.fillStyle = '#fbbf24'; ctx.fill();
    // chimney smoke
    ctx.fillStyle = '#4b3621';
    ctx.fillRect(x + w * 0.72, baseY - h * 1.02, w * 0.09, h * 0.24);
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#e2e8f0';
    circle(ctx, x + w * 0.78, baseY - h * 1.14, w * 0.045); ctx.fill();
    circle(ctx, x + w * 0.83, baseY - h * 1.26, w * 0.065); ctx.fill();
    circle(ctx, x + w * 0.90, baseY - h * 1.40, w * 0.09); ctx.fill();
    ctx.restore();
    ctx.restore();
};

const drawGift = (ctx, cx, cy, s, body = '#b91c1c', ribbon = '#fbbf24') => {
    ctx.save();
    ctx.translate(cx, cy);
    const g = ctx.createLinearGradient(-s / 2, 0, s / 2, 0);
    g.addColorStop(0, body); g.addColorStop(0.5, '#ffffff33'); g.addColorStop(1, body);
    ctx.fillStyle = body;
    roundRectPath(ctx, -s * 0.42, -s * 0.18, s * 0.84, s * 0.62, s * 0.05); ctx.fill();
    ctx.fillStyle = g;
    roundRectPath(ctx, -s * 0.42, -s * 0.18, s * 0.84, s * 0.62, s * 0.05); ctx.fill();
    ctx.fillStyle = ribbon;
    ctx.fillRect(-s * 0.07, -s * 0.18, s * 0.14, s * 0.62);
    roundRectPath(ctx, -s * 0.48, -s * 0.34, s * 0.96, s * 0.20, s * 0.05); ctx.fill();
    ctx.fillRect(-s * 0.07, -s * 0.34, s * 0.14, s * 0.20);
    // bow
    ctx.strokeStyle = ribbon; ctx.lineWidth = s * 0.07;
    for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(dir * s * 0.16, -s * 0.46, s * 0.16, s * 0.10, dir * 0.6, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.restore();
};

const drawLantern = (ctx, cx, cy, s) => {
    ctx.save(); ctx.translate(cx, cy);
    ctx.save(); ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = s * 0.5;
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, s * 0.42);
    g.addColorStop(0, '#fffbeb'); g.addColorStop(0.6, '#fbbf24'); g.addColorStop(1, '#b45309');
    ctx.fillStyle = g;
    roundRectPath(ctx, -s * 0.26, -s * 0.34, s * 0.52, s * 0.68, s * 0.10); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#292524'; ctx.lineWidth = s * 0.055;
    roundRectPath(ctx, -s * 0.26, -s * 0.34, s * 0.52, s * 0.68, s * 0.10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.34); ctx.lineTo(0, s * 0.34); ctx.stroke();
    ctx.fillStyle = '#292524';
    ctx.fillRect(-s * 0.32, -s * 0.44, s * 0.64, s * 0.10);
    ctx.fillRect(-s * 0.32, s * 0.34, s * 0.64, s * 0.10);
    ctx.beginPath(); ctx.arc(0, -s * 0.52, s * 0.12, Math.PI, 0); ctx.stroke();
    ctx.restore();
};

const drawStringLights = (ctx, W, rand) => {
    const colors = ['#f87171', '#fbbf24', '#38bdf8', '#4ade80', '#f472b6'];
    for (let row = 0; row < 2; row += 1) {
        const y0 = 26 + row * 64;
        const sag = 74 + row * 26;
        ctx.save();
        ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-10, y0);
        ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W + 10, y0); ctx.stroke();
        for (let i = 0; i <= 14; i += 1) {
            const t = i / 14;
            const x = -10 + (W + 20) * t;
            const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
            const c = colors[(i + row * 2) % colors.length];
            ctx.save(); ctx.shadowColor = c; ctx.shadowBlur = 22;
            ctx.fillStyle = c; circle(ctx, x, y + 13, 9); ctx.fill(); ctx.restore();
            ctx.fillStyle = 'rgba(255,255,255,0.85)'; circle(ctx, x - 3, y + 9, 3); ctx.fill();
        }
        ctx.restore();
    }
    void rand;
};

const drawScene = (ctx, W, H, design, seed, presetImg = null) => {
    const rand = seededRandom(seed);
    if (design.scene === 'photo' && presetImg) {
        // Real photo preset: cover-fit + scrims so greeting text stays readable.
        drawPhotoCover(ctx, presetImg, { x: 0, y: 0, w: W, h: H });
        const shade = ctx.createLinearGradient(0, 0, 0, H);
        shade.addColorStop(0, 'rgba(0,0,0,0.18)');
        shade.addColorStop(0.45, 'rgba(0,0,0,0.05)');
        shade.addColorStop(0.72, 'rgba(0,0,0,0.38)');
        shade.addColorStop(1, 'rgba(0,0,0,0.68)');
        ctx.fillStyle = shade; ctx.fillRect(0, 0, W, H);
        for (let i = 0; i < 120; i += 1) {
            ctx.save(); ctx.globalAlpha = 0.25 + rand() * 0.6; ctx.fillStyle = '#ffffff';
            circle(ctx, rand() * W, rand() * H, 1.4 + rand() * 3.4); ctx.fill(); ctx.restore();
        }
        return;
    }
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, design.top);
    grad.addColorStop(0.55, design.mid);
    grad.addColorStop(1, design.bottom);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    // bokeh
    for (let i = 0; i < 42; i += 1) {
        const x = rand() * W; const y = rand() * H * 0.75; const r = 14 + rand() * 54;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const warm = rand() > 0.4;
        g.addColorStop(0, warm ? 'rgba(251,191,36,0.20)' : 'rgba(186,230,253,0.18)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; circle(ctx, x, y, r); ctx.fill();
    }
    // stars + falling snow
    for (let i = 0; i < 26; i += 1) drawStarShape(ctx, rand() * W, rand() * H * 0.5, 4 + rand() * 7, 'rgba(254,240,138,0.85)');
    for (let i = 0; i < 190; i += 1) {
        ctx.save(); ctx.globalAlpha = 0.3 + rand() * 0.65; ctx.fillStyle = '#ffffff';
        circle(ctx, rand() * W, rand() * H, 1.4 + rand() * 3.6); ctx.fill(); ctx.restore();
    }
    drawStringLights(ctx, W, rand);
    // distant pines
    const horizon = H * 0.80;
    for (let i = 0; i < 9; i += 1) {
        const x = (i / 8) * W + (rand() - 0.5) * 60;
        drawPine(ctx, x, horizon + 26, H * (0.16 + rand() * 0.13), 'rgba(4,32,22,0.55)');
    }
    // snow ground
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(0, horizon + 40);
    ctx.quadraticCurveTo(W * 0.3, horizon - 26, W * 0.55, horizon + 34);
    ctx.quadraticCurveTo(W * 0.8, horizon + 84, W, horizon + 30);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#bae6fd';
    ctx.beginPath(); ctx.ellipse(W * 0.72, H * 0.94, W * 0.42, H * 0.05, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (design.scene === 'cabin') {
        drawCabin(ctx, W * 0.06, horizon + H * 0.085, W * 0.34);
        drawDetailedTree(ctx, W * 0.74, horizon + H * 0.10, H * 0.52);
    } else {
        drawDetailedTree(ctx, W * 0.5, horizon + H * 0.11, H * 0.60);
        drawPine(ctx, W * 0.10, horizon + H * 0.09, H * 0.30, 'rgba(6,60,40,0.9)');
        drawPine(ctx, W * 0.92, horizon + H * 0.09, H * 0.34, 'rgba(6,60,40,0.9)');
    }
    drawGift(ctx, W * 0.16, H * 0.925, 120, '#b91c1c', '#fbbf24');
    drawGift(ctx, W * 0.86, H * 0.935, 96, '#166534', '#fde68a');
    drawLantern(ctx, W * 0.30, H * 0.915, 92);
};

// ---- Stickers ------------------------------------------------------------

const drawHat = (ctx, s) => {
    ctx.save();
    const g = ctx.createLinearGradient(-s * 0.5, 0, s * 0.5, 0);
    g.addColorStop(0, '#991b1b'); g.addColorStop(0.45, '#ef4444'); g.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-s * 0.46, s * 0.30);
    ctx.quadraticCurveTo(-s * 0.30, -s * 0.42, s * 0.16, -s * 0.52);
    ctx.quadraticCurveTo(s * 0.52, -s * 0.56, s * 0.50, -s * 0.18);
    ctx.quadraticCurveTo(s * 0.34, s * 0.02, s * 0.44, s * 0.30);
    ctx.closePath(); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(-s * 0.12, -s * 0.22, s * 0.13, s * 0.30, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // fur band + pompom
    ctx.fillStyle = '#ffffff';
    roundRectPath(ctx, -s * 0.52, s * 0.24, s * 1.04, s * 0.26, s * 0.13); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#94a3b8';
    roundRectPath(ctx, -s * 0.52, s * 0.40, s * 1.04, s * 0.10, s * 0.05); ctx.fill(); ctx.restore();
    const pg = ctx.createRadialGradient(s * 0.42, -s * 0.24, 2, s * 0.50, -s * 0.16, s * 0.20);
    pg.addColorStop(0, '#ffffff'); pg.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = pg; circle(ctx, s * 0.50, -s * 0.16, s * 0.19); ctx.fill();
    ctx.restore();
};

const drawAntlers = (ctx, s) => {
    ctx.save();
    ctx.strokeStyle = '#7c4a21'; ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
        ctx.lineWidth = s * 0.075;
        ctx.beginPath();
        ctx.moveTo(dir * s * 0.10, s * 0.42);
        ctx.quadraticCurveTo(dir * s * 0.34, s * 0.02, dir * s * 0.44, -s * 0.48);
        ctx.stroke();
        ctx.lineWidth = s * 0.055;
        const branches = [
            [0.20, 0.18, 0.48, 0.06], [0.30, -0.06, 0.58, -0.20], [0.38, -0.28, 0.62, -0.44]
        ];
        for (const [x1, y1, x2, y2] of branches) {
            ctx.beginPath();
            ctx.moveTo(dir * s * x1, s * y1);
            ctx.quadraticCurveTo(dir * s * ((x1 + x2) / 2), s * (y1 - 0.10), dir * s * x2, s * y2);
            ctx.stroke();
        }
        // ear
        ctx.fillStyle = '#a16207';
        ctx.beginPath();
        ctx.ellipse(dir * s * 0.30, s * 0.40, s * 0.20, s * 0.10, dir * -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fbcfe8';
        ctx.beginPath();
        ctx.ellipse(dir * s * 0.30, s * 0.40, s * 0.12, s * 0.055, dir * -0.5, 0, Math.PI * 2);
        ctx.fill();
    }
    // holly at center
    ctx.fillStyle = '#166534';
    for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(dir * s * 0.11, s * 0.40, s * 0.13, s * 0.06, dir * 0.6, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.fillStyle = '#dc2626';
    circle(ctx, 0, s * 0.42, s * 0.055); ctx.fill();
    circle(ctx, s * 0.08, s * 0.47, s * 0.045); ctx.fill();
    circle(ctx, -s * 0.08, s * 0.47, s * 0.045); ctx.fill();
    ctx.restore();
};

const drawSnowman = (ctx, s) => {
    ctx.save();
    const ball = (cy, r) => {
        const g = ctx.createRadialGradient(-r * 0.4, cy - r * 0.4, r * 0.1, 0, cy, r);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.75, '#e0f2fe'); g.addColorStop(1, '#bae6fd');
        ctx.fillStyle = g; circle(ctx, 0, cy, r); ctx.fill();
    };
    ctx.strokeStyle = '#7c4a21'; ctx.lineWidth = s * 0.045; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.24, s * 0.02); ctx.lineTo(-s * 0.52, -s * 0.24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.24, s * 0.02); ctx.lineTo(s * 0.52, -s * 0.30); ctx.stroke();
    ball(s * 0.30, s * 0.34); ball(-s * 0.06, s * 0.26); ball(-s * 0.36, s * 0.20);
    // scarf
    ctx.fillStyle = '#b91c1c';
    roundRectPath(ctx, -s * 0.21, -s * 0.24, s * 0.42, s * 0.13, s * 0.06); ctx.fill();
    roundRectPath(ctx, s * 0.08, -s * 0.16, s * 0.13, s * 0.34, s * 0.04); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(s * 0.08, s * 0.10, s * 0.13, s * 0.045);
    // face
    ctx.fillStyle = '#1e293b';
    circle(ctx, -s * 0.07, -s * 0.40, s * 0.028); ctx.fill();
    circle(ctx, s * 0.07, -s * 0.40, s * 0.028); ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.36); ctx.lineTo(s * 0.30, -s * 0.30); ctx.lineTo(0, -s * 0.29);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fda4af'; ctx.save(); ctx.globalAlpha = 0.8;
    circle(ctx, -s * 0.13, -s * 0.31, s * 0.045); ctx.fill();
    circle(ctx, s * 0.13, -s * 0.31, s * 0.045); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#1e293b';
    circle(ctx, 0, -s * 0.02, s * 0.035); ctx.fill();
    circle(ctx, 0, s * 0.10, s * 0.035); ctx.fill();
    // mini hat
    ctx.save(); ctx.translate(0, -s * 0.52); ctx.rotate(-0.18); drawHat(ctx, s * 0.62); ctx.restore();
    ctx.restore();
};

const drawBauble = (ctx, s) => {
    ctx.save();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = s * 0.03;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.62); ctx.lineTo(0, -s * 0.36); ctx.stroke();
    ctx.fillStyle = '#d97706';
    roundRectPath(ctx, -s * 0.11, -s * 0.40, s * 0.22, s * 0.14, s * 0.03); ctx.fill();
    const g = ctx.createRadialGradient(-s * 0.16, -s * 0.12, s * 0.05, 0, s * 0.08, s * 0.46);
    g.addColorStop(0, '#fecaca'); g.addColorStop(0.35, '#dc2626'); g.addColorStop(1, '#450a0a');
    ctx.fillStyle = g; circle(ctx, 0, s * 0.08, s * 0.44); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.9; ctx.strokeStyle = '#fde68a'; ctx.lineWidth = s * 0.035;
    ctx.beginPath(); ctx.arc(0, s * 0.08, s * 0.34, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, s * 0.08, s * 0.34, Math.PI + 0.25, Math.PI * 2 - 0.25); ctx.stroke();
    ctx.restore();
    drawStarShape(ctx, 0, s * 0.08, s * 0.13, '#fde68a');
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.ellipse(-s * 0.17, -s * 0.13, s * 0.09, s * 0.16, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
};

const drawGarland = (ctx, W, s) => {
    // Pine garland swag across the top, drawn in card coordinates.
    ctx.save();
    const rand = seededRandom(777);
    for (let swag = 0; swag < 2; swag += 1) {
        const x0 = swag * (W / 2);
        for (let i = 0; i <= 46; i += 1) {
            const t = i / 46;
            const x = x0 + (W / 2) * t;
            const y = 18 + Math.sin(t * Math.PI) * s * 0.55 + (rand() - 0.5) * 16;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate((rand() - 0.5) * 1.6);
            ctx.fillStyle = i % 3 === 0 ? '#1d7a44' : '#14532d';
            ctx.beginPath();
            ctx.ellipse(0, 0, 30 + rand() * 22, 10 + rand() * 7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }
    const colors = ['#dc2626', '#f59e0b', '#38bdf8', '#fde68a'];
    for (let i = 0; i < 22; i += 1) {
        const t = rand();
        const x = t * W;
        const y = 30 + Math.sin((t % 0.5) * 2 * Math.PI) * s * 0.55 + rand() * 26;
        const r = 9 + rand() * 9;
        const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, 1, x, y, r);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, colors[i % 4]); g.addColorStop(1, 'rgba(0,0,0,0.4)');
        ctx.fillStyle = g; circle(ctx, x, y, r); ctx.fill();
    }
    ctx.restore();
};

const drawSnowFrame = (ctx, W, H) => {
    ctx.save();
    const rand = seededRandom(31337);
    ctx.fillStyle = '#ffffff';
    const pile = (cx, cy, r) => {
        const g = ctx.createRadialGradient(cx, cy - r * 0.4, r * 0.1, cx, cy, r);
        g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dbeafe');
        ctx.fillStyle = g; circle(ctx, cx, cy, r); ctx.fill();
    };
    for (let x = -40; x < W + 40; x += 56) {
        pile(x + rand() * 24, -18 + rand() * 20, 44 + rand() * 34);
        pile(x + rand() * 24, H + 18 - rand() * 20, 48 + rand() * 38);
    }
    for (let y = 60; y < H - 40; y += 64) {
        pile(-20 + rand() * 16, y, 36 + rand() * 26);
        pile(W + 20 - rand() * 16, y, 36 + rand() * 26);
    }
    for (let i = 0; i < 60; i += 1) {
        ctx.save(); ctx.globalAlpha = 0.5 + rand() * 0.5; ctx.fillStyle = '#ffffff';
        const edge = rand();
        const x = edge < 0.5 ? rand() * W : (rand() > 0.5 ? rand() * 90 : W - rand() * 90);
        const y = edge < 0.5 ? (rand() > 0.5 ? rand() * 90 : H - rand() * 90) : rand() * H;
        circle(ctx, x, y, 2 + rand() * 4); ctx.fill(); ctx.restore();
    }
    ctx.restore();
};

const drawSticker = (ctx, sticker, W, H) => {
    const x = sticker.x * W;
    const y = sticker.y * H;
    const s = sticker.scale * 300;
    if (sticker.type === 'garland') { drawGarland(ctx, W, s); return; }
    if (sticker.type === 'snowframe') { drawSnowFrame(ctx, W, H); return; }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((sticker.rot * Math.PI) / 180);
    if (sticker.type === 'hat') drawHat(ctx, s);
    else if (sticker.type === 'antlers') drawAntlers(ctx, s);
    else if (sticker.type === 'snowman') drawSnowman(ctx, s * 1.15);
    else if (sticker.type === 'tree') drawDetailedTree(ctx, 0, s * 0.62, s * 1.35);
    else if (sticker.type === 'bauble') drawBauble(ctx, s);
    else if (sticker.type === 'star') {
        ctx.save(); ctx.shadowColor = '#facc15'; ctx.shadowBlur = s * 0.25;
        drawStarShape(ctx, 0, 0, s * 0.5, goldGradient(ctx, -s / 2, -s / 2, s, s));
        ctx.restore();
        drawStarShape(ctx, 0, 0, s * 0.30, 'rgba(254,243,199,0.9)');
    } else if (sticker.type === 'gift') drawGift(ctx, 0, 0, s * 1.05);
    ctx.restore();
};

// ---- Card composition ----------------------------------------------------

const wrapText = (ctx, text, maxWidth) => {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (const word of words) {
        const next = line ? `${line} ${word}` : word;
        if (ctx.measureText(next).width > maxWidth && line) { lines.push(line); line = word; }
        else line = next;
    }
    if (line) lines.push(line);
    return lines;
};

const drawPhotoCover = (ctx, photo, box, zoom = 1, ox = 0, oy = 0, radius = 0) => {
    if (!photo) return;
    ctx.save();
    if (radius > 0) { roundRectPath(ctx, box.x, box.y, box.w, box.h, radius); ctx.clip(); }
    else { ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip(); }
    const scale = Math.max(box.w / photo.naturalWidth, box.h / photo.naturalHeight) * zoom;
    const dw = photo.naturalWidth * scale;
    const dh = photo.naturalHeight * scale;
    const maxOx = Math.max(0, (dw - box.w) / 2);
    const maxOy = Math.max(0, (dh - box.h) / 2);
    const dx = box.x + (box.w - dw) / 2 + Math.max(-maxOx, Math.min(maxOx, ox));
    const dy = box.y + (box.h - dh) / 2 + Math.max(-maxOy, Math.min(maxOy, oy));
    ctx.drawImage(photo, dx, dy, dw, dh);
    ctx.restore();
};

const drawTextBlock = (ctx, state, W, startY, opts = {}) => {
    const { greeting, message, sender, senderPrefix, year, textColor, greetingScale } = state;
    const centerX = W / 2;
    let y = startY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const fillFor = (size) => (textColor === 'gold'
        ? goldGradient(ctx, centerX - W * 0.4, y, W * 0.8, size)
        : textColor);
    if (opts.eyebrow) {
        ctx.save();
        ctx.fillStyle = fillFor(30);
        ctx.font = `600 30px ${SERIF}`;
        ctx.fillText(opts.eyebrow.split('').join('  '), centerX, y);
        ctx.restore();
        y += 46;
    }
    const greetingSize = Math.round((opts.greetingSize || 96) * greetingScale);
    ctx.save();
    if (opts.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4; }
    ctx.fillStyle = fillFor(greetingSize);
    ctx.font = `bold ${greetingSize}px ${SCRIPT}`;
    // Script fonts vary; shrink to fit one line when possible.
    let size = greetingSize;
    while (ctx.measureText(greeting).width > W - 130 && size > 44) {
        size -= 6;
        ctx.font = `bold ${size}px ${SCRIPT}`;
    }
    for (const line of wrapText(ctx, greeting, W - 130).slice(0, 2)) {
        ctx.fillText(line, centerX, y);
        y += size * 1.22;
    }
    ctx.restore();
    if (message.trim()) {
        y += 14;
        const messageSize = opts.messageSize || 38;
        ctx.save();
        if (opts.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 12; }
        ctx.fillStyle = textColor === 'gold' ? '#fffbeb' : textColor;
        ctx.font = `${messageSize}px ${SERIF}`;
        for (const line of wrapText(ctx, message, W - 220).slice(0, 3)) {
            ctx.fillText(line, centerX, y);
            y += messageSize * 1.38;
        }
        ctx.restore();
    }
    const footer = [sender.trim() ? `${senderPrefix}${sender.trim()}` : '', year.trim()].filter(Boolean).join('  ·  ');
    if (footer) {
        y += 16;
        ctx.save();
        if (opts.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 10; }
        ctx.fillStyle = fillFor(40);
        ctx.font = `italic 600 40px ${SERIF}`;
        ctx.fillText(footer, centerX, y);
        ctx.restore();
        y += 52;
    }
    return y;
};


// Die-cut sticker treatment: white silhouette outline + soft shadow.
// Dilates the alpha mask by stamping a white silhouette in a circle.
const makeOutlinedCutout = (cutoutCanvas, outlinePx) => {
    const pad = outlinePx + 30;
    const out = document.createElement('canvas');
    out.width = cutoutCanvas.width + pad * 2;
    out.height = cutoutCanvas.height + pad * 2;
    const ctx = out.getContext('2d');
    const sil = document.createElement('canvas');
    sil.width = cutoutCanvas.width;
    sil.height = cutoutCanvas.height;
    const sctx = sil.getContext('2d');
    sctx.drawImage(cutoutCanvas, 0, 0);
    sctx.globalCompositeOperation = 'source-in';
    sctx.fillStyle = '#ffffff';
    sctx.fillRect(0, 0, sil.width, sil.height);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 12;
    const steps = 24;
    for (let i = 0; i < steps; i += 1) {
        const a = (i / steps) * Math.PI * 2;
        ctx.drawImage(sil, pad + Math.cos(a) * outlinePx, pad + Math.sin(a) * outlinePx);
    }
    ctx.drawImage(sil, pad, pad);
    ctx.restore();
    ctx.drawImage(cutoutCanvas, pad, pad);
    return out;
};

const trimCanvas = (canvas) => {
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    const data = ctx.getImageData(0, 0, width, height).data;
    let minX = width; let minY = height; let maxX = 0; let maxY = 0;
    const step = 4;
    for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
            if (data[(y * width + x) * 4 + 3] > 12) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }
    if (maxX <= minX || maxY <= minY) return canvas;
    const out = document.createElement('canvas');
    out.width = maxX - minX + 1;
    out.height = maxY - minY + 1;
    out.getContext('2d').drawImage(canvas, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
    return out;
};

const drawCard = (canvas, state, forExport = false) => {
    const { design, layout, photos, photoZoom, photoOffset, stickers, selectedId, square } = state;
    const W = 1080;
    const H = square ? 1080 : 1350;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const seed = design.id.length * 7919 + (square ? 13 : 7);
    const main = photos[0] || null;

    if (state.cutoutMode && state.outlinedCutout) {
        drawScene(ctx, W, H, design, seed, state.presetImg);
        const subject = state.outlinedCutout;
        const targetH = H * 0.60 * photoZoom;
        const scale = targetH / subject.height;
        const dw = subject.width * scale;
        const dx = (W - dw) / 2 + photoOffset.x;
        const dy = H * 0.70 - targetH + photoOffset.y;
        ctx.drawImage(subject, dx, dy, dw, targetH);
        drawTextBlock(ctx, state, W, H - (square ? 300 : 360), {
            greetingSize: square ? 88 : 104, shadow: true, eyebrow: state.eyebrow
        });
        ctx.save();
        ctx.strokeStyle = design.accent; ctx.globalAlpha = 0.8; ctx.lineWidth = 4;
        roundRectPath(ctx, 26, 26, W - 52, H - 52, 24); ctx.stroke();
        ctx.restore();
        for (const sticker of stickers) drawSticker(ctx, sticker, W, H);
        if (!forExport && selectedId) {
            const sel = stickers.find((s) => s.id === selectedId);
            if (sel && sel.type !== 'garland' && sel.type !== 'snowframe') {
                ctx.save();
                ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
                ctx.beginPath(); ctx.arc(sel.x * W, sel.y * H, sel.scale * 175, 0, Math.PI * 2); ctx.stroke();
                ctx.restore();
            }
        }
        return;
    }

    if (layout === 'full') {
        if (main) {
            drawPhotoCover(ctx, main.img, { x: 0, y: 0, w: W, h: H }, photoZoom, photoOffset.x, photoOffset.y);
            const scrim = ctx.createLinearGradient(0, H * 0.42, 0, H);
            scrim.addColorStop(0, 'rgba(0,0,0,0)');
            scrim.addColorStop(0.55, 'rgba(0,0,0,0.38)');
            scrim.addColorStop(1, 'rgba(0,0,0,0.72)');
            ctx.fillStyle = scrim; ctx.fillRect(0, H * 0.42, W, H * 0.58);
            const topScrim = ctx.createLinearGradient(0, 0, 0, H * 0.16);
            topScrim.addColorStop(0, 'rgba(0,0,0,0.35)'); topScrim.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = topScrim; ctx.fillRect(0, 0, W, H * 0.16);
        } else {
            drawScene(ctx, W, H, design, seed, state.presetImg);
        }
        drawTextBlock(ctx, state, W, H - (square ? 330 : 400), {
            greetingSize: square ? 92 : 108, shadow: true, eyebrow: state.eyebrow
        });
    } else if (layout === 'band') {
        const photoH = Math.round(H * 0.68);
        if (main) {
            drawPhotoCover(ctx, main.img, { x: 0, y: 0, w: W, h: photoH }, photoZoom, photoOffset.x, photoOffset.y);
        } else {
            ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, photoH); ctx.clip();
            drawScene(ctx, W, photoH + 240, design, seed, state.presetImg);
            ctx.restore();
        }
        const band = ctx.createLinearGradient(0, photoH, 0, H);
        band.addColorStop(0, design.mid); band.addColorStop(1, design.bottom);
        ctx.fillStyle = band; ctx.fillRect(0, photoH, W, H - photoH);
        ctx.fillStyle = design.accent; ctx.fillRect(0, photoH, W, 6);
        drawTextBlock(ctx, state, W, photoH + 34, {
            greetingSize: square ? 80 : 92, messageSize: 34, eyebrow: state.eyebrow
        });
    } else { // collage
        const areaH = Math.round(H * 0.72);
        const gap = 14;
        const mainBox = { x: 0, y: 0, w: Math.round(W * 0.66) - gap / 2, h: areaH };
        const sideW = W - mainBox.w - gap;
        const sideH = (areaH - gap) / 2;
        const sideBoxes = [
            { x: mainBox.w + gap, y: 0, w: sideW, h: sideH },
            { x: mainBox.w + gap, y: sideH + gap, w: sideW, h: sideH }
        ];
        if (main) drawPhotoCover(ctx, main.img, mainBox, photoZoom, photoOffset.x, photoOffset.y);
        else {
            ctx.save(); ctx.beginPath(); ctx.rect(mainBox.x, mainBox.y, mainBox.w, mainBox.h); ctx.clip();
            drawScene(ctx, mainBox.w + 320, areaH + 200, design, seed, state.presetImg);
            ctx.restore();
        }
        sideBoxes.forEach((box, i) => {
            const p = photos[i + 1];
            if (p) drawPhotoCover(ctx, p.img, box, 1, 0, 0);
            else {
                ctx.save(); ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
                ctx.translate(box.x - i * 160, box.y - i * 120);
                drawScene(ctx, box.w + 320, box.h + 320, design, seed + 31 + i * 17, state.presetImg);
                ctx.restore();
            }
        });
        const band = ctx.createLinearGradient(0, areaH, 0, H);
        band.addColorStop(0, design.mid); band.addColorStop(1, design.bottom);
        ctx.fillStyle = band; ctx.fillRect(0, areaH, W, H - areaH);
        ctx.fillStyle = design.accent; ctx.fillRect(0, areaH, W, 6);
        drawTextBlock(ctx, state, W, areaH + 26, {
            greetingSize: square ? 74 : 86, messageSize: 32, eyebrow: state.eyebrow
        });
    }

    // Inner gold frame
    ctx.save();
    ctx.strokeStyle = design.accent; ctx.globalAlpha = 0.8; ctx.lineWidth = 4;
    roundRectPath(ctx, 26, 26, W - 52, H - 52, 24); ctx.stroke();
    ctx.restore();

    for (const sticker of stickers) drawSticker(ctx, sticker, W, H);

    if (!forExport && selectedId) {
        const sel = stickers.find((s) => s.id === selectedId);
        if (sel && sel.type !== 'garland' && sel.type !== 'snowframe') {
            ctx.save();
            ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
            const r = sel.scale * 175;
            ctx.beginPath(); ctx.arc(sel.x * W, sel.y * H, r, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
        }
    }
};

// ---- Component -------------------------------------------------------------

export default function ChristmasCard({ ui }) {
    const canvasRef = useRef(null);
    const fileRef = useRef(null);
    const dragRef = useRef(null);
    const idRef = useRef(1);
    const [designIdx, setDesignIdx] = useState(0);
    const [layout, setLayout] = useState('full');
    const [photos, setPhotos] = useState([]);
    const [photoZoom, setPhotoZoom] = useState(1);
    const [photoOffset, setPhotoOffset] = useState({ x: 0, y: 0 });
    const [stickers, setStickers] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [greeting, setGreeting] = useState(ui.greetingDefault);
    const [message, setMessage] = useState(ui.messageDefault);
    const [sender, setSender] = useState('');
    const [year, setYear] = useState('');
    const [textColor, setTextColor] = useState('#ffffff');
    const [greetingScale, setGreetingScale] = useState(1);
    const [square, setSquare] = useState(false);
    const [error, setError] = useState('');
    const [cutoutMode, setCutoutMode] = useState(false);
    const [cutoutStatus, setCutoutStatus] = useState('idle');
    const [outlinedCutout, setOutlinedCutout] = useState(null);
    const [outlineWidth, setOutlineWidth] = useState(14);
    const cutoutCanvasRef = useRef(null);
    const modelRef = useRef(null);
    const presetCacheRef = useRef({});
    const [presetImg, setPresetImg] = useState(null);

    const design = DESIGNS[designIdx];
    const selected = stickers.find((s) => s.id === selectedId) || null;
    const eyebrow = ui.eyebrow || '';

    const state = {
        design, layout, photos, photoZoom, photoOffset, stickers, selectedId,
        greeting, message, sender, senderPrefix: ui.senderPrefix, year,
        textColor, greetingScale, square, eyebrow, cutoutMode, outlinedCutout, presetImg
    };

    useEffect(() => {
        if (canvasRef.current) drawCard(canvasRef.current, state);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [designIdx, layout, photos, photoZoom, photoOffset, stickers, selectedId,
        greeting, message, sender, year, textColor, greetingScale, square, cutoutMode, outlinedCutout, presetImg]);

    useEffect(() => {
        if (cutoutCanvasRef.current) {
            setOutlinedCutout(makeOutlinedCutout(cutoutCanvasRef.current, outlineWidth));
        }
    }, [outlineWidth]);

    // Lazy-load the selected photo preset background (same-origin asset).
    useEffect(() => {
        if (!design.image) { setPresetImg(null); return; }
        const cached = presetCacheRef.current[design.id];
        if (cached) { setPresetImg(cached); return; }
        let cancelled = false;
        const img = new Image();
        img.onload = () => {
            presetCacheRef.current[design.id] = img;
            if (!cancelled) setPresetImg(img);
        };
        img.onerror = () => { if (!cancelled) setPresetImg(null); };
        img.src = design.image;
        return () => { cancelled = true; };
    }, [designIdx]); // eslint-disable-line react-hooks/exhaustive-deps

    const loadExample = (example) => {
        setGreeting(example.greeting);
        setMessage(example.message);
        setSender(example.sender || '');
        setYear(example.year || '');
        setTextColor('#ffffff');
        setCutoutMode(false);
        setStickers([]);
        setSelectedId(null);
        if (example.designId) {
            const idx = DESIGNS.findIndex((d) => d.id === example.designId);
            if (idx >= 0) setDesignIdx(idx);
        }
        if (example.kind === 'photo' && example.img) {
            const img = new Image();
            img.onload = () => {
                setPhotos([{ img, name: example.img.split('/').pop() }]);
                setPhotoOffset({ x: 0, y: 0 });
                setPhotoZoom(1);
                setLayout('full');
            };
            img.src = example.img;
        } else {
            setPhotos([]);
            setLayout('full');
        }
        canvasRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    const runCutout = async () => {
        const main = photos[0];
        if (!main) return;
        if (!navigator?.gpu) {
            setCutoutStatus('unsupported');
            return;
        }
        try {
            setCutoutStatus(modelRef.current ? 'processing' : 'loading');
            const { env, AutoModel, AutoProcessor, RawImage } = await import('@huggingface/transformers');
            if (!modelRef.current) {
                if (env.backends?.onnx?.wasm) env.backends.onnx.wasm.proxy = false;
                const model = await AutoModel.from_pretrained('Xenova/modnet', { device: 'webgpu', quantized: false });
                const processor = await AutoProcessor.from_pretrained('Xenova/modnet');
                modelRef.current = { model, processor, RawImage };
            }
            setCutoutStatus('processing');
            const { model, processor } = modelRef.current;
            const src = document.createElement('canvas');
            const cap = 1024;
            const ratio = Math.min(1, cap / Math.max(main.img.naturalWidth, main.img.naturalHeight));
            src.width = Math.round(main.img.naturalWidth * ratio);
            src.height = Math.round(main.img.naturalHeight * ratio);
            src.getContext('2d').drawImage(main.img, 0, 0, src.width, src.height);
            const img = await RawImage.fromURL(src.toDataURL('image/png'));
            const { pixel_values } = await processor(img);
            const { output } = await model({ input: pixel_values });
            const maskData = (await RawImage.fromTensor(output[0].mul(255).to('uint8')).resize(img.width, img.height)).data;
            const cut = document.createElement('canvas');
            cut.width = img.width; cut.height = img.height;
            const cctx = cut.getContext('2d');
            cctx.drawImage(src, 0, 0);
            const pixelData = cctx.getImageData(0, 0, img.width, img.height);
            for (let i = 0; i < maskData.length; i += 1) pixelData.data[4 * i + 3] = maskData[i];
            cctx.putImageData(pixelData, 0, 0);
            cutoutCanvasRef.current = trimCanvas(cut);
            setOutlinedCutout(makeOutlinedCutout(cutoutCanvasRef.current, outlineWidth));
            setCutoutMode(true);
            setPhotoOffset({ x: 0, y: 0 });
            setCutoutStatus('done');
        } catch (err) {
            console.error('Cutout failed:', err);
            setCutoutStatus('error');
            setCutoutMode(false);
        }
    };

    const loadPhotos = (files) => {
        const list = Array.from(files || []).slice(0, 4);
        if (!list.length) return;
        if (list.some((f) => !f.type.startsWith('image/'))) {
            setError(ui.errorNotImage);
            return;
        }
        setError('');
        list.forEach((file) => {
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => {
                setPhotos((prev) => [...prev, { img, name: file.name }].slice(0, 4));
                setPhotoOffset({ x: 0, y: 0 });
            };
            img.onerror = () => { URL.revokeObjectURL(url); setError(ui.errorNotImage); };
            img.src = url;
        });
        if (list.length > 1) setLayout('collage');
    };

    useFilePaste(loadPhotos);

    const addSticker = (type) => {
        const id = idRef.current;
        idRef.current += 1;
        const sticker = type === 'garland' || type === 'snowframe'
            ? { id, type, x: 0.5, y: 0.08, scale: 1, rot: 0 }
            : { id, type, x: 0.5 + (stickers.length % 3 - 1) * 0.14, y: 0.34, scale: type === 'tree' ? 1.15 : 0.85, rot: type === 'hat' ? -10 : 0 };
        setStickers((prev) => [...prev, sticker]);
        setSelectedId(id);
    };

    const updateSelected = (patch) => {
        setStickers((prev) => prev.map((s) => (s.id === selectedId ? { ...s, ...patch } : s)));
    };

    const canvasPoint = (e) => {
        const rect = canvasRef.current.getBoundingClientRect();
        const H = square ? 1080 : 1350;
        return {
            x: ((e.clientX - rect.left) / rect.width) * 1080,
            y: ((e.clientY - rect.top) / rect.height) * H,
            H
        };
    };

    const onPointerDown = (e) => {
        const p = canvasPoint(e);
        for (let i = stickers.length - 1; i >= 0; i -= 1) {
            const s = stickers[i];
            if (s.type === 'garland' || s.type === 'snowframe') continue;
            const dx = p.x - s.x * 1080;
            const dy = p.y - s.y * p.H;
            if (Math.hypot(dx, dy) < s.scale * 175) {
                setSelectedId(s.id);
                dragRef.current = { kind: 'sticker', id: s.id, dx, dy };
                canvasRef.current.setPointerCapture(e.pointerId);
                return;
            }
        }
        setSelectedId(null);
        if (photos.length) {
            dragRef.current = { kind: 'photo', startX: p.x, startY: p.y, ox: photoOffset.x, oy: photoOffset.y };
            canvasRef.current.setPointerCapture(e.pointerId);
        }
    };

    const onPointerMove = (e) => {
        const drag = dragRef.current;
        if (!drag) return;
        const p = canvasPoint(e);
        if (drag.kind === 'sticker') {
            setStickers((prev) => prev.map((s) => (s.id === drag.id
                ? { ...s, x: Math.max(0, Math.min(1, (p.x - drag.dx) / 1080)), y: Math.max(0, Math.min(1, (p.y - drag.dy) / p.H)) }
                : s)));
        } else if (drag.kind === 'photo') {
            setPhotoOffset({ x: drag.ox + (p.x - drag.startX), y: drag.oy + (p.y - drag.startY) });
        }
    };

    const download = () => {
        const off = document.createElement('canvas');
        drawCard(off, state, true);
        off.toBlob((blob) => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = square ? 'christmas-card-1080x1080.png' : 'christmas-card-1080x1350.png';
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
            if (blob.size) notifyToolSuccess();
        }, 'image/png');
    };

    const inputClass = 'w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none';
    const labelClass = 'mb-1 block text-sm font-semibold text-slate-700';
    const chip = (active) => `rounded-md border px-3 py-1.5 text-sm ${active ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-blue-400'}`;

    const examples = ui.examples || [];
    return (
        <>
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
            <div className="flex items-start justify-center">
                <canvas
                    ref={canvasRef}
                    className="w-full max-w-[420px] cursor-grab rounded-lg shadow-lg active:cursor-grabbing"
                    style={{ touchAction: 'none' }}
                    aria-label={ui.greetingDefault}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={() => { dragRef.current = null; }}
                    onPointerCancel={() => { dragRef.current = null; }}
                />
            </div>
            <div className="space-y-4 text-left">
                <div>
                    <span className={labelClass}>{ui.layoutLabel || 'Layout'}</span>
                    <div className="flex flex-wrap gap-2">
                        {LAYOUTS.map((l, i) => (
                            <button key={l} type="button" onClick={() => setLayout(l)} className={chip(layout === l)}>
                                {(ui.layouts && ui.layouts[i]) || l}
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <span className={labelClass}>{ui.designLabel}</span>
                    <div className="flex flex-wrap gap-2">
                        {DESIGNS.map((d, i) => (
                            <button key={d.id} type="button" onClick={() => setDesignIdx(i)} className={chip(i === designIdx)}>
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
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileRef.current?.click(); } }}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => { e.preventDefault(); loadPhotos(e.dataTransfer.files); }}
                        className="cursor-pointer rounded-md border border-dashed border-slate-300 bg-white/70 px-3 py-4 text-center hover:border-blue-400"
                    >
                        <UploadAction kind="image" />
                        <div className="mt-2 text-sm font-medium text-slate-700">
                            {photos.length ? photos.map((p) => p.name).join(', ') : ui.addPhoto}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">{ui.addPhotoDesc}</div>
                    </div>
                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => loadPhotos(e.target.files)}
                    />
                    {photos.length > 0 && (
                        <div className="mt-2 flex flex-wrap items-center gap-4">
                            <label className="flex items-center gap-2 text-sm text-slate-700">
                                {ui.photoZoomLabel || 'Photo zoom'}
                                <input
                                    type="range" min="1" max="2.4" step="0.05" value={photoZoom}
                                    onChange={(e) => setPhotoZoom(Number(e.target.value))}
                                />
                            </label>
                            <button
                                type="button"
                                onClick={() => { setPhotos([]); setPhotoOffset({ x: 0, y: 0 }); setPhotoZoom(1); setCutoutMode(false); setOutlinedCutout(null); cutoutCanvasRef.current = null; setCutoutStatus('idle'); }}
                                className="text-sm text-red-600 hover:underline"
                            >
                                {ui.removePhoto}
                            </button>
                        </div>
                    )}
                    <p className="mt-1 text-xs text-slate-500">{ui.dragHint || 'Drag the photo or a sticker on the card to position it.'}</p>
                    {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                    {photos.length > 0 && (
                        <div className="mt-3 rounded-md border border-slate-200 bg-white/70 p-3">
                            <div className="flex flex-wrap items-center gap-3">
                                <button
                                    type="button"
                                    disabled={cutoutStatus === 'loading' || cutoutStatus === 'processing'}
                                    onClick={() => (cutoutMode ? setCutoutMode(false) : (outlinedCutout ? setCutoutMode(true) : runCutout()))}
                                    className="rounded-md border border-emerald-600 bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-700 disabled:opacity-60"
                                >
                                    {cutoutMode ? (ui.cutoutOff || 'Use full photo') : (ui.cutoutButton || 'Cut out subject into the scene')}
                                </button>
                                {cutoutMode && (
                                    <label className="flex items-center gap-2 text-sm text-slate-700">
                                        {ui.outlineLabel || 'White outline'}
                                        <input
                                            type="range" min="0" max="30" step="1" value={outlineWidth}
                                            onChange={(e) => setOutlineWidth(Number(e.target.value))}
                                        />
                                    </label>
                                )}
                            </div>
                            <p className="mt-2 text-xs text-slate-500">
                                {cutoutStatus === 'loading' && (ui.cutoutLoading || 'Loading the cutout model locally (first time downloads the model)…')}
                                {cutoutStatus === 'processing' && (ui.cutoutProcessing || 'Cutting out the subject locally…')}
                                {cutoutStatus === 'unsupported' && (ui.cutoutUnsupported || 'Cutout needs WebGPU (latest Chrome/Edge). Your photo layout still works.')}
                                {cutoutStatus === 'error' && (ui.cutoutError || 'Cutout failed on this device. Your photo layout still works.')}
                                {(cutoutStatus === 'idle' || cutoutStatus === 'done') && (ui.cutoutHint || 'Removes the photo background in your browser and places the subject, with a white sticker outline, into the winter scene.')}
                            </p>
                        </div>
                    )}
                </div>
                <div>
                    <span className={labelClass}>{ui.stickersLabel || 'Stickers & decorations'}</span>
                    <div className="flex flex-wrap gap-2">
                        {STICKER_TYPES.map((type, i) => (
                            <button key={type} type="button" onClick={() => addSticker(type)} className={chip(false)}>
                                {(ui.stickers && ui.stickers[i]) || type}
                            </button>
                        ))}
                    </div>
                    {selected && (
                        <div className="mt-3 space-y-2 rounded-md border border-slate-200 bg-white/70 p-3">
                            <label className="flex items-center justify-between gap-3 text-sm text-slate-700">
                                {ui.stickerSizeLabel || 'Sticker size'}
                                <input
                                    type="range" min="0.35" max="2.2" step="0.05" value={selected.scale}
                                    onChange={(e) => updateSelected({ scale: Number(e.target.value) })}
                                />
                            </label>
                            <label className="flex items-center justify-between gap-3 text-sm text-slate-700">
                                {ui.stickerRotateLabel || 'Rotate'}
                                <input
                                    type="range" min="-60" max="60" step="1" value={selected.rot}
                                    onChange={(e) => updateSelected({ rot: Number(e.target.value) })}
                                />
                            </label>
                            <button
                                type="button"
                                onClick={() => {
                                    setStickers((prev) => prev.filter((s) => s.id !== selected.id));
                                    setSelectedId(null);
                                }}
                                className="text-sm text-red-600 hover:underline"
                            >
                                {ui.deleteSticker || 'Delete sticker'}
                            </button>
                        </div>
                    )}
                </div>
                <div>
                    <label className={labelClass} htmlFor="card-greeting">{ui.greetingLabel}</label>
                    <input id="card-greeting" className={inputClass} value={greeting} maxLength={60} onChange={(e) => setGreeting(e.target.value)} />
                </div>
                <div>
                    <label className={labelClass} htmlFor="card-message">{ui.messageLabel}</label>
                    <textarea id="card-message" className={inputClass} rows={3} value={message} maxLength={220} onChange={(e) => setMessage(e.target.value)} />
                </div>
                <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                        <label className={labelClass} htmlFor="card-sender">{ui.senderLabel}</label>
                        <input id="card-sender" className={inputClass} value={sender} maxLength={40} placeholder={ui.senderPlaceholder} onChange={(e) => setSender(e.target.value)} />
                    </div>
                    <div>
                        <label className={labelClass} htmlFor="card-year">{ui.yearLabel || 'Year'}</label>
                        <input id="card-year" className={inputClass} value={year} maxLength={12} placeholder={ui.yearPlaceholder || '2026'} onChange={(e) => setYear(e.target.value)} />
                    </div>
                </div>
                <div className="flex flex-wrap items-end gap-6">
                    <div>
                        <span className={labelClass}>{ui.textColorLabel}</span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                aria-label="Gold"
                                onClick={() => setTextColor('gold')}
                                className={`h-7 w-7 rounded-full border ${textColor === 'gold' ? 'ring-2 ring-blue-600 ring-offset-1' : 'border-slate-300'}`}
                                style={{ background: 'linear-gradient(135deg,#fef3c7,#f59e0b 55%,#b45309)' }}
                            />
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
                                value={textColor === 'gold' ? '#fbbf24' : textColor}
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
                            type="range" min="0.7" max="1.3" step="0.05" value={greetingScale}
                            onChange={(e) => setGreetingScale(Number(e.target.value))}
                        />
                    </div>
                </div>
                <div>
                    <span className={labelClass}>{ui.sizeLabel}</span>
                    <div className="flex gap-2">
                        <button type="button" onClick={() => setSquare(false)} className={chip(!square)}>{ui.sizePortrait}</button>
                        <button type="button" onClick={() => setSquare(true)} className={chip(square)}>{ui.sizeSquare}</button>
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
        {examples.length > 0 && (
            <section className="mx-auto mt-10 max-w-5xl text-left">
                <h2 className="mb-1 text-lg font-bold text-slate-800">{ui.examplesTitle}</h2>
                <p className="mb-4 text-sm text-slate-500">{ui.examplesHint}</p>
                <div className="grid gap-5 sm:grid-cols-2">
                    {examples.map((example) => (
                        <button
                            key={example.img + example.greeting}
                            type="button"
                            onClick={() => loadExample(example)}
                            className="group relative block overflow-hidden rounded-xl text-left shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            style={{ aspectRatio: '4 / 5' }}
                            aria-label={example.greeting}
                        >
                            <img
                                src={example.img}
                                alt={example.alt || example.greeting}
                                loading="lazy"
                                className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                            />
                            <span className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.28) 42%, rgba(0,0,0,0) 68%)' }} />
                            <span className="absolute inset-x-0 bottom-0 block px-6 pb-6 text-center text-white">
                                <span className="block text-[11px] font-semibold uppercase tracking-[0.3em] text-amber-200">{eyebrow}</span>
                                <span className="mt-1 block text-4xl font-bold leading-tight" style={{ fontFamily: SCRIPT, textShadow: '0 2px 14px rgba(0,0,0,0.55)' }}>{example.greeting}</span>
                                <span className="mx-auto mt-2 block max-w-[90%] text-sm leading-snug" style={{ fontFamily: SERIF, textShadow: '0 1px 8px rgba(0,0,0,0.6)' }}>{example.message}</span>
                                {(example.sender || example.year) && (
                                    <span className="mt-2 block text-sm italic" style={{ fontFamily: SERIF }}>
                                        {[example.sender ? `${ui.senderPrefix}${example.sender}` : '', example.year].filter(Boolean).join('  ·  ')}
                                    </span>
                                )}
                            </span>
                            <span className="absolute right-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white">{ui.exampleBadge}</span>
                        </button>
                    ))}
                </div>
                <p className="mt-3 text-xs text-slate-400">{ui.examplesCredit}</p>
            </section>
        )}
        </>
    );
}
