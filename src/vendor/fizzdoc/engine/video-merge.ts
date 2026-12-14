// Video merge, speed change, reverse playback, and Reels/Shorts aspect framing (9:16, 1:1, 4:5, 16:9)
// built on WebCodecs via Mediabunny (MPL-2.0). Everything runs locally on the device.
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
  canEncodeAudio,
  canEncodeVideo,
} from 'mediabunny';
import { LocalError, baseName, type Output as ToolOutput } from './local';

export type AspectPreset = 'original' | '9:16' | '1:1' | '4:5' | '16:9';
export type FitMode = 'crop' | 'pad';

export interface ClipMeta {
  width: number;
  height: number;
  duration: number;
  hasAudio: boolean;
  fileSize: number;
}

export interface MergeMemoryAssessment {
  ok: boolean;
  /** Which warning to show (a key in src/i18n.ts). */
  warning?: 'vm.memReverse' | 'vm.memBig' | 'vm.memLong';
  suggestedMaxHeight?: number;
}

export interface DrawRect {
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

export interface VideoMergeJob {
  aspect: AspectPreset;
  fit: FitMode;
  padColor?: string;
  /** Playback speed multiplier (0.25 to 4). */
  speed?: number;
  /** Reverse video frames and audio playback. */
  reverse?: boolean;
  mute?: boolean;
  /** Optional cap on output height (e.g. 720 or 480) to protect phone memory. */
  maxHeight?: number;
  onProgress?: (fraction: number) => void;
}

/** Video dimensions must be even for H.264 / VP9 encoders. */
const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);

/** Clamps playback speed to [0.25, 4]. */
export function clampSpeed(speed = 1): number {
  if (!Number.isFinite(speed) || speed <= 0) return 1;
  return Math.max(0.25, Math.min(4, speed));
}

/** Resolves even output canvas dimensions for a chosen aspect preset and optional height cap. */
export function resolveCanvasSize(
  srcW: number,
  srcH: number,
  aspect: AspectPreset,
  maxHeight?: number,
): { width: number; height: number } {
  let w = Math.max(2, srcW);
  let h = Math.max(2, srcH);
  if (aspect === '9:16') {
    w = 1080;
    h = 1920;
  } else if (aspect === '1:1') {
    w = 1080;
    h = 1080;
  } else if (aspect === '4:5') {
    w = 1080;
    h = 1350;
  } else if (aspect === '16:9') {
    w = 1920;
    h = 1080;
  }
  if (maxHeight && h > maxHeight) {
    const scale = maxHeight / h;
    h = maxHeight;
    w = w * scale;
  }
  return { width: even(w), height: even(h) };
}

/** Computes draw rectangle for framing src (srcW x srcH) into dst (dstW x dstH) via crop or pad. */
export function computeDrawRect(
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
  fit: FitMode,
): DrawRect {
  const safeSrcW = Math.max(1, srcW);
  const safeSrcH = Math.max(1, srcH);
  const scale = fit === 'crop' ? Math.max(dstW / safeSrcW, dstH / safeSrcH) : Math.min(dstW / safeSrcW, dstH / safeSrcH);
  const dw = safeSrcW * scale;
  const dh = safeSrcH * scale;
  return {
    dx: (dstW - dw) / 2,
    dy: (dstH - dh) / 2,
    dw,
    dh,
  };
}

/**
 * Checks whether merging/reversing the selected clips risks crashing a mobile browser.
 * Reversing buffers frames in memory, so it enforces a tighter cap (~20s / 720p).
 */
