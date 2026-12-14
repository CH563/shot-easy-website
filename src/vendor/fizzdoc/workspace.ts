// Adapted for ShotEasy from Fizzdoc by Rishab Dugar (Apache-2.0). See README.md.
import { type UiKey } from './i18n';
import { FORMATS, type Tool } from './site';

type Copy = { t: (key: UiKey, vars?: Record<string, string | number>) => string };

const esc = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
/** What the file picker accepts, what its button says, and whether it takes several files. */
function input(c: Copy, tool: Tool) {
  const { accept, multiple = false } =
    tool.input ??
    (tool.op === 'jpg-to-pdf'
      ? { accept: 'image/*', multiple: true }
      : tool.format === 'pdf'
        ? { accept: 'application/pdf,.pdf', multiple: tool.op === 'merge' }
        : { accept: `.${FORMATS[tool.format].ext}` });
  const ext = /\.\w+/.exec(accept)?.[0] ?? '';
  const choose = tool.op === 'view'
    ? c.t('ws.chooseAny')
    : accept.startsWith('audio/*,video/*')
    ? c.t('ws.chooseMedia')
    : accept.startsWith('video/')
    ? c.t('ws.chooseVideo')
    : accept.startsWith('.mp3')
    ? c.t(multiple ? 'ws.chooseAudios' : 'ws.chooseAudio')
    : accept.startsWith('application/pdf')
    ? c.t(multiple ? 'ws.choosePdfs' : 'ws.choosePdf')
    : accept.startsWith('image/')
      ? c.t(multiple ? 'ws.chooseImages' : 'ws.chooseImage')
      : c.t(multiple ? 'ws.chooseFiles' : 'ws.chooseFile', { ext });
  return { accept, choose, multiple };
}

// Shown in the Mermaid box so the page works straight away; replaced by the user's own code.
const MERMAID_SAMPLE = `flowchart LR
    A[Your file] --> B{ShotEasy}
    B -->|PDF, images, audio| C[Processed in your browser]
    C --> D[Saved on your device]`;
const option = (value: string, label: string, selected = false) => `<option value="${value}"${selected ? ' selected' : ''}>${esc(label)}</option>`;
const FORMAT_SELECT = (c: Copy, selected: string) =>
  `<label>${esc(c.t('ws.saveAs'))}<select name="format">${(
    [
      ['original', 'ws.fmtOriginal'],
      ['jpeg', 'ws.fmtJpeg'],
      ['webp', 'ws.fmtWebp'],
      ['png', 'ws.fmtPng'],
    ] as const
  )
    .map(([value, key]) => option(value, c.t(key), value === selected))
    .join('')}</select></label>`;
const range = (label: string, name: string, value: number, min: number, max: number) =>
  `<label>${esc(label)} <output>${value}%</output><input name="${name}" type="range" min="${min}" max="${max}" step="5" value="${value}"></label>`;

// Languages Whisper hears, named in their own script so they read the same on every page.
const SPEECH_LANGUAGES: [whisper: string, label: string][] = [
  ['english', 'English'], ['hindi', 'हिन्दी'], ['bengali', 'বাংলা'], ['marathi', 'मराठी'], ['tamil', 'தமிழ்'], ['telugu', 'తెలుగు'],
  ['gujarati', 'ગુજરાતી'], ['kannada', 'ಕನ್ನಡ'], ['malayalam', 'മലയാളം'], ['punjabi', 'ਪੰਜਾਬੀ'], ['urdu', 'اردو'],
  ['spanish', 'Español'], ['portuguese', 'Português'], ['french', 'Français'], ['german', 'Deutsch'], ['italian', 'Italiano'],
  ['dutch', 'Nederlands'], ['polish', 'Polski'], ['turkish', 'Türkçe'], ['indonesian', 'Bahasa Indonesia'], ['vietnamese', 'Tiếng Việt'],
  ['arabic', 'العربية'], ['russian', 'Русский'], ['japanese', '日本語'], ['korean', '한국어'], ['chinese', '中文'],
];
// Speech model plus ONNX Runtime, downloaded once (public/whisper/, vite-plugins/whisper-assets.ts).
export const SPEECH_MODEL_MB = 58;

