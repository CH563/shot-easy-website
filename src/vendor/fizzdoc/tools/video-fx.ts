// Video FX UI: filters, transitions, stickers, picture-in-picture, voice-over recorder, and voice changer.
import {
  estimateFxMemoryRisk,
  inspectFxVideo,
  renderVideoFx,
  type PipCorner,
  type TransitionKind,
  type VideoFilter,
  type VoiceEffect,
} from '../engine/video-fx';
import type { Output } from '../engine/local';

import { t } from '../i18n';
import { bringIntoView, element as el } from './editor-ui';

export async function openVideoFx(file: File, root: HTMLElement) {
  const previewUrl = URL.createObjectURL(file);
  const info = await inspectFxVideo(file);
  const deviceMemoryGb = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const risk = estimateFxMemoryRisk({ ...info, deviceMemoryGb });

  const wrap = el('div', 'video-fx');
  const video = Object.assign(el('video'), { src: previewUrl, controls: true, playsInline: true });
  video.style.width = '100%';
  video.style.maxHeight = '340px';
  video.style.borderRadius = '10px';
  video.style.background = '#000';

  const mb = (info.fileSize / (1024 * 1024)).toFixed(2);
  const meta = el('p', 'hint', `${info.width} × ${info.height} · ${info.duration.toFixed(1)} s · ${mb} MB`);
  const status = el('p', 'status');
  status.setAttribute('role', 'status');
  if (!risk.ok && risk.warning) status.textContent = t(risk.warning);
  wrap.append(video, meta, status);

  const controls = el('div', 'options');

  // Filter
  const filterLabel = el('label', '', t('vf.filter'));
  const filterSelect = el('select');
  for (const [v, l] of [
    ['none', t('vq.rotNone')],
    ['bw', t('vf.bw')],
    ['vintage', t('vf.vintage')],
    ['vivid', t('vf.vivid')],
    ['warm', t('vf.warm')],
    ['cool', t('vf.cool')],
    ['cinematic', t('vf.cinematic')],
  ] as const) {
    filterSelect.append(Object.assign(el('option', '', l), { value: v }));
  }
  filterLabel.append(filterSelect);

  // Transition
  const transLabel = el('label', '', t('vf.transition'));
  const transSelect = el('select');
  for (const [v, l] of [
    ['none', t('vq.rotNone')],
    ['fade', t('vf.fade')],
    ['wipe-left', t('vf.wipe')],
    ['zoom', t('pe.zoom')],
  ] as const) {
    transSelect.append(Object.assign(el('option', '', l), { value: v }));
  }
  transLabel.append(transSelect);

  const transSecLabel = el('label', '', t('vf.transitionLength'));
  const transSecInput = Object.assign(el('input'), { type: 'number', min: '0', max: '5', step: '0.2', value: '0.8' });
  transSecLabel.append(transSecInput);

  // Sticker (emoji/text + optional PNG)
  const stickerLabel = el('label', '', t('vf.sticker'));
  const stickerInput = Object.assign(el('input'), { type: 'text', placeholder: '🔥' });
  stickerLabel.append(stickerInput);

  let stickerImage: File | null = null;
  const stickerImgLabel = el('label', '', t('vf.stickerImage'));
  const stickerImgInput = Object.assign(el('input'), { type: 'file', accept: 'image/*' });
  stickerImgInput.onchange = () => (stickerImage = stickerImgInput.files?.[0] ?? null);
  stickerImgLabel.append(stickerImgInput);

  // Picture-in-Picture
  let pipFile: File | null = null;
  const pipLabel = el('label', '', t('vf.pip'));
  const pipInput = Object.assign(el('input'), { type: 'file', accept: 'video/*,image/*' });
  pipInput.onchange = () => (pipFile = pipInput.files?.[0] ?? null);
  pipLabel.append(pipInput);

  const pipCornerLabel = el('label', '', t('vf.pipCorner'));
  const pipCornerSelect = el('select');
  for (const [v, l] of [
    ['bottom-right', t('vf.bottomRight')],
    ['bottom-left', t('vf.bottomLeft')],
    ['top-right', t('vf.topRight')],
    ['top-left', t('vf.topLeft')],
  ] as const) {
    pipCornerSelect.append(Object.assign(el('option', '', l), { value: v }));
  }
  pipCornerLabel.append(pipCornerSelect);

  // Voice-over (record or upload) + Voice changer
  let voiceoverBlob: Blob | null = null;
  let recorder: MediaRecorder | null = null;
  let recStream: MediaStream | null = null;

  const recActions = el('div', 'actions');
  const recBtn = Object.assign(el('button', 'button', t('vf.record')), { type: 'button' as const });
  const stopRecBtn = Object.assign(el('button', 'button', t('vf.stop')), { type: 'button' as const });
  stopRecBtn.hidden = true;
  recActions.append(recBtn, stopRecBtn);

  recBtn.onclick = async () => {
    try {
      recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      recorder = new MediaRecorder(recStream);
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      recorder.onstop = () => {
        voiceoverBlob = new Blob(chunks, { type: recorder?.mimeType || 'audio/webm' });
        recStream?.getTracks().forEach((t) => t.stop());
        recStream = null;
        recBtn.hidden = false;
        stopRecBtn.hidden = true;
        status.textContent = t('vf.recorded');
      };
      recorder.start();
      recBtn.hidden = true;
      stopRecBtn.hidden = false;
      status.textContent = t('vf.recording');
    } catch {
      status.textContent = t('vf.noMic');
    }
  };
  stopRecBtn.onclick = () => recorder?.stop();

  const voFileLabel = el('label', '', t('vf.voiceFile'));
  const voFileInput = Object.assign(el('input'), { type: 'file', accept: 'audio/*' });
  voFileInput.onchange = () => {
    voiceoverBlob = voFileInput.files?.[0] ?? null;
  };
  voFileLabel.append(voFileInput);

  const voiceFxLabel = el('label', '', t('vf.voice'));
  const voiceFxSelect = el('select');
  for (const [v, l] of [
    ['none', t('vf.natural')],
    ['chipmunk', t('vf.high')],
    ['deep', t('vf.deep')],
    ['robot', t('vf.robot')],
    ['echo', t('vf.echo')],
  ] as const) {
    voiceFxSelect.append(Object.assign(el('option', '', l), { value: v }));
  }
  voiceFxLabel.append(voiceFxSelect);

  const capLabel = el('label', '', t('vq.cap'));
  const capSelect = el('select');
  for (const [val, label] of [
    ['0', t('pe.original')],
    ['720', t('vq.cap720')],
    ['480', t('vq.cap480')],
  ] as const) {
    capSelect.append(Object.assign(el('option', '', label), { value: val, selected: !risk.ok && risk.suggestedMaxHeight === Number(val) }));
  }
  capLabel.append(capSelect);

  const muteOrigLabel = el('label', 'check');
  const muteOrigInput = Object.assign(el('input'), { type: 'checkbox' });
  muteOrigLabel.append(muteOrigInput, ` ${t('vf.muteOriginal')}`);

  controls.append(
    filterLabel,
    transLabel,
    transSecLabel,
    stickerLabel,
    stickerImgLabel,
    pipLabel,
    pipCornerLabel,
    voFileLabel,
    voiceFxLabel,
    muteOrigLabel,
    capLabel,
  );
  wrap.append(recActions, controls);
  root.replaceChildren(wrap);
  bringIntoView(root);

  return {
    async save(_options: Record<string, string>, onProgress: (fraction: number) => void): Promise<Output> {
      return renderVideoFx(file, {
        filter: filterSelect.value as VideoFilter,
        transition: transSelect.value as TransitionKind,
        transitionSec: Math.max(0, Number(transSecInput.value) || 0),
        stickers: stickerInput.value.trim()
          ? [{ text: stickerInput.value.trim(), xNorm: 0.82, yNorm: 0.16, sizePx: 52, startSec: 0, endSec: info.duration }]
          : [],
        stickerImage,
        pipFile,
        pipCorner: pipCornerSelect.value as PipCorner,
        pipScale: 0.28,
        voiceoverFile: voiceoverBlob,
        voiceEffect: voiceFxSelect.value as VoiceEffect,
        videoVolume: muteOrigInput.checked ? 0 : 1,
        voiceoverVolume: 1,
        maxHeight: Number(capSelect.value) || undefined,
        onProgress,
      });
    },
    destroy() {
      root.innerHTML = '';
      URL.revokeObjectURL(previewUrl);
      recStream?.getTracks().forEach((t) => t.stop());
    },
  };
}
