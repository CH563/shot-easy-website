// Shared ffmpeg.wasm loader with visible download progress.
// ffmpeg.wasm only emits progress during exec, not while the core downloads,
// so the core JS and WASM are prefetched with a streaming reader first. That
// gives the UI a real percentage to show instead of a frozen 0% bar, and the
// subsequent worker load reuses the browser cache.

export const FFMPEG_CORE_BASE = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm';
export const FFMPEG_WORKER_URL = '/ffmpeg-worker.js';
export const FFMPEG_LOAD_TIMEOUT = 180000;

export function progressForBytes(received, total, start, end) {
    const from = Math.max(0, Math.min(100, start));
    const to = Math.max(from, Math.min(100, end));
    if (total > 0) return from + (to - from) * Math.min(1, received / total);
    // No Content-Length: approach the end asymptotically as bytes arrive.
    return from + (to - from) * (received / (received + 1024 * 1024));
}

function withTimeout(promise, timeout, message) {
    let timer;
    const timeoutPromise = new Promise((_, reject) => {
        timer = window.setTimeout(() => reject(new Error(message)), timeout);
    });
    return Promise.race([promise, timeoutPromise]).finally(() => window.clearTimeout(timer));
}

async function fetchWithProgress(url, { start, end, onProgress }) {
    const response = await fetch(url, { cache: 'force-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
    const total = Number(response.headers.get('content-length')) || 0;
    if (!response.body?.getReader) {
        await response.arrayBuffer();
        onProgress(end);
        return;
    }
    const reader = response.body.getReader();
    let received = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        received += value?.byteLength || 0;
        onProgress(Math.round(progressForBytes(received, total, start, end)));
    }
    onProgress(end);
}

export async function loadFFmpegWithProgress({ onLog = () => {}, onProgress = () => {}, onExecProgress = () => {} } = {}) {
    onProgress(1);
    onLog('Starting same-origin ffmpeg worker...');
    const [{ FFmpeg }, { fetchFile }] = await Promise.all([
        import('@ffmpeg/ffmpeg'),
        import('@ffmpeg/util'),
    ]);
    const ffmpeg = new FFmpeg();
    ffmpeg.on('log', ({ message }) => {
        if (message) onLog(message);
    });
    ffmpeg.on('progress', ({ progress }) => {
        onExecProgress(Math.min(100, Math.max(0, Math.round(progress * 100))));
    });

    onLog('Downloading ffmpeg-core WebAssembly...');
    try {
        await fetchWithProgress(`${FFMPEG_CORE_BASE}/ffmpeg-core.js`, { start: 2, end: 12, onProgress });
        await fetchWithProgress(`${FFMPEG_CORE_BASE}/ffmpeg-core.wasm`, { start: 12, end: 90, onProgress });
    } catch (error) {
        onLog(`Progress prefetch unavailable (${error instanceof Error ? error.message : String(error)}); loading directly.`);
        onProgress(90);
    }
    onProgress(92);
    onLog('Starting ffmpeg core...');
    await withTimeout(
        ffmpeg.load({
            classWorkerURL: FFMPEG_WORKER_URL,
            coreURL: `${FFMPEG_CORE_BASE}/ffmpeg-core.js`,
            wasmURL: `${FFMPEG_CORE_BASE}/ffmpeg-core.wasm`,
        }),
        FFMPEG_LOAD_TIMEOUT,
        'ffmpeg load timed out. Please check your network and try again.'
    );
    onProgress(100);
    onLog('ffmpeg loaded.');
    return { ffmpeg, fetchFile };
}