/** Extra controls a tool needs beyond the file picker. Each control's name is an engine option. */
function optionsHtml(c: Copy, tool: Tool) {
  const mode = tool.preset?.mode;
  const quality = (value: number) => range(c.t('ws.quality'), 'quality', value, 10, 100);
  if (tool.op === 'redact-pdf' || tool.op === 'scan-pdf')
    return `<label>${esc(c.t('ws.quality'))}<select name="dpi">${option('150', c.t('ws.dpiStandard'))}${option('300', c.t('ws.dpiHigh'))}</select></label>
    <label>${esc(c.t('ws.look'))}<select name="look">${option('color', c.t('ws.lookColor'))}${option('gray', c.t('ws.lookGray'))}${option('scanned', c.t('ws.lookScanned'), tool.op === 'scan-pdf')}</select></label>${
      tool.op === 'redact-pdf' ? `\n    <label class="check"><input name="keepText" type="checkbox" checked> ${esc(c.t('ws.keepText'))}</label>` : ''
    }`;
  // Stickers, video and animated GIFs have their own export path. The
  // sticker preset is emitted with the other hidden fields below.
  if (tool.op === 'remove-bg' && (tool.preset?.format === 'sticker' || tool.slug === 'remove-video-background' || tool.slug === 'remove-gif-background')) return '';
  if (tool.op === 'video-quick' && mode) return `<input type="hidden" name="mode" value="${esc(mode)}">`;
  if (tool.op === 'video-merge' && tool.preset?.aspect) return `<input type="hidden" name="aspect" value="${esc(tool.preset.aspect)}">`;
  if (tool.op === 'remove-bg')
    return `<label>${esc(c.t('ws.saveAs'))}<select name="format">${option('auto', c.t('ws.fmtAuto'))}${option('png', c.t('ws.fmtPng'))}${option('jpg', c.t('ws.fmtJpeg'))}${option('webp', c.t('ws.fmtWebp'))}</select></label>`;
  if (tool.op === 'photo-edit' || tool.op === 'collage')
    return `<label>${esc(c.t('ws.saveAs'))}<select name="format">${option('jpg', c.t('ws.fmtJpeg'))}${option('png', c.t('ws.fmtPng'))}${option('webp', c.t('ws.fmtWebp'))}</select></label>`;
  if (tool.op === 'mermaid-image')
    return `<label class="code">${esc(c.t('ws.mermaidCode'))}<textarea name="code" rows="9" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(MERMAID_SAMPLE)}</textarea></label>
    <label>${esc(c.t('ws.saveAs'))}<select name="format">${option('png', c.t('ws.fmtPng'))}${option('svg', c.t('ws.fmtSvg'), tool.preset?.format === 'svg')}</select></label>
    <label>${esc(c.t('ws.pngSize'))}<select name="scale">${option('1', '1×')}${option('2', '2×', true)}${option('4', '4×')}</select></label>
    <label>${esc(c.t('ws.theme'))}<select name="theme">${(['default', 'neutral', 'dark', 'forest'] as const).map((th) => option(th, c.t(`ws.theme${th[0].toUpperCase()}${th.slice(1)}` as UiKey))).join('')}</select></label>
    <label class="check"><input name="transparent" type="checkbox"> ${esc(c.t('ws.transparent'))}</label>`;
  if (tool.op === 'transcribe')
    return `<label>${esc(c.t('ws.spokenLanguage'))}<select name="language">${option('', c.t('ws.langAuto'))}${SPEECH_LANGUAGES.map(([value, label]) => option(value, label)).join('')}</select></label>
    <label>${esc(c.t('ws.saveAs'))}<select name="format">${option('txt', c.t('ws.fmtTxt'))}${option('srt', c.t('ws.fmtSrt'), tool.preset?.format === 'srt')}${option('vtt', c.t('ws.fmtVtt'))}</select></label>
    <p class="note">${esc(c.t('ws.speechEnglish'))}</p>
    <p class="note">${esc(c.t('ws.speechModel', { mb: SPEECH_MODEL_MB }))}</p>`;
  if (tool.slug === 'split-pdf-every-n-pages')
    return `<label>${esc(c.t('ws.everyPages'))}<input name="every" type="number" min="1" step="1" value="10" inputmode="numeric"></label>`;
  if (tool.op === 'pdf-to-jpg')
    return `<label>${esc(c.t('ws.quality'))}<select name="dpi">${option('72', c.t('ws.dpiLow'))}${option('150', c.t('ws.dpiStandard'), true)}${option('300', c.t('ws.dpiHigh'))}</select></label>`;
  if (tool.op === 'excel-to-json') return `<label class="check"><input name="header" type="checkbox" checked> ${esc(c.t('ws.header'))}</label>`;
  if (tool.op === 'compress-pdf')
    return `<label>${esc(c.t('ws.compression'))}<select name="level">${option('low', c.t('ws.levelLow'))}${option('medium', c.t('ws.levelMedium'), true)}${option('high', c.t('ws.levelHigh'))}${option('extreme', c.t('ws.levelExtreme'))}</select></label>`;
  if (tool.op === 'office-compress')
    return `<label>${esc(c.t('ws.compression'))}<select name="level">${option('light', c.t('ws.balanced'))}${option('strong', c.t('ws.strong'))}</select></label>`;
  if (mode === 'compress') {
    // "Under 100 KB" as asked by exam, job and government forms; filled in on the fixed-size pages.
    const target = tool.preset?.targetKb ?? '';
    const sizes = ['20', '50', '100', '200', '500'].map((kb) => `<option value="${kb}"></option>`).join('');
    return `<label>${esc(c.t('ws.targetKb'))}<input name="targetKb" type="number" min="5" step="1" inputmode="numeric" value="${target}" placeholder="${esc(c.t('ws.targetAny'))}" list="kb-sizes"><datalist id="kb-sizes">${sizes}</datalist></label>${FORMAT_SELECT(c, 'original')}${quality(75)}`;
  }
  if (mode === 'convert') {
    const fixed = tool.preset?.format;
    return (fixed ? '' : FORMAT_SELECT(c, 'jpeg')) + (fixed === 'png' ? '' : quality(90));
  }
  if (tool.op === 'page-numbers')
    return `<label>${esc(c.t('ws.position'))}<select name="position">${option('bottom-center', c.t('ws.bottomCenter'))}${option('bottom-right', c.t('ws.bottomRight'))}${option('top-right', c.t('ws.topRight'))}</select></label>
    <label>${esc(c.t('ws.style'))}<select name="style">${option('number', '1, 2, 3')}${option('page-of', c.t('ws.pageOf'))}</select></label>
    <label>${esc(c.t('ws.startAt'))}<input name="start" type="number" min="1" value="1" inputmode="numeric"></label>`;
  if (tool.op === 'watermark-pdf')
    return `<label>${esc(c.t('ws.wmText'))}<input name="text" value="${esc(c.t('ws.wmDefault'))}" maxlength="60" autocomplete="off"></label>
    ${range(c.t('ws.opacity'), 'opacity', 20, 5, 60)}`;
  if (mode === 'resize')
    return `<label>${esc(c.t('ws.width'))}<input name="width" type="number" min="1" max="16384" inputmode="numeric" placeholder="${esc(c.t('ws.auto'))}"></label>
    <label>${esc(c.t('ws.height'))}<input name="height" type="number" min="1" max="16384" inputmode="numeric" placeholder="${esc(c.t('ws.auto'))}"></label>
    <label>${esc(c.t('ws.scale'))}<input name="scale" type="number" min="1" max="1000" inputmode="numeric" placeholder="${esc(c.t('ws.example', { example: '50, 200' }))}"></label>
    <label class="check"><input name="keepAspect" type="checkbox" checked> ${esc(c.t('ws.keepAspect'))}</label>
    ${FORMAT_SELECT(c, 'original')}${quality(92)}`;
  return '';
}