export function estimateMergeMemoryRisk(input: {
  clips: ClipMeta[];
  reverse?: boolean;
  deviceMemoryGb?: number;
}): MergeMemoryAssessment {
  const memGb = input.deviceMemoryGb ?? 4;
  const totalDuration = input.clips.reduce((sum, c) => sum + c.duration, 0);
  const totalBytes = input.clips.reduce((sum, c) => sum + c.fileSize, 0);
  const maxPixels = input.clips.reduce((m, c) => Math.max(m, c.width * c.height), 0);

  if (input.reverse && (totalDuration > 20 || maxPixels >= 1920 * 1080)) {
    return {
      ok: false,
      warning: 'vm.memReverse',
      suggestedMaxHeight: 720,
    };
  }
  if (totalBytes > 250 * 1024 * 1024) {
    return {
      ok: false,
      warning: 'vm.memBig',
      suggestedMaxHeight: 720,
    };
  }
  if (maxPixels >= 1920 * 1080 && totalDuration >= 90 && memGb <= 4) {
    return {
      ok: false,
      warning: 'vm.memLong',
      suggestedMaxHeight: 720,
    };
  }
  return { ok: true };
}

// WebCodecs can reject stereo AAC at 128 kbps for low-rate sources such as
// 16 kHz speech. Probe the exact settings that both video editors will encode.
export const VIDEO_AUDIO_RATE = 48_000;
export const VIDEO_AUDIO_BITRATE = 128_000;

export async function videoEncoders(width: number, height: number, audio: boolean) {
  const options = { sampleRate: VIDEO_AUDIO_RATE, numberOfChannels: 2, bitrate: VIDEO_AUDIO_BITRATE };
  if (await canEncodeVideo('avc', { width, height }) && (!audio || await canEncodeAudio('aac', options))) {
    return { mp4: true, audioCodec: audio ? 'aac' as const : null };
  }
  if (await canEncodeVideo('vp9', { width, height }) && (!audio || await canEncodeAudio('opus', options))) {
    return { mp4: false, audioCodec: audio ? 'opus' as const : null };
  }
  throw new LocalError('NO_VIDEO_ENCODER');
}

/** Linearly resamples mono PCM from one sample rate to another (e.g. 44.1 kHz -> 48 kHz). */
export function resamplePcmRate(samples: Float32Array, fromRate: number, toRate: number): Float32Array {
  if (!samples.length || fromRate <= 0 || toRate <= 0 || fromRate === toRate) return samples.slice();
  const ratio = fromRate / toRate;
  const outLen = Math.max(1, Math.round(samples.length / ratio));
  const out = new Float32Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const pos = i * ratio;
    const lo = Math.min(samples.length - 1, Math.floor(pos));
    const hi = Math.min(samples.length - 1, lo + 1);
    const frac = pos - lo;
    out[i] = samples[lo] * (1 - frac) + samples[hi] * frac;
  }
  return out;
}

/** Reverses a mono Float32Array PCM buffer cleanly. */
export function reversePcmChannel(samples: Float32Array): Float32Array {
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) out[i] = samples[samples.length - 1 - i];
  return out;
}

/** Linearly resamples a mono Float32Array PCM channel for a speed multiplier (e.g. 2x = half length). */
export function resamplePcmForSpeed(samples: Float32Array, speed: number): Float32Array {
  const s = clampSpeed(speed);
  if (Math.abs(s - 1) < 1e-4 || samples.length === 0) return samples.slice();
  const outLen = Math.max(1, Math.round(samples.length / s));
  const out = new Float32Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const pos = i * s;
    const lo = Math.min(samples.length - 1, Math.floor(pos));
    const hi = Math.min(samples.length - 1, lo + 1);
    const frac = pos - lo;
    out[i] = samples[lo] * (1 - frac) + samples[hi] * frac;
  }
  return out;
}

const openInput = (file: File) => new Input({ source: new BlobSource(file), formats: ALL_FORMATS });

/** Inspects a list of video files for resolution, duration, and audio presence. */
export async function inspectClips(files: File[]): Promise<ClipMeta[]> {
  const out: ClipMeta[] = [];
  for (const file of files) {
    const input = openInput(file);
    try {
      const vt = await input.getPrimaryVideoTrack();
      if (!vt || !(await vt.canDecode())) throw new LocalError('BAD_VIDEO');
      const at = await input.getPrimaryAudioTrack();
      const duration = await input.computeDuration();
      out.push({
        width: vt.displayWidth,
        height: vt.displayHeight,
        duration: Number.isFinite(duration) ? duration : 0,
        hasAudio: Boolean(at),
        fileSize: file.size,
      });
    } catch (error) {
      throw error instanceof LocalError ? error : new LocalError('BAD_VIDEO');
    } finally {
      input.dispose();
    }
  }
  return out;
}

