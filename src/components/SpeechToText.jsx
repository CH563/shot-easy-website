import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Button, Progress, Select, Steps, message } from 'antd';
import { UploadDragger } from './UploadDragger';

// Speech to text on this device with tinyasr (dkaraush/tinyasr). Engine and
// models are mirrored same-origin at build time under /tinyasr/ and cached in
// the browser after the first download. Audio never leaves the device.
const BASE = '/tinyasr/';
const CACHE = 'shoteasy-tinyasr-v1';
const LANGS = [
  { value: 'zh-Hans', file: 'zh.tzf', mb: 37.2, label: { zh: '中文（简体）', en: 'Chinese (Simplified)', ru: 'Китайский (упрощённый)' } },
  { value: 'zh-Hant', file: 'zh.tzf', mb: 37.2, label: { zh: '中文（繁體）', en: 'Chinese (Traditional)', ru: 'Китайский (традиционный)' } },
  { value: 'ru', file: 'en-ru-uk.tzf', mb: 33.4, label: { zh: '俄语 Русский', en: 'Russian Русский', ru: 'Русский' } },
  { value: 'uk', file: 'en-ru-uk.tzf', mb: 33.4, label: { zh: '乌克兰语 Українська', en: 'Ukrainian Українська', ru: 'Украинский Українська' } },
  { value: 'en', file: 'en-ru-uk.tzf', mb: 33.4, label: { zh: '英语 English', en: 'English', ru: 'Английский English' } },
];

const STR = {
  zh: {
    step1: '选择语言', step2: '上传或录音', step3: '复制或下载文字',
    lang: '语音语言', upload: '上传音频或视频', record: '开始录音', stop: '停止录音',
    hint: '支持 MP3、WAV、M4A、OGG、MP4、WebM 等浏览器可解码的格式。首次使用需下载约 35 MB 语言模型，之后缓存在本机。',
    downloading: (mb) => `正在下载语言模型（约 ${mb} MB，首次使用）…`,
    loading: '正在加载识别引擎…', transcribing: '正在识别…', recording: '录音识别中，说完点停止…',
    placeholder: '识别出的文字会显示在这里。可以上传录音文件，也可以直接对着麦克风说话。',
    copy: '复制文字', txt: '下载 TXT', srt: '下载 SRT 字幕', clear: '清空',
    failed: '识别失败，请换一个文件或重试。', noAudio: '这个文件里没有可识别的音频轨道。',
    micDenied: '无法使用麦克风，请检查浏览器权限。', copied: '已复制',
    note: '全部在本机浏览器运行，音频不上传。识别准确率取决于录音清晰度、口音和背景噪声，请校对后再使用。',
  },
  en: {
    step1: 'Pick a language', step2: 'Upload or record', step3: 'Copy or download',
    lang: 'Speech language', upload: 'Upload audio or video', record: 'Start recording', stop: 'Stop recording',
    hint: 'MP3, WAV, M4A, OGG, MP4, WebM and other browser-decodable formats. First use downloads a ~35 MB language model, cached on this device afterwards.',
    downloading: (mb) => `Downloading the language model (~${mb} MB, first use)…`,
    loading: 'Loading the recognition engine…', transcribing: 'Transcribing…', recording: 'Recording — speak, then press stop…',
    placeholder: 'Your transcript appears here. Upload a recording, or speak into the microphone.',
    copy: 'Copy text', txt: 'Download TXT', srt: 'Download SRT', clear: 'Clear',
    failed: 'Transcription failed. Try another file or retry.', noAudio: 'No decodable audio track in this file.',
    micDenied: 'Microphone unavailable — check browser permissions.', copied: 'Copied',
    note: 'Everything runs in this browser; audio is never uploaded. Accuracy depends on recording clarity, accent and background noise — proofread before use.',
  },
  ru: {
    step1: 'Выберите язык', step2: 'Загрузите или запишите', step3: 'Скопируйте или скачайте',
    lang: 'Язык речи', upload: 'Загрузить аудио или видео', record: 'Начать запись', stop: 'Остановить запись',
    hint: 'MP3, WAV, M4A, OGG, MP4, WebM и другие форматы, которые умеет браузер. При первом использовании скачается языковая модель (~35 МБ), дальше она хранится на устройстве.',
    downloading: (mb) => `Скачивание языковой модели (~${mb} МБ, первый запуск)…`,
    loading: 'Загрузка движка распознавания…', transcribing: 'Распознавание…', recording: 'Идёт запись — говорите и нажмите «Остановить»…',
    placeholder: 'Здесь появится текст. Загрузите запись или говорите в микрофон.',
    copy: 'Копировать текст', txt: 'Скачать TXT', srt: 'Скачать SRT', clear: 'Очистить',
    failed: 'Не удалось распознать. Попробуйте другой файл.', noAudio: 'В файле нет доступной аудиодорожки.',
    micDenied: 'Микрофон недоступен — проверьте разрешения браузера.', copied: 'Скопировано',
    note: 'Всё работает в этом браузере, аудио никуда не загружается. Точность зависит от качества записи, акцента и шума — проверяйте текст перед использованием.',
  },
};

