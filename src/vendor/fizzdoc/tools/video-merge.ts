// Video Merge, Speed, Reverse & Reels/Shorts Aspect Editor UI.
import {
  estimateMergeMemoryRisk,
  inspectClips,
  mergeAndTransformVideos,
  type AspectPreset,
  type FitMode,
} from '../engine/video-merge';
import type { Output } from '../engine/local';

import { t } from '../i18n';
import { bringIntoView, element as el } from './editor-ui';

export async function openVideoMerge(initialFiles: File[], root: HTMLElement, preset: Record<string, string> = {}) {
  let currentFiles = [...initialFiles];
  const wrap = el('div', 'video-merge');
  const metaLine = el('p', 'hint');
  const warningLine = el('p', 'status');
  warningLine.setAttribute('role', 'status');
  warningLine.hidden = true;

  const controls = el('div', 'options');

  const aspectLabel = el('label', '', t('vm.aspect'));
  const aspectSelect = el('select');
  const defaultAspect = (preset.aspect as AspectPreset) || 'original';
  for (const [val, label] of [
    ['original', t('vm.original')],
    ['9:16', t('vm.reels')],
    ['1:1', t('vm.square')],
    ['4:5', t('vm.portrait')],
    ['16:9', t('vm.wide')],
  ] as const) {
    aspectSelect.append(Object.assign(el('option', '', label), { value: val, selected: val === defaultAspect }));
  }
  aspectLabel.append(aspectSelect);

  const fitLabel = el('label', '', t('vm.fit'));
  const fitSelect = el('select');
  for (const [val, label] of [
    ['crop', t('vm.crop')],
    ['pad', t('vm.pad')],
  ] as const) {
    fitSelect.append(Object.assign(el('option', '', label), { value: val }));
  }
  fitLabel.append(fitSelect);

  const padLabel = el('label', '', t('vm.padColor'));
  const padInput = Object.assign(el('input'), { type: 'color', value: '#000000' });
  padLabel.append(padInput);

  const speedLabel = el('label', '', t('vm.speed'));
  const speedSelect = el('select');
  for (const [val, label] of [
    ['0.25', '0.25×'],
    ['0.5', '0.5×'],
    ['0.75', '0.75×'],
    ['1', t('vm.normal')],
    ['1.25', '1.25×'],
    ['1.5', '1.5×'],
    ['2', '2×'],
    ['4', '4×'],
  ] as const) {
    speedSelect.append(Object.assign(el('option', '', label), { value: val, selected: val === '1' }));
  }
  speedLabel.append(speedSelect);

  const reverseLabel = el('label', 'check');
  const reverseInput = Object.assign(el('input'), { type: 'checkbox' });
  reverseLabel.append(reverseInput, ` ${t('vm.reverse')}`);

  const muteLabel = el('label', 'check');
  const muteInput = Object.assign(el('input'), { type: 'checkbox' });
  muteLabel.append(muteInput, ` ${t('vq.mute')}`);

  const capLabel = el('label', '', t('vq.cap'));
  const capSelect = el('select');
  for (const [val, label] of [
    ['0', t('pe.original')],
    ['720', t('vq.cap720')],
    ['480', t('vq.cap480')],
  ] as const) {
    capSelect.append(Object.assign(el('option', '', label), { value: val }));
  }
  capLabel.append(capSelect);

  controls.append(aspectLabel, fitLabel, padLabel, speedLabel, reverseLabel, muteLabel, capLabel);
  wrap.append(metaLine, warningLine, controls);
  root.replaceChildren(wrap);
  bringIntoView(root);

  const syncPadVisibility = () => {
    padLabel.hidden = fitSelect.value !== 'pad';
  };
  fitSelect.onchange = syncPadVisibility;
  syncPadVisibility();

  const refreshMeta = async () => {
    if (!currentFiles.length) return;
    try {
      const metas = await inspectClips(currentFiles);
      const totalDur = metas.reduce((s, m) => s + m.duration, 0);
      const totalMb = (metas.reduce((s, m) => s + m.fileSize, 0) / (1024 * 1024)).toFixed(2);
      metaLine.textContent = t('vm.meta', { n: metas.length, s: totalDur.toFixed(1), mb: totalMb });
      const deviceMemoryGb = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
      const risk = estimateMergeMemoryRisk({ clips: metas, reverse: reverseInput.checked, deviceMemoryGb });
      if (!risk.ok && risk.warning) {
        warningLine.textContent = t(risk.warning);
        warningLine.hidden = false;
        if (risk.suggestedMaxHeight && capSelect.value === '0') {
          capSelect.value = String(risk.suggestedMaxHeight);
        }
      } else {
        warningLine.hidden = true;
      }
    } catch {
      metaLine.textContent = '';
    }
  };

  reverseInput.onchange = () => void refreshMeta();
  await refreshMeta();

  return {
    async save(_options: Record<string, string>, onProgress: (fraction: number) => void): Promise<Output> {
      return mergeAndTransformVideos(currentFiles, {
        aspect: aspectSelect.value as AspectPreset,
        fit: fitSelect.value as FitMode,
        padColor: padInput.value,
        speed: Number(speedSelect.value),
        reverse: reverseInput.checked,
        mute: muteInput.checked,
        maxHeight: Number(capSelect.value) || undefined,
        onProgress,
      });
    },
    update(files: File[]) {
      currentFiles = [...files];
      void refreshMeta();
    },
    destroy() {
      root.innerHTML = '';
    },
  };
}