/**
 * Merges one or more video clips with optional speed change, reverse playback,
 * and Reels/Shorts aspect framing (9:16, 1:1, 4:5, 16:9).
 */
export async function mergeAndTransformVideos(files: File[], job: VideoMergeJob): Promise<ToolOutput> {
  if (!files.length) throw new LocalError('BAD_VIDEO');
  const metas = await inspectClips(files);
  const speed = clampSpeed(job.speed ?? 1);
  const { width, height } = resolveCanvasSize(metas[0].width, metas[0].height, job.aspect, job.maxHeight);

  const anyAudio = !job.mute && metas.some((m) => m.hasAudio);
  const { mp4, audioCodec } = await videoEncoders(width, height, anyAudio);

  const target = new BufferTarget();
  const output = new Output({
    format: mp4 ? new Mp4OutputFormat({ fastStart: 'in-memory' }) : new WebMOutputFormat(),
    target,
  });

  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d')!;
  const videoSource = new CanvasSource(canvas, {
    codec: mp4 ? 'avc' : 'vp9',
    bitrate: QUALITY_HIGH,
  });
  output.addVideoTrack(videoSource);

  let audioSource: AudioSampleSource | null = null;
  if (audioCodec) {
    audioSource = new AudioSampleSource({ codec: audioCodec, bitrate: VIDEO_AUDIO_BITRATE });
    output.addAudioTrack(audioSource);
  }

  await output.start();

  const totalInputDuration = Math.max(0.1, metas.reduce((s, m) => s + m.duration, 0));
  const fps = 30;
  const frameStep = 1 / fps;
  let timelineSec = 0;

  // Reverse mode holds frames in memory; reject > 20s upfront instead of silently desyncing audio/video.
  const maxReverseFrames = 600;
  if (job.reverse && Math.floor((totalInputDuration / speed) * fps) > maxReverseFrames) {
    throw new LocalError('VIDEO_TOO_LONG');
  }
  const reversedBitmaps: ImageBitmap[] = [];
  // One entry per clip, so a clip without sound gets silence and the clips after it stay in sync.
  const audioChunks: { left: Float32Array; right: Float32Array; sampleRate: number; seconds: number }[] = [];

  try {
    for (let idx = 0; idx < files.length; idx++) {
      const file = files[idx];
      const meta = metas[idx];
      const input = openInput(file);
      try {
        const vt = await input.getPrimaryVideoTrack();
        if (!vt) continue;
        const sink = new CanvasSink(vt);
        const rect = computeDrawRect(meta.width, meta.height, width, height, job.fit);
        const clipOutDur = meta.duration / speed;
        const frameCount = Math.max(1, Math.floor(clipOutDur * fps));

        const timestamps = Array.from({ length: frameCount }, (_, f) => Math.min(meta.duration, f * frameStep * speed));
        let f = 0;
        for await (const wrapped of sink.canvasesAtTimestamps(timestamps)) {
          const srcTime = timestamps[f++] ?? meta.duration;
          if (!wrapped) continue;
          ctx.fillStyle = job.padColor || '#000000';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(wrapped.canvas, rect.dx, rect.dy, rect.dw, rect.dh);

          if (job.reverse) {
            reversedBitmaps.push(await createImageBitmap(canvas));
          } else {
            await videoSource.add(timelineSec, frameStep);
            timelineSec += frameStep;
          }
          const doneDur = metas.slice(0, idx).reduce((s, m) => s + m.duration, 0) + srcTime;
          job.onProgress?.(Math.min(0.85, (doneDur / totalInputDuration) * 0.85));
        }

        // Collect audio if enabled
        const clipSeconds = frameCount / fps;
        let collected = false;
        if (audioSource && meta.hasAudio) {
          const at = await input.getPrimaryAudioTrack();
          if (at && (await at.canDecode())) {
            const aSink = new AudioSampleSink(at);
            const leftParts: Float32Array[] = [];
            const rightParts: Float32Array[] = [];
            let sr = 48_000;
            for await (const sample of aSink.samples()) {
              sr = sample.sampleRate;
              const frames = sample.numberOfFrames;
              const l = new Float32Array(frames);
              sample.copyTo(l, { planeIndex: 0, format: 'f32-planar' });
              const r = new Float32Array(frames);
              if (sample.numberOfChannels > 1) {
                sample.copyTo(r, { planeIndex: 1, format: 'f32-planar' });
              } else {
                r.set(l);
              }
              leftParts.push(l);
              rightParts.push(r);
              sample.close();
            }
            const totalSamples = leftParts.reduce((s, a) => s + a.length, 0);
            if (totalSamples > 0) {
              const left = new Float32Array(totalSamples);
              const right = new Float32Array(totalSamples);
              let off = 0;
              for (let k = 0; k < leftParts.length; k++) {
                left.set(leftParts[k], off);
                right.set(rightParts[k], off);
                off += leftParts[k].length;
              }
              audioChunks.push({
                left: resamplePcmForSpeed(left, speed),
                right: resamplePcmForSpeed(right, speed),
                sampleRate: sr,
                seconds: clipSeconds,
              });
              collected = true;
            }
          }
        }
        if (audioSource && !collected) audioChunks.push({ left: new Float32Array(0), right: new Float32Array(0), sampleRate: 0, seconds: clipSeconds });
      } finally {
        input.dispose();
      }
    }

    if (job.reverse) {
      for (let i = reversedBitmaps.length - 1; i >= 0; i--) {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(reversedBitmaps[i], 0, 0);
        await videoSource.add(timelineSec, frameStep);
        timelineSec += frameStep;
        reversedBitmaps[i].close();
      }
      reversedBitmaps.length = 0;
    }

    if (audioSource && audioChunks.some((c) => c.sampleRate)) {
      const sr = VIDEO_AUDIO_RATE;
      // Same rate for every clip, and exactly as long as the clip's video (silence where there was none).
      const normalized = audioChunks.map((c) => {
        const length = Math.round(c.seconds * sr);
        const fit = (pcm: Float32Array) => {
          const out = new Float32Array(length);
          const resampled = c.sampleRate && c.sampleRate !== sr ? resamplePcmRate(pcm, c.sampleRate, sr) : pcm;
          out.set(resampled.subarray(0, length));
          return out;
        };
        return { left: fit(c.left), right: fit(c.right) };
      });
      const totalLen = normalized.reduce((s, c) => s + c.left.length, 0);
      let left: Float32Array = new Float32Array(totalLen);
      let right: Float32Array = new Float32Array(totalLen);
      let off = 0;
      for (const c of normalized) {
        left.set(c.left, off);
        right.set(c.right, off);
        off += c.left.length;
      }
      if (job.reverse) {
        left = reversePcmChannel(left);
        right = reversePcmChannel(right);
      }
      const chunkFrames = 4096;
      for (let pos = 0; pos < left.length; pos += chunkFrames) {
        const len = Math.min(chunkFrames, left.length - pos);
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
    const parts = [
      `${files.length} ${files.length === 1 ? 'clip' : 'clips'}`,
      `${width}×${height}`,
      `${timelineSec.toFixed(1)}s`,
      `${mb} MB`,
    ];
    if (Math.abs(speed - 1) >= 0.01) parts.push(`${speed}× speed`);
    if (job.reverse) parts.push('reversed');
    return {
      blob,
      name: `${baseName(files[0])}-${files.length > 1 ? 'merged' : 'reframed'}.${ext}`,
      summary: parts.join(' · '),
    };
  } finally {
    for (const bmp of reversedBitmaps) bmp.close();
  }
}
