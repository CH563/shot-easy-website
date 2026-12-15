import { UploadAction } from './UploadAction';
import { notifyToolSuccess } from '@lib/toolSuccess';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './Icons';
import { loadFFmpegWithProgress } from '@lib/ffmpegLoader';
import { buildExportArgs, canvasSize, clampTrim, clipRange, locateTimelineTime, parseAudioStreams, splitClip, textLayerWindows, timelineDuration, timelineSegments } from '@lib/videoEditor';

function formatBytes(bytes) {
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    return `${(bytes / Math.pow(1024, index)).toFixed(index ? 1 : 0)} ${units[index]}`;
}

function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00.0';
    const minutes = Math.floor(seconds / 60);
    const rest = (seconds % 60).toFixed(1).padStart(4, '0');
    return `${minutes}:${rest}`;
}

function extensionOf(file) {
    const match = String(file?.name || '').match(/\.([a-z0-9]+)$/i);
    return match ? match[1].toLowerCase() : 'mp4';
}

function probeClip(file) {
    return new Promise((resolve) => {
        const url = URL.createObjectURL(file);
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.muted = true;
        video.onloadedmetadata = () => {
            resolve({
                url,
                duration: Number.isFinite(video.duration) ? video.duration : 0,
                width: video.videoWidth || 0,
                height: video.videoHeight || 0,
            });
        };
        video.onerror = () => resolve({ url, duration: 0, width: 0, height: 0 });
        video.src = url;
    });
}

// Render text to a transparent full-frame PNG so ffmpeg only needs an
// overlay filter (no drawtext/font inside the wasm core, Cyrillic-safe).
function renderTextPng(timeline, rawText, position, size) {
    const { width, height } = canvasSize(timeline);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const text = String(rawText || '').trim();
    const scale = { s: 0.045, m: 0.065, l: 0.09 }[size] || 0.065;
    const fontSize = Math.max(20, Math.round(height * scale));
    ctx.font = `700 ${fontSize}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Shrink to fit one line when the title is long.
    const maxWidth = width * 0.92;
    const measured = ctx.measureText(text).width;
    if (measured > maxWidth) {
        const shrunk = Math.max(14, Math.floor(fontSize * (maxWidth / measured)));
        ctx.font = `700 ${shrunk}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    }
    const y = position === 'top'
        ? height * 0.1
        : position === 'center'
            ? height * 0.5
            : height * 0.9;
    ctx.lineWidth = Math.max(3, fontSize / 10);
    ctx.strokeStyle = 'rgba(0,0,0,0.65)';
    ctx.fillStyle = '#ffffff';
    ctx.strokeText(text, width / 2, y);
    ctx.fillText(text, width / 2, y);
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

let clipSeq = 0;