export function workspaceHtml(c: Copy, tool: Tool) {
  const pages = (label: UiKey, example: string) => ({ label: c.t(label), placeholder: c.t('ws.example', { example }) });
  const pagesField =
    tool.slug === 'reorder-pdf-pages'
      ? pages('ws.pagesOrder', '3, 1-2, 4-')
      : tool.slug === 'extract-pdf-pages'
        ? pages('ws.pagesExtract', '2, 5-7')
        : tool.op === 'split' && tool.slug !== 'split-pdf-every-n-pages'
          ? pages('ws.pagesKeep', '1-3, 8')
          : tool.op === 'delete'
            ? pages('ws.pagesDelete', '2, 7-9')
            : tool.op === 'rotate'
              ? { label: c.t('ws.pagesRotate'), placeholder: c.t('ws.pagesAll') }
              : null;
  // The QR generator and Notepad start from typing, not a file: their tools/*.ts build their own page here.
  if (tool.op === 'qr' || tool.op === 'qr-scan' || tool.op === 'fizzdrop' || tool.op === 'doc-scanner' || tool.op === 'notepad')
    return `<section class="workspace wide" id="workspace" aria-label="${esc(tool.name)}"><div id="${tool.op}"${tool.preset?.kind ? ` data-kind="${esc(tool.preset.kind)}"` : ''}></div></section>`;
  const { accept, choose, multiple } = input(c, tool);
  return `
<section class="workspace${['edit-pdf', 'redact-pdf', 'audio-split', 'remove-bg', 'photo-edit', 'collage', 'id-photo', 'view', 'exif', 'redact-image', 'video-quick', 'video-merge', 'video-timeline', 'video-fx'].includes(tool.op) ? ' wide' : ''}" id="workspace" data-multiple="${multiple}" aria-label="${esc(tool.name)}">
  <label class="drop" id="drop">
    <input id="file-input" type="file" accept="${accept}"${multiple ? ' multiple' : ''}>
    <span class="upload-action"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>${esc(choose)}</span>
    <span>${esc(c.t(multiple ? 'ws.dropMany' : 'ws.dropOne'))}</span>
  </label>
  <ol id="file-list" class="file-list" aria-label="${esc(c.t('ws.files'))}"></ol>
  ${['edit-pdf', 'redact-pdf', 'image-ocr', 'audio-split', 'remove-bg', 'photo-edit', 'collage', 'id-photo', 'view', 'exif', 'redact-image', 'video-quick', 'video-merge', 'video-timeline', 'video-fx'].includes(tool.op) ? '<div id="viewer" class="viewer"></div>' : ''}
  ${multiple ? `<p class="hint" id="reorder-hint" hidden>${esc(c.t('ws.reorder'))}</p>` : ''}
  <div class="options">
    ${
      tool.op === 'rotate'
        ? `<label>${esc(c.t('ws.rotation'))}<select id="angle">${option('90', c.t('ws.rot90'))}${option('180', c.t('ws.rot180'))}${option('270', c.t('ws.rot270'))}</select></label>`
        : ''
    }
    ${optionsHtml(c, tool)}
    ${Object.entries(tool.preset ?? {})
      // Shown as editable fields instead: the size limit, and the Mermaid and subtitle pages' preselected format.
      .filter(([name]) => name !== 'targetKb' && !((tool.op === 'mermaid-image' || tool.op === 'transcribe') && name === 'format'))
      .map(([name, value]) => `<input type="hidden" name="${name}" value="${esc(value)}">`)
      .join('')}
    ${pagesField ? `<label>${esc(pagesField.label)}<input id="pages" placeholder="${esc(pagesField.placeholder)}" autocomplete="off" spellcheck="false"></label>` : ''}
    ${
      tool.op === 'protect'
        ? `<label>${esc(c.t('ws.password'))}<input id="new-password" type="password" autocomplete="new-password"></label>
    <label>${esc(c.t('ws.repeat'))}<input id="confirm-password" type="password" autocomplete="new-password"></label>`
        : ''
    }
  </div>
  ${tool.op === 'unlock' ? `<p class="note">${esc(c.t('ws.unlockNote'))}</p>` : ''}
  ${tool.op === 'protect' ? `<p class="note">${esc(c.t('ws.protectNote'))}</p>` : ''}
  <div class="actions">
    <button id="run" class="button primary" type="button" disabled>${esc(tool.action)}</button>
    <button id="cancel" class="button" type="button" hidden>${esc(c.t('ws.cancel'))}</button>
  </div>
  <div id="progress" class="progress" hidden><span></span></div>
  <p id="status" class="status" role="status" aria-live="polite"></p>
  <div id="result" class="result" hidden>
    <a id="download" class="button primary" href="#">${esc(c.t('ws.download'))}</a>
    <ul id="warnings" class="warnings"></ul>
  </div>
</section>
${tool.format === 'pdf' ? passwordDialog(c) : ''}`;
}

const passwordDialog = (c: Copy) => `<dialog id="password-dialog" aria-labelledby="password-title">
  <form method="dialog">
    <h2 id="password-title">${esc(c.t('pw.title'))}</h2>
    <p id="password-hint">${esc(c.t('pw.hint'))}</p>
    <input id="password" type="password" autocomplete="off" aria-labelledby="password-title">
    <div class="actions">
      <button class="button primary" value="ok">${esc(c.t('pw.unlock'))}</button>
      <button class="button" value="cancel" formnovalidate>${esc(c.t('ws.cancel'))}</button>
    </div>
  </form>
</dialog>`;
