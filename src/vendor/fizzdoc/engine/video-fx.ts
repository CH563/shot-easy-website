// Video FX engine: colour filters, entry/exit transitions, stickers, picture-in-picture (PiP),
// voice-over recording/mix, and voice changer effects — built on WebCodecs via Mediabunny (MPL-2.0).
import {
  ALL_FORMATS,
  AudioSample,
  AudioSampleSink,
  AudioSampleSource,
  BlobSource,
  BufferTarget,
  CanvasSink,
  CanvasSource,
  Input,
  Mp4OutputFormat,
  Output,
  QUALITY_HIGH,
  WebMOutputFormat,
} from 'mediabunny';
import { resamplePcmRate, videoEncoders, VIDEO_AUDIO_BITRATE, VIDEO_AUDIO_RATE } from './video-merge';
import { LocalError, baseName, type Output as ToolOutput } from './local';

export type VideoFilter = 'none' | 'bw' | 'vintage' | 'vivid' | 'warm' | 'cool' | 'cinematic';
export type TransitionKind = 'none' | 'fade' | 'wipe-left' | 'zoom';
export type PipCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export type VoiceEffect = 'none' | 'chipmunk' | 'deep' | 'robot' | 'echo';

export interface StickerOverlay {
  text: string;
  /** Horizontal position in [0, 1]. */
  xNorm: number;
  /** Vertical position in [0, 1]. */
  yNorm: number;
  sizePx: number;
  startSec: number;
  endSec: number;
}

export interface FxVideoInfo {
  width: number;
  height: number;
  duration: number;
  hasAudio: boolean;
  fileSize: number;
}

export interface FxMemoryAssessment {
  ok: boolean;
  warning?: 'vq.memBig' | 'vf.memPip';
  suggestedMaxHeight?: number;
}

export interface PipRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface VideoFxJob {
  filter: VideoFilter;
  transition: TransitionKind;
  transitionSec: number;
  stickers: StickerOverlay[];
  stickerImage?: File | null;
  pipFile?: File | null;
  pipCorner: PipCorner;
  pipScale: number;
  voiceoverFile?: Blob | null;
  voiceEffect: VoiceEffect;
  videoVolume: number;
  voiceoverVolume: number;
  maxHeight?: number;
  onProgress?: (fraction: number) => void;
}

const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);

/** Returns the Canvas 2D filter string for a video colour preset. */
export function filterCss(filter: VideoFilter): string {
  switch (filter) {
    case 'bw':
      return 'grayscale(100%) contrast(112%)';
    case 'vintage':
      return 'sepia(55%) contrast(95%) brightness(103%) saturate(85%)';
    case 'vivid':
      return 'saturate(145%) contrast(108%)';
    case 'warm':
      return 'sepia(22%) saturate(120%) brightness(103%)';
    case 'cool':
      return 'hue-rotate(18deg) saturate(110%) brightness(101%)';
    case 'cinematic':
      return 'contrast(118%) saturate(90%) brightness(95%)';
    default:
      return 'none';
  }
}

/** Computes [0, 1] transition visibility at timeSec for entry and exit transitions. */
export function transitionProgress(timeSec: number, duration: number, transSec: number): number {
  if (!Number.isFinite(duration) || duration <= 0 || transSec <= 0) return 1;
  let p = 1;
  if (timeSec < transSec) p = Math.min(p, Math.max(0, timeSec / transSec));
  if (timeSec > duration - transSec) p = Math.min(p, Math.max(0, (duration - timeSec) / transSec));
  return Math.max(0, Math.min(1, p));
}

