import React, { useMemo, useRef, useState } from 'react';
import { Icon } from './Icons';
import { AUDIO_TOOL_MIME, AUDIO_TOOL_OUTPUT_FORMATS, buildAudioArgs } from '@lib/audioTools';

const CORE_BASE = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm';
const FFMPEG_WORKER_URL = '/ffmpeg-worker.js';
const FFMPEG_LOAD_TIMEOUT = 90000;
const VIDEO_EXTENSIONS = ['mp4', 'webm', 'mov', 'mkv', 'avi', 'gif'];
const OPERATIONS = [
  { id: 'convert', icon: 'Repeat2' },
  { id: 'speed', icon: 'Zap' },
  { id: 'pitch', icon: 'SlidersHorizontal' },
  { id: 'volume', icon: 'Volume2' },
  { id: 'normalize', icon: 'AudioLines' },
  { id: 'fade', icon: 'CircleDashed' },
  { id: 'reverse', icon: 'Rewind' },
  { id: 'loop', icon: 'Repeat' },
  { id: 'metadata', icon: 'Ban' },
];

function getExtension(file) {
  return file?.name?.split('.').pop()?.toLowerCase() || 'mp3';
}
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
function withTimeout(promise, timeout, message) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => { timer = window.setTimeout(() => reject(new Error(message)), timeout); });
  return Promise.race([promise, timeoutPromise]).finally(() => window.clearTimeout(timer));
}
function Range({ label, min, max, step = 1, value, onChange }) {
  return (
    <label className="space-y-1 text-xs font-semibold text-slate-500">
      <span className="flex justify-between"><span>{label}</span><span>{value}</span></span>
      <input className="w-full accent-blue-600" type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}
function Select({ label, value, onChange, children }) {
  return (
    <label className="space-y-1 text-xs font-semibold text-slate-500">
      {label}
      <select className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700" value={value} onChange={(event) => onChange(event.target.value)}>{children}</select>
    </label>
  );
}

export default function AudioTools({ copy = {} }) {
  const fileInputRef = useRef(null);
  const ffmpegRef = useRef(null);
  const fetchFileRef = useRef(null);
  const outputUrlRef = useRef('');
  const [file, setFile] = useState(null);
  const [inputUrl, setInputUrl] = useState('');
  const [duration, setDuration] = useState(0);
  const [operation, setOperation] = useState('convert');
  const [format, setFormat] = useState('mp3');
  const [bitrate, setBitrate] = useState(192);
  const [sampleRate, setSampleRate] = useState('auto');
  const [channels, setChannels] = useState('auto');
  const [speed, setSpeed] = useState(1.5);
  const [pitch, setPitch] = useState(2);
  const [volume, setVolume] = useState(1.5);
  const [fadeDuration, setFadeDuration] = useState(1);
  const [normalizeTarget, setNormalizeTarget] = useState('-14');
  const [loopCount, setLoopCount] = useState(2);
  const [trim, setTrim] = useState({ start: 0, end: 0 });
  const [status, setStatus] = useState('idle');
  const [ffmpegLoaded, setFfmpegLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState(['Ready. Choose an audio or video file to begin.']);
  const [output, setOutput] = useState(null);
  const t = copy;
  const opText = (id) => t.operations?.[id] || [id, ''];
  const isVideoInput = file ? VIDEO_EXTENSIONS.includes(getExtension(file)) || file.type.startsWith('video/') : false;
  const addLog = (message) => setLogs((items) => [...items.slice(-80), message]);

  const argsState = { operation, inputName: file ? `input.${getExtension(file)}` : 'input.mp3', duration, trim, format, bitrate, sampleRate, channels, speed, pitch, volume, fadeDuration, normalizeTarget, loopCount };
  const command = useMemo(() => `ffmpeg ${buildAudioArgs(argsState).args.join(' ')}`, [operation, file, duration, trim, format, bitrate, sampleRate, channels, speed, pitch, volume, fadeDuration, normalizeTarget, loopCount]);

  const onFile = (selected) => {
    if (!selected) return;
    if (inputUrl) URL.revokeObjectURL(inputUrl);
    if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
    outputUrlRef.current = '';
    setFile(selected);
    setInputUrl(URL.createObjectURL(selected));
    setDuration(0);
    setTrim({ start: 0, end: 0 });
    setOutput(null);
    setLogs([`Loaded ${selected.name} (${formatBytes(selected.size)})`]);
  };
  const onMetadata = (event) => {
    const value = Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0;
    setDuration(value);
    setTrim({ start: 0, end: value });
  };
  const loadFFmpeg = async () => {
    if (ffmpegRef.current?.loaded) { setFfmpegLoaded(true); return true; }
    setStatus('loading'); setProgress(0); addLog('Starting same-origin ffmpeg worker...');
    const [{ FFmpeg }, { fetchFile }] = await Promise.all([import('@ffmpeg/ffmpeg'), import('@ffmpeg/util')]);
    const ffmpeg = new FFmpeg();
    ffmpeg.on('log', ({ message }) => { if (message) addLog(message); });
    ffmpeg.on('progress', ({ progress }) => setProgress(Math.min(100, Math.max(0, Math.round(progress * 100)))));
    addLog('Downloading ffmpeg-core WebAssembly...');
    await withTimeout(ffmpeg.load({ classWorkerURL: FFMPEG_WORKER_URL, coreURL: `${CORE_BASE}/ffmpeg-core.js`, wasmURL: `${CORE_BASE}/ffmpeg-core.wasm` }), FFMPEG_LOAD_TIMEOUT, 'ffmpeg load timed out. Please check your network and try again.');
    ffmpegRef.current = ffmpeg; fetchFileRef.current = fetchFile; setFfmpegLoaded(true); setStatus('ready'); setProgress(100); addLog('ffmpeg loaded.');
    return true;
  };
  const process = async () => {
    if (!file) return;
    try {
      await loadFFmpeg();
      setStatus('processing'); setProgress(0); setOutput(null);
      const ffmpeg = ffmpegRef.current; const fetchFile = fetchFileRef.current;
      const inputName = `input.${getExtension(file)}`;
      const { args, outputExt, ffmpegOutputExt } = buildAudioArgs({ ...argsState, inputName });
      addLog('Writing input file...');
      await ffmpeg.writeFile(inputName, await fetchFile(file));
      addLog(`ffmpeg ${args.join(' ')}`);
      const exitCode = await ffmpeg.exec(args);
      if (exitCode !== 0) throw new Error(`ffmpeg exited with code ${exitCode}`);
      const outputName = `output.${ffmpegOutputExt}`;
      const data = await ffmpeg.readFile(outputName);
      const blob = new Blob([data], { type: AUDIO_TOOL_MIME[outputExt] || 'application/octet-stream' });
      if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
      const url = URL.createObjectURL(blob); outputUrlRef.current = url;
      setOutput({ blob, url, ext: outputExt, size: blob.size });
      addLog(`Done. Output size: ${formatBytes(blob.size)}.`);
      await ffmpeg.deleteFile(inputName).catch(() => {}); await ffmpeg.deleteFile(outputName).catch(() => {});
      setStatus('ready'); setProgress(100);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      addLog(`Error: ${message}`);
      if (/memory access out of bounds|RuntimeError/i.test(message)) { ffmpegRef.current?.terminate?.(); ffmpegRef.current = null; fetchFileRef.current = null; setFfmpegLoaded(false); addLog('ffmpeg worker reset after a WebAssembly runtime error.'); }
      setStatus('error');
    }
  };
  const download = () => { if (!output) return; const a = document.createElement('a'); a.href = output.url; a.download = `shoteasy-audio.${output.ext}`; a.click(); };
  const clear = () => { if (inputUrl) URL.revokeObjectURL(inputUrl); if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current); outputUrlRef.current = ''; if (fileInputRef.current) fileInputRef.current.value = ''; setFile(null); setInputUrl(''); setDuration(0); setTrim({ start: 0, end: 0 }); setOutput(null); setLogs(['Ready. Choose an audio or video file to begin.']); };

  return (
    <section className="mx-auto max-w-6xl rounded-xl border border-slate-100 bg-white/90 p-4 shadow-sm md:p-6">
      <div className="grid gap-5 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <button type="button" className="flex min-h-[180px] w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-blue-200 bg-blue-50/50 px-4 py-8 text-center hover:border-blue-400" onClick={() => fileInputRef.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); onFile(event.dataTransfer.files?.[0]); }}>
            <span className="text-4xl">🎧</span>
            <span className="mt-3 font-bold text-slate-800">{t.upload}</span>
            <span className="mt-1 text-sm text-slate-500">{t.uploadHint}</span>
          </button>
          <input ref={fileInputRef} className="hidden" type="file" accept="audio/*,video/*,.mp3,.wav,.flac,.ogg,.aac,.m4a,.opus,.wma,.aiff,.aif,.mp4,.mov,.webm,.mkv,.avi" onChange={(event) => onFile(event.target.files?.[0])} />
          {file && (
            <div className="mt-4 space-y-3 rounded-lg border border-slate-100 bg-slate-50 p-4">
              <div className="grid grid-cols-3 gap-2 text-xs text-slate-500"><span>{t.file}: <b className="block truncate text-slate-700">{file.name}</b></span><span>{t.size}: <b className="block text-slate-700">{formatBytes(file.size)}</b></span><span>{t.duration}: <b className="block text-slate-700">{formatTime(duration)}</b></span></div>
              {isVideoInput ? <video src={inputUrl} controls className="w-full rounded-md bg-black" onLoadedMetadata={onMetadata} /> : <audio src={inputUrl} controls className="w-full" onLoadedMetadata={onMetadata} />}
              {duration > 0 && operation !== 'loop' && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold text-slate-500"><span>{t.trim}</span><span>{formatTime(trim.start)} - {formatTime(trim.end || duration)}</span></div>
                  <Range label={t.start} min="0" max={duration} step="0.1" value={trim.start} onChange={(start) => setTrim((value) => ({ ...value, start: Math.min(start, (value.end || duration) - 0.1) }))} />
                  <Range label={t.end} min="0" max={duration} step="0.1" value={trim.end || duration} onChange={(end) => setTrim((value) => ({ ...value, end: Math.max(end, value.start + 0.1) }))} />
                </div>
              )}
            </div>
          )}
          <details className="mt-4 rounded-lg border border-slate-100 bg-slate-50 p-3">
            <summary className="cursor-pointer text-xs font-bold text-slate-600">{t.command}</summary>
            <code className="mt-2 block break-all text-xs text-slate-600">{command}</code>
            <div className="mt-3 max-h-36 overflow-auto rounded bg-slate-900 p-3 font-mono text-[11px] leading-5 text-slate-100">{logs.map((line, index) => <div key={index}>{line}</div>)}</div>
          </details>
        </div>
        <div>
          <div className="grid grid-cols-3 gap-2">
            {OPERATIONS.map((item) => { const [title, desc] = opText(item.id); return (
              <button key={item.id} type="button" onClick={() => setOperation(item.id)} className={`rounded-lg border p-3 text-left ${operation === item.id ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'}`}>
                <Icon name={item.icon} size={18} /><span className="mt-2 block text-sm font-bold">{title}</span><span className={`mt-0.5 block text-[11px] leading-4 ${operation === item.id ? 'text-blue-100' : 'text-slate-400'}`}>{desc}</span>
              </button>); })}
          </div>
          <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 p-4">
            <h2 className="mb-3 text-sm font-extrabold text-slate-800">{t.settings}</h2>
            <div className="grid gap-3 md:grid-cols-2">
              <Select label={t.format} value={format} onChange={setFormat}>{AUDIO_TOOL_OUTPUT_FORMATS.map((item) => <option key={item} value={item}>{item.toUpperCase()}</option>)}</Select>
              <Range label={`${t.bitrate} ${bitrate} kbps`} min="32" max="320" step="32" value={bitrate} onChange={setBitrate} />
              <Select label={t.sampleRate} value={sampleRate} onChange={setSampleRate}><option value="auto">{t.auto}</option><option value="44100">44100 Hz</option><option value="48000">48000 Hz</option><option value="22050">22050 Hz</option></Select>
              <Select label={t.channels} value={channels} onChange={setChannels}><option value="auto">{t.auto}</option><option value="1">{t.mono}</option><option value="2">{t.stereo}</option></Select>
              {operation === 'speed' && <Range label={`${t.speed} ${speed}x`} min="0.25" max="4" step="0.25" value={speed} onChange={setSpeed} />}
              {operation === 'pitch' && <Range label={`${t.pitch} ${pitch} ${t.semitones}`} min="-12" max="12" step="1" value={pitch} onChange={setPitch} />}
              {operation === 'volume' && <Range label={`${t.volume} ${volume}x`} min="0" max="4" step="0.1" value={volume} onChange={setVolume} />}
              {operation === 'fade' && <Range label={`${t.fadeDuration} ${fadeDuration}s`} min="0.1" max="10" step="0.1" value={fadeDuration} onChange={setFadeDuration} />}
              {operation === 'normalize' && <Select label={t.targetLoudness} value={normalizeTarget} onChange={setNormalizeTarget}><option value="-14">-14 LUFS</option><option value="-16">-16 LUFS</option><option value="-23">-23 LUFS</option></Select>}
              {operation === 'loop' && <Range label={`${t.loopCount} ${loopCount}`} min="1" max="20" step="1" value={loopCount} onChange={setLoopCount} />}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50" disabled={!file || status === 'processing' || status === 'loading'} onClick={process}>{status === 'processing' ? t.processing : t.process}</button>
            <button type="button" className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700" onClick={() => loadFFmpeg().catch((error) => { addLog(`Error: ${error.message}`); setStatus('error'); })}>{ffmpegLoaded ? t.ready : t.load}</button>
            <button type="button" className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700" onClick={clear}>{t.clear}</button>
          </div>
          {(status === 'loading' || status === 'processing') && <div className="mt-3 h-2 overflow-hidden rounded bg-slate-100"><div className="h-full bg-blue-600 transition-all" style={{ width: `${progress}%` }} /></div>}
          <div className="mt-4 rounded-lg border border-slate-100 bg-white p-4">
            <h2 className="text-sm font-extrabold text-slate-800">{t.output}</h2>
            {output ? <div className="mt-3 space-y-3"><audio src={output.url} controls className="w-full" /><div className="flex items-center justify-between gap-3"><span className="text-sm text-slate-500">{output.ext.toUpperCase()} · {formatBytes(output.size)}</span><button type="button" className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-bold text-white" onClick={download}>{t.download}</button></div></div> : <p className="mt-2 text-sm text-slate-500">{t.outputEmpty}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