export default function VideoEditor({ copy }) {
    const t = copy;
    // The whole edit is one JSON timeline document.
    const [timeline, setTimeline] = useState({
        clips: [],
        title: { text: '', position: 'bottom', size: 'm' },
        textLayers: [],
        music: null,
        keepOriginalAudio: true,
        aspect: '16:9',
    });
    const [status, setStatus] = useState('idle'); // idle | loading | ready | processing | error
    const [progress, setProgress] = useState(0);
    const [output, setOutput] = useState(null);
    const [logs, setLogs] = useState([]);
    const [dragIndex, setDragIndex] = useState(-1);
    const [playhead, setPlayhead] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [previewId, setPreviewId] = useState(null);
    const previewVideoRef = useRef(null);
    const trackRef = useRef(null);
    const pendingSeekRef = useRef(null);
    const dragRef = useRef(null);
    const fileInputRef = useRef(null);
    const musicInputRef = useRef(null);
    const ffmpegRef = useRef(null);
    const fetchFileRef = useRef(null);
    const logBufferRef = useRef([]);
    const outputUrlRef = useRef(null);

    const total = useMemo(() => timelineDuration(timeline), [timeline]);
    const busy = status === 'loading' || status === 'processing';
    const segments = useMemo(() => timelineSegments(timeline), [timeline]);
    const located = useMemo(() => locateTimelineTime(timeline, playhead), [timeline, playhead]);
    const previewClip = timeline.clips.find((clip) => clip.id === previewId) || located?.clip || null;
    const layerWindows = useMemo(() => textLayerWindows(timeline), [timeline]);

    // Seek the preview to an output-timeline second.
    const seekOutput = (seconds) => {
        const hit = locateTimelineTime(timeline, seconds);
        if (!hit) return;
        setPlayhead(Math.min(Math.max(0, seconds), hit.total));
        pendingSeekRef.current = { id: hit.clip.id, time: hit.sourceTime };
        if (hit.clip.id === previewClip?.id && previewVideoRef.current) {
            previewVideoRef.current.currentTime = hit.sourceTime;
            pendingSeekRef.current = null;
        } else {
            setPreviewId(hit.clip.id);
        }
    };

    useEffect(() => {
        const video = previewVideoRef.current;
        if (!video) return;
        if (playing) video.play().catch(() => setPlaying(false));
        else video.pause();
    }, [playing, previewId]);

    useEffect(() => {
        if (playhead > total) setPlayhead(total);
    }, [total, playhead]);

    const togglePlay = () => {
        if (!timeline.clips.length) return;
        if (playing) { setPlaying(false); return; }
        if (playhead >= total - 0.05) seekOutput(0);
        setPlaying(true);
    };

    const onPreviewTimeUpdate = () => {
        const video = previewVideoRef.current;
        if (!video || !playing || dragRef.current) return;
        const segment = segments.find((item) => item.clip.id === previewClip?.id);
        if (!segment) return;
        if (video.currentTime >= segment.range.end - 0.04) {
            const next = segments[segment.index + 1];
            if (next) seekOutput(next.start + 0.001);
            else { setPlaying(false); setPlayhead(total); }
        } else {
            setPlayhead(segment.start + Math.max(0, video.currentTime - segment.range.start));
        }
    };

    const splitAtPlayhead = () => {
        if (!located) return;
        const parts = splitClip(located.clip, located.sourceTime);
        if (!parts) return;
        setTimeline((value) => {
            const index = value.clips.findIndex((clip) => clip.id === located.clip.id);
            if (index < 0) return value;
            const clips = [...value.clips];
            clips.splice(index, 1,
                { ...parts[0], id: `clip-${++clipSeq}` },
                { ...parts[1], id: `clip-${++clipSeq}` });
            return { ...value, clips };
        });
        setOutput(null);
    };
    const canSplitAtPlayhead = Boolean(located && splitClip(located.clip, located.sourceTime));

    const trackSecondsAt = (clientX) => {
        const rect = trackRef.current?.getBoundingClientRect();
        if (!rect || !rect.width || !total) return 0;
        return Math.min(Math.max(0, (clientX - rect.left) / rect.width), 1) * total;
    };

    const onTrackPointerDown = (event) => {
        if (event.target.closest('[data-edge]')) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = { kind: 'scrub' };
        setPlaying(false);
        seekOutput(trackSecondsAt(event.clientX));
    };

    const onEdgePointerDown = (event, segment, edge) => {
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        const rect = trackRef.current?.getBoundingClientRect();
        dragRef.current = {
            kind: 'edge', edge, clipId: segment.clip.id,
            startX: event.clientX,
            pxPerSec: rect && total ? rect.width / total : 1,
            initial: edge === 'start' ? segment.range.start : segment.range.end,
            segmentStart: segment.start,
        };
        setPlaying(false);
    };

    const onTimelinePointerMove = (event) => {
        const drag = dragRef.current;
        if (!drag) return;
        if (drag.kind === 'scrub') {
            seekOutput(trackSecondsAt(event.clientX));
            return;
        }
        const clip = timeline.clips.find((item) => item.id === drag.clipId);
        if (!clip) return;
        const value = clampTrim(clip, drag.edge, drag.initial + (event.clientX - drag.startX) / drag.pxPerSec);
        updateClip(clip.id, drag.edge === 'start' ? { trimStart: value } : { trimEnd: value });
        // Show the edge frame in the preview while dragging.
        const range = clipRange({ ...clip, ...(drag.edge === 'start' ? { trimStart: value } : { trimEnd: value }) });
        pendingSeekRef.current = { id: clip.id, time: drag.edge === 'start' ? range.start : Math.max(range.start, range.end - 0.01) };
        setPreviewId(clip.id);
        if (previewVideoRef.current && previewClip?.id === clip.id) {
            previewVideoRef.current.currentTime = pendingSeekRef.current.time;
        }
        setPlayhead(drag.edge === 'start' ? drag.segmentStart : drag.segmentStart + range.length);
    };

    const onTimelinePointerUp = () => { dragRef.current = null; };

    const rulerStep = [0.5, 1, 2, 5, 10, 15, 30, 60, 120].find((step) => total / step <= 20) || 300;
    const rulerTicks = [];
    for (let at = 0; at <= total + 0.001; at += rulerStep) rulerTicks.push(at);

    const addLog = (message) => {
        logBufferRef.current.push(message);
        setLogs((value) => [...value.slice(-120), message]);
    };

    const addFiles = async (fileList) => {
        const files = Array.from(fileList || []).filter((file) => file && file.size > 0);
        if (!files.length) return;
        const probed = [];
        for (const file of files) {
            const meta = await probeClip(file);
            probed.push({
                id: `clip-${++clipSeq}`,
                file,
                url: meta.url,
                name: file.name,
                size: file.size,
                duration: meta.duration,
                width: meta.width,
                height: meta.height,
                hasAudio: true, // verified by an ffmpeg probe at export time
                trimStart: 0,
                trimEnd: meta.duration || 0,
            });
        }
        setTimeline((value) => ({ ...value, clips: [...value.clips, ...probed] }));
        setOutput(null);
    };

    const updateClip = (id, patch) => {
        setTimeline((value) => ({
            ...value,
            clips: value.clips.map((clip) => (clip.id === id ? { ...clip, ...patch } : clip)),
        }));
    };

    const removeClip = (id) => {
        setTimeline((value) => {
            const clip = value.clips.find((item) => item.id === id);
            if (clip?.url) URL.revokeObjectURL(clip.url);
            return { ...value, clips: value.clips.filter((item) => item.id !== id) };
        });
    };

    const moveClip = (from, to) => {
        setTimeline((value) => {
            if (to < 0 || to >= value.clips.length || from === to) return value;
            const clips = [...value.clips];
            const [moved] = clips.splice(from, 1);
            clips.splice(to, 0, moved);
            return { ...value, clips };
        });
    };

    const splitClipAtMidpoint = (id) => {
        setTimeline((value) => {
            const index = value.clips.findIndex((clip) => clip.id === id);
            if (index < 0) return value;
            const parts = splitClip(value.clips[index]);
            if (!parts) return value;
            const clips = [...value.clips];
            clips.splice(index, 1,
                { ...parts[0], id: `clip-${++clipSeq}` },
                { ...parts[1], id: `clip-${++clipSeq}` });
            return { ...value, clips };
        });
        setOutput(null);
    };

    const addTextLayer = () => {
        setTimeline((value) => {
            const layers = value.textLayers || [];
            const end = Math.min(3, Math.max(1, Math.round(timelineDuration(value))));
            const occupied = new Set(layers.filter(layer => layer.start < end && layer.end > 0).map(layer => layer.position));
            if (value.title.text.trim()) occupied.add(value.title.position);
            const position = ['bottom', 'top', 'center'].find(slot => !occupied.has(slot)) || 'bottom';
            return {
                ...value,
                textLayers: [...layers, { id: `layer-${++clipSeq}`, text: '', start: 0, end, position, size: 'm' }],
            };
        });
    };

    const updateTextLayer = (id, patch) => {
        setTimeline((value) => ({
            ...value,
            textLayers: (value.textLayers || []).map((layer) => (layer.id === id ? { ...layer, ...patch } : layer)),
        }));
    };

    const removeTextLayer = (id) => {
        setTimeline((value) => ({
            ...value,
            textLayers: (value.textLayers || []).filter((layer) => layer.id !== id),
        }));
    };

    const clearAll = () => {
        timeline.clips.forEach((clip) => clip.url && URL.revokeObjectURL(clip.url));
        setTimeline((value) => ({ ...value, clips: [], music: null, textLayers: [] }));
        setOutput(null);
        setPlaying(false);
        setPlayhead(0);
        setPreviewId(null);
        setStatus('idle');
        setProgress(0);
    };

    const loadFFmpeg = async () => {
        if (ffmpegRef.current?.loaded) return true;
        setStatus('loading');
        setProgress(1);
        const { ffmpeg, fetchFile } = await loadFFmpegWithProgress({
            onLog: addLog,
            onProgress: setProgress,
            onExecProgress: setProgress,
        });
        ffmpegRef.current = ffmpeg;
        fetchFileRef.current = fetchFile;
        setStatus('ready');
        setProgress(100);
        addLog('ffmpeg loaded.');
        return true;
    };

    const exportVideo = async () => {
        if (!timeline.clips.length || busy) return;
        try {
            await loadFFmpeg();
            setStatus('processing');
            setProgress(0);
            setOutput(null);
            const ffmpeg = ffmpegRef.current;
            const fetchFile = fetchFileRef.current;

            const inputNames = timeline.clips.map((clip, index) => `clip${index}.${extensionOf(clip.file)}`);
            for (let index = 0; index < timeline.clips.length; index += 1) {
                addLog(`Writing ${timeline.clips[index].name}...`);
                await ffmpeg.writeFile(inputNames[index], await fetchFile(timeline.clips[index].file));
            }

            // Probe which clips actually carry audio so silent clips get
            // generated silence instead of breaking the concat filter.
            let clips = timeline.clips;
            if (timeline.keepOriginalAudio) {
                logBufferRef.current = [];
                const probeArgs = inputNames.flatMap((name) => ['-i', name]);
                await ffmpeg.exec(['-hide_banner', ...probeArgs]).catch(() => 1);
                const audioFlags = parseAudioStreams(logBufferRef.current.join('\n'), inputNames.length);
                clips = timeline.clips.map((clip, index) => ({ ...clip, hasAudio: audioFlags[index] }));
                addLog(`Audio tracks: ${audioFlags.map((flag) => (flag ? 'yes' : 'no')).join(', ')}`);
            }

            let titleImageName = '';
            if (timeline.title.text.trim()) {
                const png = await renderTextPng(timeline, timeline.title.text, timeline.title.position, timeline.title.size);
                if (png) {
                    titleImageName = 'title.png';
                    await ffmpeg.writeFile(titleImageName, new Uint8Array(await png.arrayBuffer()));
                }
            }

            const textLayerImageNames = [];
            const layerWindows = textLayerWindows(timeline);
            for (let index = 0; index < layerWindows.length; index += 1) {
                const { layer } = layerWindows[index];
                const png = await renderTextPng(timeline, layer.text, layer.position, layer.size);
                if (!png) throw new Error('Could not render text layer');
                const name = `layer${index}.png`;
                await ffmpeg.writeFile(name, new Uint8Array(await png.arrayBuffer()));
                textLayerImageNames.push(name);
            }

            let musicName = '';
            if (timeline.music?.file) {
                musicName = `music.${extensionOf(timeline.music.file)}`;
                await ffmpeg.writeFile(musicName, await fetchFile(timeline.music.file));
            }

            const args = buildExportArgs(
                { ...timeline, clips },
                inputNames,
                { titleImageName, textLayerImageNames, musicName, outputName: 'output.mp4' }
            );
            addLog(`ffmpeg ${args.join(' ')}`);
            const exitCode = await ffmpeg.exec(args);
            if (exitCode !== 0) throw new Error(`ffmpeg exited with code ${exitCode}`);
            const data = await ffmpeg.readFile('output.mp4');
            const blob = new Blob([data], { type: 'video/mp4' });
            if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
            const url = URL.createObjectURL(blob);
            outputUrlRef.current = url;
            setOutput({ blob, url, size: blob.size });
            addLog(`Done. Output size: ${formatBytes(blob.size)}.`);
            for (const name of [...inputNames, titleImageName, ...textLayerImageNames, musicName, 'output.mp4']) {
                if (name) await ffmpeg.deleteFile(name).catch(() => {});
            }
            setStatus('ready');
            setProgress(100);
            if (blob.size) notifyToolSuccess();
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            addLog(`Error: ${message}`);
            if (/memory access out of bounds|RuntimeError/i.test(message)) {
                ffmpegRef.current?.terminate?.();
                ffmpegRef.current = null;
                fetchFileRef.current = null;
                addLog('ffmpeg worker reset after a WebAssembly runtime error.');
            }
            setStatus('error');
        }
    };

    const download = () => {
        if (!output) return;
        const link = document.createElement('a');
        link.href = output.url;
        link.download = 'shoteasy-video.mp4';
        link.click();
    };

    const aspectOptions = [
        { id: '16:9', label: '16:9' },
        { id: '9:16', label: '9:16' },
        { id: '1:1', label: '1:1' },
        { id: 'original', label: t.aspectOriginal },
    ];

    return (
        <div className="rounded-md border border-white/70 bg-white/90 p-3 shadow-lg backdrop-blur border-t-gray-600">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_390px]">
                <div className="space-y-4">
                    <div
                        className="cursor-pointer rounded-md border border-dashed border-blue-200 bg-sky-50/70 p-6 text-center transition hover:border-blue-400 hover:bg-sky-50"
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(event) => event.preventDefault()}
                        onDrop={(event) => {
                            event.preventDefault();
                            addFiles(event.dataTransfer.files);
                        }}
                    >
                        <input
                            ref={fileInputRef}
                            className="hidden"
                            type="file"
                            multiple
                            accept="video/*,.mkv,.mov,.avi,.webm,.mp4"
                            onChange={(event) => {
                                addFiles(event.target.files);
                                event.target.value = '';
                            }}
                        />
                        <button type="button" className="mb-3"><UploadAction kind="files" /></button>
                        <p className="text-sm font-bold text-slate-700">{timeline.clips.length ? t.addMore : t.upload}</p>
                        <p className="mt-1 text-xs text-slate-400">{t.uploadHint}</p>
                    </div>


                    {!!timeline.clips.length && (
                        <div className="space-y-2 rounded-md border border-slate-100 bg-slate-50/70 p-3">
                            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                                <span>{t.preview}</span>
                                <span className="font-normal text-slate-400">{t.timelineHint}</span>
                            </div>
                            <video
                                ref={previewVideoRef}
                                src={previewClip?.url}
                                playsInline
                                preload="auto"
                                className="max-h-[360px] w-full rounded bg-black"
                                onLoadedMetadata={() => {
                                    const pending = pendingSeekRef.current;
                                    if (pending && pending.id === previewClip?.id && previewVideoRef.current) {
                                        previewVideoRef.current.currentTime = pending.time;
                                        pendingSeekRef.current = null;
                                    }
                                }}
                                onTimeUpdate={onPreviewTimeUpdate}
                                onEnded={() => { if (playing) onPreviewTimeUpdate(); }}
                            />
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    title={playing ? t.pause : t.play}
                                    onClick={togglePlay}
                                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white hover:bg-slate-700"
                                >
                                    <Icon name={playing ? 'Pause' : 'Play'} size={16} />
                                </button>
                                <span className="text-sm font-semibold tabular-nums text-slate-700">
                                    {formatTime(Math.min(playhead, total))} <span className="text-slate-300">|</span> {formatTime(total)}
                                </span>
                                <button
                                    type="button"
                                    disabled={!canSplitAtPlayhead}
                                    onClick={splitAtPlayhead}
                                    className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600 disabled:cursor-not-allowed disabled:text-slate-300"
                                >
                                    <Icon name="Scissors" size={14} /> {t.splitAtPlayhead}
                                </button>
                            </div>
                            <div className="overflow-x-auto pb-1">
                                <div
                                    ref={trackRef}
                                    className="relative min-w-[520px] select-none"
                                    style={{ touchAction: 'none' }}
                                    onPointerDown={onTrackPointerDown}
                                    onPointerMove={onTimelinePointerMove}
                                    onPointerUp={onTimelinePointerUp}
                                    onPointerCancel={onTimelinePointerUp}
                                >
                                    <div className="relative h-6 border-b border-slate-200">
                                        {rulerTicks.map((at) => (
                                            <span key={at} className="absolute top-0 h-full" style={{ left: `${total ? (at / total) * 100 : 0}%` }}>
                                                <span className="block h-2 w-px bg-slate-300" />
                                                <span className="absolute left-0.5 top-2 text-[10px] tabular-nums text-slate-400">{formatTime(at)}</span>
                                            </span>
                                        ))}
                                    </div>
                                    <div className="relative mt-1 flex h-11 gap-0.5">
                                        {segments.map((segment) => (
                                            <div
                                                key={segment.clip.id}
                                                className={`relative min-w-[28px] overflow-hidden rounded border ${previewClip?.id === segment.clip.id ? 'border-blue-600 bg-slate-800' : 'border-slate-300 bg-slate-700'} text-white`}
                                                style={{ width: `${total ? (segment.range.length / total) * 100 : 0}%` }}
                                                title={segment.clip.name}
                                            >
                                                <span
                                                    data-edge="start"
                                                    onPointerDown={(event) => onEdgePointerDown(event, segment, 'start')}
                                                    className="absolute inset-y-0 left-0 z-10 w-2.5 cursor-ew-resize rounded-l bg-white/25 hover:bg-blue-400/70"
                                                />
                                                <span className="pointer-events-none block truncate px-3 pt-1 text-[11px] font-semibold">
                                                    {segment.index + 1}. {segment.clip.name}
                                                </span>
                                                <span className="pointer-events-none block px-3 text-[10px] tabular-nums text-slate-300">
                                                    {formatTime(segment.range.length)}
                                                </span>
                                                <span
                                                    data-edge="end"
                                                    onPointerDown={(event) => onEdgePointerDown(event, segment, 'end')}
                                                    className="absolute inset-y-0 right-0 z-10 w-2.5 cursor-ew-resize rounded-r bg-white/25 hover:bg-blue-400/70"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    {!!layerWindows.length && (
                                        <div className="relative mt-1 h-6">
                                            {layerWindows.map(({ layer, start, end }) => (
                                                <span
                                                    key={layer.id}
                                                    className="absolute inset-y-0 overflow-hidden truncate rounded bg-amber-100 px-1.5 text-[10px] font-semibold leading-6 text-amber-800"
                                                    style={{ left: `${total ? (start / total) * 100 : 0}%`, width: `${total ? Math.max(2, ((end - start) / total) * 100) : 0}%` }}
                                                    title={layer.text}
                                                >
                                                    {layer.text}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                    <div
                                        className="pointer-events-none absolute inset-y-0 z-20 w-0.5 bg-red-500"
                                        style={{ left: `${total ? (Math.min(playhead, total) / total) * 100 : 0}%` }}
                                    >
                                        <span className="absolute -left-[5px] top-0 h-3 w-3 rounded-sm bg-red-500" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div>
                        <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-600">
                            <span>{t.clips}</span>
                            <span>{t.total}: {formatTime(total)}</span>
                        </div>
                        {!timeline.clips.length && <p className="rounded-md bg-slate-50 p-4 text-sm text-slate-500">{t.empty}</p>}
                        <div className="space-y-2">
                            {timeline.clips.map((clip, index) => {
                                const range = clipRange(clip);
                                return (
                                    <div
                                        key={clip.id}
                                        draggable
                                        onDragStart={() => setDragIndex(index)}
                                        onDragOver={(event) => event.preventDefault()}
                                        onDrop={(event) => {
                                            event.preventDefault();
                                            if (dragIndex >= 0) moveClip(dragIndex, index);
                                            setDragIndex(-1);
                                        }}
                                        className="flex gap-3 rounded-md border border-slate-100 bg-white p-2 shadow-sm"
                                    >
                                        <div className="flex flex-col items-center justify-center text-slate-300" title={t.dragHint}>
                                            <Icon name="GripVertical" size={16} />
                                            <span className="text-[11px] font-bold text-slate-400">{index + 1}</span>
                                        </div>
                                        <video src={clip.url} muted playsInline preload="metadata" className="h-20 w-32 shrink-0 rounded bg-black object-cover" />
                                        <div className="min-w-0 flex-1 space-y-2">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="truncate text-xs font-bold text-slate-700">{clip.name}</span>
                                                <span className="shrink-0 text-[11px] text-slate-400">
                                                    {formatBytes(clip.size)} · {t.duration} {formatTime(clip.duration)} · {formatTime(range.length)}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <label className="text-[11px] font-semibold text-slate-500">
                                                    {t.trimStart}
                                                    <input
                                                        type="number" min="0" step="0.1" max={clip.duration || undefined}
                                                        value={clip.trimStart}
                                                        onChange={(event) => updateClip(clip.id, { trimStart: Math.max(0, Number(event.target.value) || 0) })}
                                                        className="mt-0.5 w-full rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-700"
                                                    />
                                                    <input
                                                        type="range" min="0" step="0.1" max={clip.duration || 0}
                                                        value={Math.min(clip.trimStart, clip.duration || 0)}
                                                        onChange={(event) => updateClip(clip.id, { trimStart: Number(event.target.value) })}
                                                        className="w-full accent-blue-600"
                                                    />
                                                </label>
                                                <label className="text-[11px] font-semibold text-slate-500">
                                                    {t.trimEnd}
                                                    <input
                                                        type="number" min="0" step="0.1" max={clip.duration || undefined}
                                                        value={clip.trimEnd}
                                                        onChange={(event) => updateClip(clip.id, { trimEnd: Math.max(0, Number(event.target.value) || 0) })}
                                                        className="mt-0.5 w-full rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-700"
                                                    />
                                                    <input
                                                        type="range" min="0" step="0.1" max={clip.duration || 0}
                                                        value={Math.min(clip.trimEnd || clip.duration || 0, clip.duration || 0)}
                                                        onChange={(event) => updateClip(clip.id, { trimEnd: Number(event.target.value) })}
                                                        className="w-full accent-blue-600"
                                                    />
                                                </label>
                                            </div>
                                        </div>
                                        <div className="flex shrink-0 flex-col gap-1">
                                            <button type="button" title={t.moveUp} onClick={() => moveClip(index, index - 1)} className="rounded-md border border-slate-200 p-1 text-slate-500 hover:bg-slate-50">
                                                <Icon name="ChevronUp" size={14} />
                                            </button>
                                            <button type="button" title={t.moveDown} onClick={() => moveClip(index, index + 1)} className="rounded-md border border-slate-200 p-1 text-slate-500 hover:bg-slate-50">
                                                <Icon name="ChevronDown" size={14} />
                                            </button>
                                            <button type="button" title={t.split} onClick={() => splitClipAtMidpoint(clip.id)} className="rounded-md border border-slate-200 p-1 text-slate-500 hover:bg-blue-50 hover:text-blue-600">
                                                <Icon name="Scissors" size={14} />
                                            </button>
                                            <button type="button" title={t.remove} onClick={() => removeClip(clip.id)} className="rounded-md border border-slate-200 p-1 text-slate-500 hover:bg-red-50 hover:text-red-600">
                                                <Icon name="Trash2" size={14} />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {output ? (
                        <div className="space-y-2 rounded-md border border-slate-200 bg-slate-950 p-3">
                            <video src={output.url} controls className="max-h-[430px] w-full rounded bg-black" />
                            <div className="flex items-center justify-between text-xs text-slate-300">
                                <span>MP4 · {formatBytes(output.size)}</span>
                                <button type="button" onClick={download} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-blue-600 px-3 text-xs font-bold text-white hover:bg-blue-500">
                                    <Icon name="Download" size={14} /> {t.download}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <p className="rounded-md bg-slate-50 p-4 text-sm text-slate-500">{t.outputEmpty}</p>
                    )}
                </div>

                <div className="space-y-4">
                    <section className="space-y-2 rounded-md border border-slate-100 bg-white p-3 shadow-sm">
                        <h2 className="text-xs font-bold text-slate-700">{t.aspect}</h2>
                        <div className="grid grid-cols-4 gap-1.5">
                            {aspectOptions.map((option) => (
                                <button
                                    key={option.id}
                                    type="button"
                                    onClick={() => setTimeline((value) => ({ ...value, aspect: option.id }))}
                                    className={`rounded-md border px-2 py-1.5 text-xs font-bold ${timeline.aspect === option.id ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 text-slate-600 hover:border-blue-300'}`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-2 rounded-md border border-slate-100 bg-white p-3 shadow-sm">
                        <h2 className="text-xs font-bold text-slate-700">{t.title}</h2>
                        <input
                            type="text"
                            value={timeline.title.text}
                            placeholder={t.titlePlaceholder}
                            onChange={(event) => setTimeline((value) => ({ ...value, title: { ...value.title, text: event.target.value } }))}
                            className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-sm text-slate-700"
                        />
                        <div className="grid grid-cols-2 gap-2">
                            <label className="text-[11px] font-semibold text-slate-500">
                                {t.titlePosition}
                                <select
                                    value={timeline.title.position}
                                    onChange={(event) => setTimeline((value) => ({ ...value, title: { ...value.title, position: event.target.value } }))}
                                    className="mt-0.5 w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs text-slate-700"
                                >
                                    <option value="top">{t.posTop}</option>
                                    <option value="center">{t.posCenter}</option>
                                    <option value="bottom">{t.posBottom}</option>
                                </select>
                            </label>
                            <label className="text-[11px] font-semibold text-slate-500">
                                {t.titleSize}
                                <select
                                    value={timeline.title.size}
                                    onChange={(event) => setTimeline((value) => ({ ...value, title: { ...value.title, size: event.target.value } }))}
                                    className="mt-0.5 w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs text-slate-700"
                                >
                                    <option value="s">{t.sizeS}</option>
                                    <option value="m">{t.sizeM}</option>
                                    <option value="l">{t.sizeL}</option>
                                </select>
                            </label>
                        </div>
                    </section>

                    <section className="space-y-2 rounded-md border border-slate-100 bg-white p-3 shadow-sm">
                        <h2 className="text-xs font-bold text-slate-700">{t.textLayers}</h2>
                        <p className="text-[11px] text-slate-400">{t.textLayersHint}</p>
                        {(timeline.textLayers || []).map((layer) => (
                            <div key={layer.id} className="space-y-2 rounded-md border border-slate-100 bg-slate-50/60 p-2">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={layer.text}
                                        placeholder={t.textLayerPlaceholder}
                                        onChange={(event) => updateTextLayer(layer.id, { text: event.target.value })}
                                        className="min-w-0 flex-1 rounded-md border border-slate-200 px-2 py-1.5 text-sm text-slate-700"
                                    />
                                    <button
                                        type="button"
                                        title={t.removeLayer}
                                        onClick={() => removeTextLayer(layer.id)}
                                        className="shrink-0 rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                                    >
                                        <Icon name="Trash2" size={14} />
                                    </button>
                                </div>
                                <div className="grid grid-cols-4 gap-2">
                                    <label className="text-[11px] font-semibold text-slate-500">
                                        {t.layerStart}
                                        <input
                                            type="number" min="0" step="0.1"
                                            value={layer.start}
                                            onChange={(event) => updateTextLayer(layer.id, { start: Math.max(0, Number(event.target.value) || 0) })}
                                            className="mt-0.5 w-full rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-700"
                                        />
                                    </label>
                                    <label className="text-[11px] font-semibold text-slate-500">
                                        {t.layerEnd}
                                        <input
                                            type="number" min="0" step="0.1"
                                            value={layer.end}
                                            onChange={(event) => updateTextLayer(layer.id, { end: Math.max(0, Number(event.target.value) || 0) })}
                                            className="mt-0.5 w-full rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-700"
                                        />
                                    </label>
                                    <label className="text-[11px] font-semibold text-slate-500">
                                        {t.titlePosition}
                                        <select
                                            value={layer.position}
                                            onChange={(event) => updateTextLayer(layer.id, { position: event.target.value })}
                                            className="mt-0.5 w-full rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-700"
                                        >
                                            <option value="top">{t.posTop}</option>
                                            <option value="center">{t.posCenter}</option>
                                            <option value="bottom">{t.posBottom}</option>
                                        </select>
                                    </label>
                                    <label className="text-[11px] font-semibold text-slate-500">
                                        {t.titleSize}
                                        <select
                                            value={layer.size}
                                            onChange={(event) => updateTextLayer(layer.id, { size: event.target.value })}
                                            className="mt-0.5 w-full rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-700"
                                        >
                                            <option value="s">{t.sizeS}</option>
                                            <option value="m">{t.sizeM}</option>
                                            <option value="l">{t.sizeL}</option>
                                        </select>
                                    </label>
                                </div>
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={addTextLayer}
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 px-3 text-xs font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600"
                        >
                            <Icon name="Type" size={14} /> {t.addTextLayer}
                        </button>
                    </section>

                    <section className="space-y-2 rounded-md border border-slate-100 bg-white p-3 shadow-sm">
                        <h2 className="text-xs font-bold text-slate-700">{t.music}</h2>
                        <input
                            ref={musicInputRef}
                            className="hidden"
                            type="file"
                            accept="audio/*,.mp3,.wav,.flac,.ogg,.aac,.m4a"
                            onChange={(event) => {
                                const file = event.target.files?.[0];
                                if (file) {
                                    setTimeline((value) => ({
                                        ...value,
                                        music: { file, name: file.name, volume: value.music?.volume ?? 0.5 },
                                    }));
                                }
                                event.target.value = '';
                            }}
                        />
                        {timeline.music ? (
                            <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                                <span className="truncate font-semibold">{timeline.music.name}</span>
                                <button
                                    type="button"
                                    onClick={() => setTimeline((value) => ({ ...value, music: null }))}
                                    className="shrink-0 rounded-md border border-slate-200 px-2 py-1 font-bold hover:bg-red-50 hover:text-red-600"
                                >
                                    {t.removeMusic}
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => musicInputRef.current?.click()}
                                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 px-3 text-xs font-bold text-slate-600 hover:border-blue-300 hover:text-blue-600"
                            >
                                <Icon name="Music2" size={14} /> {t.music}
                            </button>
                        )}
                        <p className="text-[11px] text-slate-400">{t.musicHint}</p>
                        {timeline.music && (
                            <label className="block text-[11px] font-semibold text-slate-500">
                                {t.musicVolume}: {Math.round(timeline.music.volume * 100)}%
                                <input
                                    type="range" min="0" max="1" step="0.05"
                                    value={timeline.music.volume}
                                    onChange={(event) => setTimeline((value) => ({ ...value, music: { ...value.music, volume: Number(event.target.value) } }))}
                                    className="w-full accent-blue-600"
                                />
                            </label>
                        )}
                        <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                            <input
                                type="checkbox"
                                checked={timeline.keepOriginalAudio}
                                onChange={(event) => setTimeline((value) => ({ ...value, keepOriginalAudio: event.target.checked }))}
                                className="accent-blue-600"
                            />
                            {t.keepAudio}
                        </label>
                    </section>

                    <div className="space-y-2 rounded-md border border-slate-100 bg-white p-3 shadow-sm">
                        {(status === 'loading' || status === 'processing') && (
                            <div className="flex items-center gap-2">
                                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress}>
                                    <div className="h-full rounded-full bg-blue-500 transition-all" style={{ width: `${progress}%` }} />
                                </div>
                                <span className="w-10 text-right text-[11px] font-bold tabular-nums text-blue-600">{progress}%</span>
                            </div>
                        )}
                        <button
                            type="button"
                            disabled={!timeline.clips.length || busy}
                            onClick={exportVideo}
                            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-blue-600 px-3 text-sm font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                        >
                            <Icon name={busy ? 'Loader2' : 'Clapperboard'} size={16} className={busy ? 'animate-spin' : ''} />
                            {status === 'loading' ? t.loading : status === 'processing' ? `${t.processing} ${progress}%` : t.export}
                        </button>
                        <button
                            type="button"
                            disabled={busy || !timeline.clips.length}
                            onClick={clearAll}
                            className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-slate-200 px-3 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300"
                        >
                            <Icon name="X" size={14} /> {t.clear}
                        </button>
                    </div>

                    {!!logs.length && (
                        <details className="rounded-md border border-slate-100 bg-white p-3 shadow-sm">
                            <summary className="cursor-pointer text-xs font-bold text-slate-600">{t.log}</summary>
                            <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-all text-[11px] leading-4 text-slate-500">{logs.join('\n')}</pre>
                        </details>
                    )}
                </div>
            </div>
        </div>
    );
}