/** Computes picture-in-picture overlay rectangle with clean margin inside mainW x mainH. */
export function computePipRect(
  mainW: number,
  mainH: number,
  pipW: number,
  pipH: number,
  corner: PipCorner,
  scaleNorm = 0.28,
): PipRect {
  const s = Math.max(0.12, Math.min(0.5, Number.isFinite(scaleNorm) ? scaleNorm : 0.28));
  const targetW = Math.round(mainW * s);
  const aspect = Math.max(0.25, Math.min(4, pipH / Math.max(1, pipW)));
  const targetH = Math.min(Math.round(mainH * 0.5), Math.round(targetW * aspect));
  const pad = Math.max(12, Math.round(Math.min(mainW, mainH) * 0.03));
  const x = corner.endsWith('right') ? mainW - targetW - pad : pad;
  const y = corner.startsWith('bottom') ? mainH - targetH - pad : pad;
  return { x, y, w: targetW, h: targetH };
}

/**
 * Applies a voice changer DSP effect to a mono Float32Array PCM buffer while preserving length:
 * - chipmunk: pitch-shifted up via looped grain resampling (~1.42x)
 * - deep: pitch-shifted down via grain stretching (~0.74x)
 * - robot: 55 Hz ring modulation
 * - echo: 180 ms feedback delay
 */
export function applyVoiceEffect(pcm: Float32Array, sampleRate: number, effect: VoiceEffect): Float32Array {
  const len = pcm.length;
  if (effect === 'none' || len === 0) return pcm.slice();
  const out = new Float32Array(len);

  if (effect === 'robot') {
    const freq = 55;
    const step = (2 * Math.PI * freq) / Math.max(1, sampleRate);
    for (let i = 0; i < len; i++) {
      out[i] = Math.max(-1, Math.min(1, pcm[i] * Math.sin(i * step) * 1.15));
    }
    return out;
  }

  if (effect === 'echo') {
    const delay = Math.max(1, Math.round(0.18 * Math.max(8000, sampleRate)));
    for (let i = 0; i < len; i++) {
      const prev = i >= delay ? out[i - delay] * 0.45 : 0;
      const v = pcm[i] + prev;
      out[i] = Math.max(-1, Math.min(1, v));
    }
    return out;
  }

  // Granular pitch shift (chipmunk = 1.42, deep = 0.74) preserving clip duration
  const pitch = effect === 'chipmunk' ? 1.42 : 0.74;
  const grain = Math.max(256, Math.round(0.035 * Math.max(8000, sampleRate)));
  for (let start = 0; start < len; start += grain) {
    const end = Math.min(len, start + grain);
    const span = end - start;
    const fade = Math.min(48, Math.floor(span / 4));
    for (let j = 0; j < span; j++) {
      const srcPos = start + ((j * pitch) % Math.max(1, span));
      const lo = Math.min(len - 1, Math.floor(srcPos));
      const hi = Math.min(len - 1, lo + 1);
      const frac = srcPos - lo;
      let v = pcm[lo] * (1 - frac) + pcm[hi] * frac;
      if (fade > 0 && j < fade) v *= j / fade;
      else if (fade > 0 && j >= span - fade) v *= (span - 1 - j) / fade;
      out[start + j] = Math.max(-1, Math.min(1, v));
    }
  }
  return out;
}

/** Flags heavy 1080p or PiP jobs on constrained devices before rendering. */
export function estimateFxMemoryRisk(input: {
  width: number;
  height: number;
  duration: number;
  fileSize: number;
  hasPip?: boolean;
  deviceMemoryGb?: number;
}): FxMemoryAssessment {
  const memGb = input.deviceMemoryGb ?? 4;
  const pixels = Math.max(1, input.width * input.height);
  if (input.fileSize > 250 * 1024 * 1024) {
    return {
      ok: false,
      warning: 'vq.memBig',
      suggestedMaxHeight: 720,
    };
  }
  if (pixels >= 1920 * 1080 && (input.duration >= 90 || (input.hasPip && input.duration >= 45)) && memGb <= 4) {
    return {
      ok: false,
      warning: 'vf.memPip',
      suggestedMaxHeight: 720,
    };
  }
  return { ok: true };
}

const openInput = (blob: Blob) => new Input({ source: new BlobSource(blob), formats: ALL_FORMATS });

