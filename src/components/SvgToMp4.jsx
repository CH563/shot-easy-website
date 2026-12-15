import { UploadAction } from './UploadAction';
import { notifyToolSuccess } from '@lib/toolSuccess';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { sanitizeSvg, isSvgText, frameSvg, svgDimensions, SAMPLE_SVG } from '@lib/svgAnimation';
import { loadFFmpegWithProgress } from '@lib/ffmpegLoader';

const MAX_FRAMES = 300;

export default function SvgToMp4({ ui }) {
    const [svgText, setSvgText] = useState('');
    const [duration, setDuration] = useState(3);
    const [fps, setFps] = useState(24);
    const [width, setWidth] = useState(720);
    const [format, setFormat] = useState('mp4');
    const [background, setBackground] = useState('transparent');
    const [bgColor, setBgColor] = useState('#ffffff');
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState('');
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);
    const fileRef = useRef(null);

    const clean = useMemo(() => (isSvgText(svgText) ? sanitizeSvg(svgText) : ''), [svgText]);
    const dims = useMemo(() => svgDimensions(clean), [clean]);
    const outWidth = Math.max(16, Math.min(1920, Math.round(width) || 720));
    const outHeight = Math.max(16, Math.round(outWidth * (dims.height / dims.width || 0.75)));
    const frames = Math.min(MAX_FRAMES, Math.max(1, Math.round(duration * fps)));

    const previewUrl = useMemo(() => {
        if (!clean) return '';
        return URL.createObjectURL(new Blob([clean], { type: 'image/svg+xml' }));
    }, [clean]);
    useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);
    useEffect(() => () => { if (result?.url) URL.revokeObjectURL(result.url); }, [result]);

    const onFile = async (file) => {
        if (!file) return;
        const text = await file.text();
        if (!isSvgText(text)) { setError(ui.errorNotSvg); return; }
        setError(''); setResult(null); setSvgText(text);
    };

    const renderFrame = (t) => new Promise((resolve, reject) => {
        const url = URL.createObjectURL(new Blob([frameSvg(clean, t, outWidth, outHeight)], { type: 'image/svg+xml' }));
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = outWidth; canvas.height = outHeight;
            const ctx = canvas.getContext('2d');
            if (background === 'color' || format === 'mp4') {
                ctx.fillStyle = background === 'color' ? bgColor : '#ffffff';
                ctx.fillRect(0, 0, outWidth, outHeight);
            }
            ctx.drawImage(img, 0, 0, outWidth, outHeight);
            URL.revokeObjectURL(url);
            canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('frame render failed'))), 'image/png');
        };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('frame render failed')); };
        img.src = url;
    });

    const convert = async () => {
        if (!clean || busy) return;
        setBusy(true); setError(''); setResult(null);
        try {
            setProgress(ui.loadingEncoder);
            const { ffmpeg } = await loadFFmpegWithProgress({
                onProgress: (p) => setProgress(`${ui.loadingEncoder} ${p}%`)
            });
            for (let i = 0; i < frames; i += 1) {
                setProgress(`${ui.rendering} ${i + 1}/${frames}`);
                const blob = await renderFrame(i / fps);
                await ffmpeg.writeFile(`frame${String(i).padStart(4, '0')}.png`, new Uint8Array(await blob.arrayBuffer()));
            }
            setProgress(ui.encoding);
            const evenW = outWidth % 2 ? outWidth - 1 : outWidth;
            const evenH = outHeight % 2 ? outHeight - 1 : outHeight;
            let args; let ext = format; let mime;
            if (format === 'mp4') {
                args = ['-framerate', String(fps), '-i', 'frame%04d.png', '-vf', `scale=${evenW}:${evenH}`,
                    '-threads', '1', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '20', '-pix_fmt', 'yuv420p', 'out.mp4'];
                mime = 'video/mp4';
            } else if (format === 'webm') {
                args = ['-framerate', String(fps), '-i', 'frame%04d.png',
                    '-threads', '1', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '30', '-pix_fmt', 'yuva420p', 'out.webm'];
                mime = 'video/webm';
            } else {
                args = ['-framerate', String(fps), '-i', 'frame%04d.png',
                    '-vf', 'split[s0][s1];[s0]palettegen=reserve_transparent=1[p];[s1][p]paletteuse=alpha_threshold=128',
                    '-loop', '0', 'out.gif'];
                mime = 'image/gif';
            }
            const code = await ffmpeg.exec(args);
            if (code !== 0) throw new Error(ui.errorEncode);
            const data = await ffmpeg.readFile(`out.${ext}`);
            const blob = new Blob([data.buffer], { type: mime });
            setResult({ url: URL.createObjectURL(blob), name: `svg-animation.${ext}`, size: blob.size });
            setProgress('');
            if (blob.size) notifyToolSuccess();
        } catch (e) {
            setError(e instanceof Error ? e.message : ui.errorEncode);
            setProgress('');
        } finally {
            setBusy(false);
        }
    };

    const label = 'block text-xs font-semibold text-slate-600 mb-1';
    const input = 'w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm bg-white';
    return (
        <div className="mx-auto max-w-3xl rounded-xl bg-white/80 p-4 shadow-sm">
            <div
                className="rounded-lg border-2 border-dashed border-slate-300 p-4 text-center cursor-pointer hover:border-blue-400"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files?.[0]); }}
            >
                <button type="button" className="mb-2"><UploadAction /></button>
                <div className="font-semibold text-slate-700">{ui.dropTitle}</div>
                <div className="text-xs text-slate-500">{ui.dropDesc}</div>
                <input ref={fileRef} type="file" accept=".svg,image/svg+xml" className="hidden"
                    onChange={(e) => onFile(e.target.files?.[0])} />
            </div>
            <textarea
                className={`${input} mt-3 h-28 font-mono text-xs`}
                placeholder={ui.pastePlaceholder}
                value={svgText}
                onChange={(e) => { setSvgText(e.target.value); setResult(null); }}
            />
            <button type="button" className="mt-2 text-xs text-blue-600 underline"
                onClick={() => { setSvgText(SAMPLE_SVG); setResult(null); setError(''); }}>
                {ui.sample}
            </button>
            {previewUrl && (
                <div className="mt-3 flex justify-center rounded-lg p-3"
                    style={{ background: 'repeating-conic-gradient(#e2e8f0 0% 25%, #f8fafc 0% 50%) 0 0/20px 20px' }}>
                    <img src={previewUrl} alt={ui.previewAlt} style={{ maxWidth: '100%', maxHeight: 360 }} />
                </div>
            )}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div><label className={label}>{ui.format}</label>
                    <select className={input} value={format} onChange={(e) => setFormat(e.target.value)}>
                        <option value="mp4">MP4</option><option value="gif">GIF</option><option value="webm">WebM</option>
                    </select></div>
                <div><label className={label}>{ui.duration}</label>
                    <input className={input} type="number" min="0.5" max="10" step="0.5" value={duration}
                        onChange={(e) => setDuration(Math.min(10, Math.max(0.5, Number(e.target.value) || 3)))} /></div>
                <div><label className={label}>{ui.fps}</label>
                    <select className={input} value={fps} onChange={(e) => setFps(Number(e.target.value))}>
                        {[12, 15, 24, 30].map((v) => <option key={v} value={v}>{v} fps</option>)}
                    </select></div>
                <div><label className={label}>{ui.width}</label>
                    <input className={input} type="number" min="16" max="1920" step="10" value={width}
                        onChange={(e) => setWidth(Number(e.target.value) || 720)} /></div>
                <div><label className={label}>{ui.background}</label>
                    <select className={input} value={background} onChange={(e) => setBackground(e.target.value)}>
                        <option value="transparent">{ui.bgTransparent}</option>
                        <option value="color">{ui.bgColor}</option>
                    </select></div>
                {background === 'color' && (
                    <div><label className={label}>{ui.bgColor}</label>
                        <input className={`${input} h-[38px] p-1`} type="color" value={bgColor}
                            onChange={(e) => setBgColor(e.target.value)} /></div>
                )}
            </div>
            <p className="mt-2 text-xs text-slate-500">
                {ui.outputHint.replace('{w}', outWidth).replace('{h}', outHeight).replace('{n}', frames)}
                {format === 'mp4' && background === 'transparent' ? ` ${ui.mp4BgNote}` : ''}
            </p>
            <button type="button" disabled={!clean || busy} onClick={convert}
                className="mt-3 w-full rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white disabled:opacity-40">
                {busy ? (progress || ui.encoding) : ui.convert}
            </button>
            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
            {result && (
                <div className="mt-4 text-center">
                    {result.name.endsWith('.gif')
                        ? <img src={result.url} alt={ui.resultAlt} className="mx-auto max-w-full rounded-lg" />
                        : <video src={result.url} controls loop autoPlay muted className="mx-auto max-w-full rounded-lg" />}
                    <a href={result.url} download={result.name}
                        className="mt-3 inline-block rounded-lg bg-emerald-600 px-5 py-2.5 font-semibold text-white">
                        {ui.download} ({(result.size / 1024).toFixed(0)} KB)
                    </a>
                </div>
            )}
        </div>
    );
}