async function gunzip(buf) {
  const b = new Uint8Array(buf, 0, Math.min(2, buf.byteLength));
  if (b[0] !== 0x1f || b[1] !== 0x8b) return buf;
  return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

// Same-origin file, cached after first download; onProgress(loaded, total).
async function fetchCached(name, onProgress) {
  const url = BASE + name;
  const cache = await caches.open(CACHE).catch(() => null);
  const hit = cache && (await cache.match(url));
  if (hit) return hit.arrayBuffer();
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error(`${name}: ${r.status}`);
  const total = +r.headers.get('content-length') || 0;
  const reader = r.body.getReader();
  const parts = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    got += value.length;
    onProgress?.(got, total);
  }
  const buf = await new Blob(parts).arrayBuffer();
  if (cache) cache.put(url, new Response(buf.slice(0))).catch(() => {});
  return buf;
}

const wordsToText = (ws) => ws.map((w, i) => (w.text === '\n' || w.text === '\n\n' ? w.text : (i && !w.join ? ' ' : '') + w.text)).join('');
const stamp = (s) => {
  const ms = Math.round(Math.max(0, s) * 1000);
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
function toSrt(ws) {
  const cues = [];
  let cur = [];
  for (const w of ws) {
    if (w.text === '\n' || w.text === '\n\n') { if (cur.length) { cues.push(cur); cur = []; } continue; }
    cur.push(w);
    if (cur.length >= 12 || /[.!?…。！？]$/.test(w.text)) { cues.push(cur); cur = []; }
  }
  if (cur.length) cues.push(cur);
  return cues.map((c, i) => `${i + 1}\n${stamp(c[0].start || 0)} --> ${stamp((c[c.length - 1].end ?? c[c.length - 1].start ?? 0) + 0.5)}\n${wordsToText(c).trim()}`).join('\n\n') + '\n';
}

export default function SpeechToText({ lang = 'en' }) {
  const t = STR[lang] || STR.en;
  const [speechLang, setSpeechLang] = useState(lang === 'zh' ? 'zh-Hans' : lang === 'ru' ? 'ru' : 'en');
  const [status, setStatus] = useState('');
  const [percent, setPercent] = useState(null);
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState('');
  const [words, setWords] = useState([]);
  const [openWords, setOpenWords] = useState([]);
  const workerRef = useRef(null);
  const readyRef = useRef(null);
  const loadedRef = useRef(new Set());
  const micRef = useRef(null);
  const fileDoneRef = useRef(null);

  const ensureWorker = useCallback(() => {
    if (readyRef.current) return readyRef.current;
    readyRef.current = (async () => {
      setStatus(t.loading);
      const pick = async () => {
        const relaxed = await fetchCached('tinyasr-relaxed.wasm').catch(() => null);
        if (relaxed && WebAssembly.validate(relaxed)) return relaxed;
        return fetchCached('tinyasr.wasm');
      };
      const [wasm, vadGz, paraGz] = await Promise.all([
        pick(),
        fetchCached('silero_vad.onnx.gz'),
        fetchCached('tinypar.tpar.gz').catch(() => null),
      ]);
      const vad = await gunzip(vadGz);
      const para = paraGz ? await gunzip(paraGz) : null;
      const worker = new Worker(new URL('./tinyasr-worker.js', import.meta.url), { type: 'module' });
      workerRef.current = worker;
      await new Promise((resolve, reject) => {
        worker.onmessage = ({ data }) => {
          if (data.type === 'ready') resolve();
          else if (data.type === 'events') {
            for (const e of data.ev) {
              if (e.type === 'commit') { setWords((w) => [...w, ...e.words]); setOpenWords([]); }
              else if (e.type === 'open') setOpenWords(e.words || []);
              else if (e.words) setOpenWords(e.words);
            }
          } else if (data.type === 'progress') setPercent(Math.round(data.done * 100));
          else if (data.type === 'filedone') { fileDoneRef.current?.(); }
          else if (data.type === 'loaded') { loadedRef.current.add(data.file); fileDoneRef.current?.(); }
          else if (data.type === 'error') { setError(t.failed); setBusy(false); fileDoneRef.current?.(); }
        };
        worker.onerror = () => reject(new Error('worker'));
        worker.postMessage({ type: 'init', wasm, vad, para }, [wasm, vad, ...(para ? [para] : [])]);
      });
      return worker;
    })();
    return readyRef.current;
  }, [t]);

  const ensureModel = useCallback(async (meta) => {
    const worker = await ensureWorker();
    if (loadedRef.current.has(meta.file)) return worker;
    setStatus(t.downloading(meta.mb));
    const gz = await fetchCached(meta.file + '.gz', (got, total) => {
      if (total) setPercent(Math.round((got / total) * 100));
    });
    setPercent(null);
    setStatus(t.loading);
    const buf = await gunzip(gz);
    await new Promise((resolve) => {
      fileDoneRef.current = resolve;
      worker.postMessage({ type: 'model', file: meta.file, buf }, [buf]);
    });
    return worker;
  }, [ensureWorker, t]);

  const meta = LANGS.find((l) => l.value === speechLang);

  const onFile = async (file) => {
    setError(''); setBusy(true); setWords([]); setOpenWords([]);
    try {
      const ctx = new OfflineAudioContext(1, 1, 16000);
      let decoded;
      try { decoded = await ctx.decodeAudioData(await file.arrayBuffer()); }
      catch { setError(t.noAudio); return; }
      const mono = new Float32Array(decoded.length);
      for (let c = 0; c < decoded.numberOfChannels; c++) {
        const ch = decoded.getChannelData(c);
        for (let i = 0; i < mono.length; i++) mono[i] += ch[i] / decoded.numberOfChannels;
      }
      const worker = await ensureModel(meta);
      setStatus(t.transcribing);
      setPercent(0);
      await new Promise((resolve) => {
        fileDoneRef.current = resolve;
        worker.postMessage({ type: 'file', file: meta.file, lang: speechLang, x: mono }, [mono.buffer]);
      });
      setPercent(null); setStatus('');
    } catch { setError(t.failed); }
    finally { setBusy(false); setPercent(null); }
  };

  const toggleRecord = async () => {
    if (recording) {
      micRef.current?.stop();
      return;
    }
    setError('');
    try {
      const worker = await ensureModel(meta);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext({ sampleRate: 16000 });
      const src = ctx.createMediaStreamSource(stream);
      const proc = ctx.createScriptProcessor(4096, 1, 1);
      setWords([]); setOpenWords([]);
      worker.postMessage({ type: 'start', file: meta.file, lang: speechLang });
      proc.onaudioprocess = (e) => {
        const x = e.inputBuffer.getChannelData(0).slice();
        worker.postMessage({ type: 'audio', x }, [x.buffer]);
      };
      src.connect(proc); proc.connect(ctx.destination);
      micRef.current = {
        stop: () => {
          proc.disconnect(); src.disconnect();
          stream.getTracks().forEach((tr) => tr.stop());
          ctx.close().catch(() => {});
          worker.postMessage({ type: 'stop' });
          setRecording(false); setStatus('');
        },
      };
      setRecording(true); setStatus(t.recording);
    } catch { setError(t.micDenied); }
  };

  useEffect(() => () => { micRef.current?.stop(); workerRef.current?.terminate(); }, []);

  const text = wordsToText([...words, ...openWords]).trim();
  const download = (name, content, type) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };

  return (
    <section style={{ background: '#fff', border: '1px solid #e5eaf2', borderRadius: 18, padding: 22, marginTop: 18 }}>
      <Steps current={text ? 2 : busy || recording ? 1 : 0} items={[{ title: t.step1 }, { title: t.step2 }, { title: t.step3 }]} style={{ marginBottom: 18 }} />
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
        <label style={{ fontWeight: 600 }}>{t.lang}</label>
        <Select value={speechLang} onChange={setSpeechLang} style={{ minWidth: 220 }} disabled={busy || recording}
          options={LANGS.map((l) => ({ value: l.value, label: `${l.label[lang] || l.label.en} · ~${l.mb} MB` }))} />
        <Button type={recording ? 'primary' : 'default'} danger={recording} onClick={toggleRecord} disabled={busy}>
          {recording ? t.stop : `🎙 ${t.record}`}
        </Button>
      </div>
      <UploadDragger accept="audio/*,video/*" kind="audio" disabled={busy || recording} desc={`${t.upload} · ${t.hint}`}
        beforeUpload={(file) => { onFile(file); return false; }} />
      {status && <Alert type="info" showIcon message={status} style={{ marginTop: 14 }} />}
      {percent !== null && <Progress percent={percent} style={{ marginTop: 10 }} />}
      {error && <Alert type="error" showIcon message={error} style={{ marginTop: 14 }} />}
      <div aria-live="polite" style={{ marginTop: 16, minHeight: 140, border: '1px solid #e5eaf2', borderRadius: 12, padding: 16, lineHeight: 1.8, fontSize: 16, whiteSpace: 'pre-wrap', color: text ? '#18233b' : '#8a97ad' }}>
        {text || t.placeholder}
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
        <Button type="primary" disabled={!text} onClick={() => { navigator.clipboard.writeText(text); message.success(t.copied); }}>{t.copy}</Button>
        <Button disabled={!text} onClick={() => download('transcript.txt', text + '\n', 'text/plain;charset=utf-8')}>{t.txt}</Button>
        <Button disabled={!words.length} onClick={() => download('transcript.srt', toSrt(words), 'application/x-subrip;charset=utf-8')}>{t.srt}</Button>
        <Button disabled={!text || busy || recording} onClick={() => { setWords([]); setOpenWords([]); }}>{t.clear}</Button>
      </div>
      <p style={{ color: '#647189', fontSize: 13, marginTop: 14 }}>{t.note}</p>
    </section>
  );
}