export async function inspectFxVideo(file: File): Promise<FxVideoInfo> {
  const input = openInput(file);
  try {
    const vt = await input.getPrimaryVideoTrack();
    if (!vt || !(await vt.canDecode())) throw new LocalError('BAD_VIDEO');
    const at = await input.getPrimaryAudioTrack();
    const duration = await input.computeDuration();
    return {
      width: vt.displayWidth,
      height: vt.displayHeight,
      duration: Number.isFinite(duration) ? duration : 0,
      hasAudio: Boolean(at),
      fileSize: file.size,
    };
  } catch (error) {
    throw error instanceof LocalError ? error : new LocalError('BAD_VIDEO');
  } finally {
    input.dispose();
  }
}

async function decodeStereo(blob: Blob): Promise<{ left: Float32Array; right: Float32Array } | null> {
  const input = openInput(blob);
  try {
    const at = await input.getPrimaryAudioTrack();
    if (!at || !(await at.canDecode())) return null;
    const sink = new AudioSampleSink(at);
    const leftParts: Float32Array[] = [];
    const rightParts: Float32Array[] = [];
    let sr = 48_000;
    for await (const sample of sink.samples()) {
      sr = sample.sampleRate;
      const frames = sample.numberOfFrames;
      const l = new Float32Array(frames);
      sample.copyTo(l, { planeIndex: 0, format: 'f32-planar' });
      const r = new Float32Array(frames);
      if (sample.numberOfChannels > 1) sample.copyTo(r, { planeIndex: 1, format: 'f32-planar' });
      else r.set(l);
      leftParts.push(l);
      rightParts.push(r);
      sample.close();
    }
    const total = leftParts.reduce((s, a) => s + a.length, 0);
    if (!total) return null;
    const left = new Float32Array(total);
    const right = new Float32Array(total);
    let off = 0;
    for (let i = 0; i < leftParts.length; i++) {
      left.set(leftParts[i], off);
      right.set(rightParts[i], off);
      off += leftParts[i].length;
    }
    if (sr === VIDEO_AUDIO_RATE) return { left, right };
    return {
      left: resamplePcmRate(left, sr, VIDEO_AUDIO_RATE),
      right: resamplePcmRate(right, sr, VIDEO_AUDIO_RATE),
    };
  } catch {
    return null;
  } finally {
    input.dispose();
  }
}

/** Renders filters, transitions, stickers, PiP, voice-over, and voice changer into MP4/WebM. */
export async function renderVideoFx(videoFile: File, job: VideoFxJob): Promise<ToolOutput> {
  const info = await inspectFxVideo(videoFile);
  let width = even(info.width);
  let height = even(info.height);
  if (job.maxHeight && height > job.maxHeight) {
    height = even(job.maxHeight);
    width = even((info.width / info.height) * height);
  }

  const wantsAudio =
    (info.hasAudio && job.videoVolume > 0.01) || (Boolean(job.voiceoverFile) && job.voiceoverVolume > 0.01);
  const { mp4, audioCodec } = await videoEncoders(width, height, wantsAudio);

  const target = new BufferTarget();
  const output = new Output({
    format: mp4 ? new Mp4OutputFormat({ fastStart: 'in-memory' }) : new WebMOutputFormat(),
    target,
  });

  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d')!;
  const videoSource = new CanvasSource(canvas, { codec: mp4 ? 'avc' : 'vp9', bitrate: QUALITY_HIGH });
  output.addVideoTrack(videoSource);

  let audioSource: AudioSampleSource | null = null;
  if (audioCodec) {
    audioSource = new AudioSampleSource({ codec: audioCodec, bitrate: VIDEO_AUDIO_BITRATE });
    output.addAudioTrack(audioSource);
  }

  await output.start();

  const mainInput = openInput(videoFile);
  let pipInput: Input | null = null;
  let pipSink: CanvasSink | null = null;
  let pipBitmap: ImageBitmap | null = null;
  let pipMeta = { w: 16, h: 9 };
  let stickerBitmap: ImageBitmap | null = null;

  try {
    if (job.pipFile) {
      if (job.pipFile.type.startsWith('image/')) {
        pipBitmap = await createImageBitmap(job.pipFile);
        pipMeta = { w: pipBitmap.width, h: pipBitmap.height };
      } else {
        pipInput = openInput(job.pipFile);
        const pt = await pipInput.getPrimaryVideoTrack();
        if (pt && (await pt.canDecode())) {
          pipSink = new CanvasSink(pt);
          pipMeta = { w: pt.displayWidth, h: pt.displayHeight };
        }
      }
    }
    if (job.stickerImage) {
      stickerBitmap = await createImageBitmap(job.stickerImage);
    }

    const vt = await mainInput.getPrimaryVideoTrack();
    if (!vt) throw new LocalError('BAD_VIDEO');
    const sink = new CanvasSink(vt);
    const fps = 30;
    const frameStep = 1 / fps;
    const duration = Math.max(0.1, info.duration);
    const frameCount = Math.max(1, Math.floor(duration * fps));
    const css = filterCss(job.filter);
    const pipRect = computePipRect(width, height, pipMeta.w, pipMeta.h, job.pipCorner, job.pipScale);

    const timestamps = Array.from({ length: frameCount }, (_, f) => f * frameStep);
    const pipIter = pipSink ? pipSink.canvasesAtTimestamps(timestamps) : null;
    let f = 0;
    for await (const wrapped of sink.canvasesAtTimestamps(timestamps)) {
      const ts = timestamps[f++] ?? duration;
      if (!wrapped) continue;

      ctx.save();
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, width, height);

      const tp = transitionProgress(ts, duration, job.transitionSec);
      ctx.filter = css;
      if (job.transition === 'wipe-left' && tp < 0.999) {
        ctx.beginPath();
        ctx.rect(0, 0, Math.round(width * tp), height);
        ctx.clip();
      } else if (job.transition === 'zoom' && tp < 0.999) {
        const z = 0.7 + 0.3 * tp;
        ctx.translate(width / 2, height / 2);
        ctx.scale(z, z);
        ctx.translate(-width / 2, -height / 2);
      }
      ctx.drawImage(wrapped.canvas, 0, 0, width, height);
      ctx.restore();

      // Picture-in-Picture overlay
      if (pipBitmap) {
        ctx.drawImage(pipBitmap, pipRect.x, pipRect.y, pipRect.w, pipRect.h);
      } else if (pipIter) {
        const nextPip = await pipIter.next();
        if (!nextPip.done && nextPip.value) {
          ctx.drawImage(nextPip.value.canvas, pipRect.x, pipRect.y, pipRect.w, pipRect.h);
        }
      }

      // Uploaded PNG sticker
      if (stickerBitmap) {
        const sw = Math.round(width * 0.2);
        const sh = Math.round((stickerBitmap.height / Math.max(1, stickerBitmap.width)) * sw);
        ctx.drawImage(stickerBitmap, Math.round(width * 0.75 - sw / 2), Math.round(height * 0.18 - sh / 2), sw, sh);
      }

      // Emoji / text stickers
      for (const st of job.stickers) {
        if (!st.text.trim() || ts < st.startSec || ts > st.endSec) continue;
        const size = Math.max(18, Math.round(st.sizePx * (width / 720)));
        ctx.save();
        ctx.font = `${size}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const text = st.text.trim();
        const maxWidth = width * 0.9;
        const margin = (width - maxWidth) / 2 + Math.min(ctx.measureText(text).width, maxWidth) / 2;
        const x = Math.max(margin, Math.min(width - margin, Math.round(width * st.xNorm)));
        const y = Math.round(height * st.yNorm);
        // Set both colours explicitly. A fade on the preceding frame leaves
        // a near-transparent fill on the canvas.
        ctx.lineJoin = 'round';
        ctx.lineWidth = Math.max(2, size * 0.12);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillStyle = '#fff';
        ctx.strokeText(text, x, y, maxWidth);
        ctx.fillText(text, x, y, maxWidth);
        ctx.restore();
      }

      // Fade transition overlay
      if (job.transition === 'fade' && tp < 0.999) {
        ctx.fillStyle = `rgba(0, 0, 0, ${(1 - tp).toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
      }

      await videoSource.add(ts, frameStep);
      job.onProgress?.(Math.min(0.8, (f / frameCount) * 0.8));
    }

    if (audioSource) {
      const base = info.hasAudio && job.videoVolume > 0.01 ? await decodeStereo(videoFile) : null;
      const vo = job.voiceoverFile && job.voiceoverVolume > 0.01 ? await decodeStereo(job.voiceoverFile) : null;
      if (job.voiceoverFile && job.voiceoverVolume > 0.01 && !vo) throw new LocalError('NO_AUDIO_TRACK');
      const sr = VIDEO_AUDIO_RATE;
      const total = Math.round(duration * sr);
      const left = new Float32Array(total);
      const right = new Float32Array(total);

      const baseL = base ? (vo ? base.left : applyVoiceEffect(base.left, sr, job.voiceEffect)) : null;
      const baseR = base ? (vo ? base.right : applyVoiceEffect(base.right, sr, job.voiceEffect)) : null;
      const voL = vo ? applyVoiceEffect(vo.left, sr, job.voiceEffect) : null;
      const voR = vo ? applyVoiceEffect(vo.right, sr, job.voiceEffect) : null;

      const softClip = (v: number) =>
        v > 0.9 ? 0.9 + 0.1 * Math.tanh((v - 0.9) * 10) : v < -0.9 ? -0.9 - 0.1 * Math.tanh((-v - 0.9) * 10) : v;
      for (let i = 0; i < total; i++) {
        const l = (baseL && i < baseL.length ? baseL[i] * job.videoVolume : 0) + (voL && i < voL.length ? voL[i] * job.voiceoverVolume : 0);
        const r = (baseR && i < baseR.length ? baseR[i] * job.videoVolume : 0) + (voR && i < voR.length ? voR[i] * job.voiceoverVolume : 0);
        left[i] = softClip(l);
        right[i] = softClip(r);
      }

      const chunkFrames = 4096;
      for (let pos = 0; pos < total; pos += chunkFrames) {
        const len = Math.min(chunkFrames, total - pos);
        const planar = new Float32Array(len * 2);
        planar.set(left.subarray(pos, pos + len), 0);
        planar.set(right.subarray(pos, pos + len), len);
        const sample = new AudioSample({
          data: planar,
          format: 'f32-planar',
          numberOfChannels: 2,
          numberOfFrames: len,
          sampleRate: sr,
          timestamp: pos / sr,
        });
        try {
          await audioSource.add(sample);
        } finally {
          sample.close();
        }
      }
    }

    job.onProgress?.(0.95);
    await output.finalize();
    job.onProgress?.(1);

    const ext = mp4 ? 'mp4' : 'webm';
    const blob = new Blob([target.buffer!], { type: mp4 ? 'video/mp4' : 'video/webm' });
    const mb = (blob.size / (1024 * 1024)).toFixed(2);
    const parts = [`${width}×${height}`, `${duration.toFixed(1)}s`, `${mb} MB`];
    if (job.filter !== 'none') parts.push(job.filter);
    if (job.transition !== 'none') parts.push(job.transition);
    if (job.pipFile) parts.push('PiP');
    if (job.voiceoverFile) parts.push('voice-over');
    if (job.voiceEffect !== 'none') parts.push(`${job.voiceEffect} voice`);
    return {
      blob,
      name: `${baseName(videoFile)}-fx.${ext}`,
      summary: parts.join(' · '),
    };
  } finally {
    mainInput.dispose();
    pipInput?.dispose();
    pipBitmap?.close();
    stickerBitmap?.close();
  }
}
