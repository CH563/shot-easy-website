// Notepad: write on a flowing page, or in Markdown with the preview beside it; notes stay in this browser.
// Light on memory on purpose: no editor library (the page is the browser's own editing, notepad-page.ts),
// the Markdown renderer loads when first needed, Mermaid only when a note has a diagram, and only the open
// note's text is kept.
import { htmlDocument } from '../engine/convert';
import { notifyToolSuccess } from '../../../lib/toolSuccess';
import type { LocalError } from '../engine/local';
import { t, type UiKey } from '../i18n';
import { Page, clean, toMarkdown, toNodes } from './notepad-page';
import './notepad.css';

interface Note {
  id: string;
  text: string;
  updated: number;
}
type View = 'page' | 'write' | 'split';

/** Where the open note waits if the page closes before the database has written it. */
const PENDING = 'fizzdoc-notepad-pending';
/** A bigger file would make the page slow and heavy; it is still fine in a text editor. */
const MAX_FILE = 5_000_000;

const element = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};
const button = (label: string, className = 'button small') => Object.assign(element('button', className, label), { type: 'button' });

// IndexedDB, not localStorage: the browser keeps an origin's whole localStorage in memory on every page.
let database: Promise<IDBDatabase> | undefined;
async function run<T>(mode: IDBTransactionMode, action: (notes: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  database ??= new Promise((resolve, reject) => {
    const open = indexedDB.open('fizzdoc-notepad', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('notes', { keyPath: 'id' });
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
  const db = await database;
  return new Promise((resolve, reject) => {
    const tx = db.transaction('notes', mode);
    const request = action(tx.objectStore('notes'));
    // Resolved only once the transaction is written, so "Saved" is never said early.
    tx.oncomplete = () => resolve(request.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

/** The first line of text, without Markdown's heading marks. */
const titleOf = (text: string) => /^\s*(?:#+\s+)?(.+)/.exec(text)?.[1].trim().slice(0, 60) || t('np.untitled');
const fileName = (text: string, ext: string) => `${titleOf(text).replace(/[\\/:*?"<>|#]+/g, '').trim() || 'note'}.${ext}`;

/** Formatting buttons: the label, a letter or an icon path, what it does in Markdown, and on the page. */
const FORMAT: [UiKey, string, (pad: Pad) => void, (page: Page) => void][] = [
  ['np.bold', 'B', (p) => p.wrap('**'), (g) => g.bold()],
  ['np.italic', 'I', (p) => p.wrap('*'), (g) => g.italic()],
  ['np.strike', 'S', (p) => p.wrap('~~'), (g) => g.strike()],
  ['np.heading', 'H', (p) => p.lines('## '), (g) => g.apply('h2')],
  ['np.bullets', 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', (p) => p.lines('- '), (g) => g.apply('ul')],
  ['np.numbers', 'M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1', (p) => p.lines('1. '), (g) => g.apply('ol')],
  ['np.task', 'm3 17 2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8', (p) => p.lines('- [ ] '), (g) => g.apply('task')],
  ['np.quote', 'M6 17h3l2-4V7H5v6h3M14 17h3l2-4V7h-6v6h3', (p) => p.lines('> '), (g) => g.apply('quote')],
  ['np.code', 'm16 18 6-6-6-6M8 6l-6 6 6 6', (p) => (p.selected().includes('\n') ? p.wrap('```\n', '\n```') : p.wrap('`')), (g) => g.inlineCode()],
  ['np.link', 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71', (p) => p.link(), (g) => g.link()],
  ['np.table', 'M3 3h18v18H3zM3 9h18M3 15h18M12 3v18', (p) => p.insert(`\n| ${t('np.column')} | ${t('np.column')} |\n| --- | --- |\n|  |  |\n`), (g) => g.apply('table')],
];

class Pad {
  constructor(readonly area: HTMLTextAreaElement) {}
  selected() {
    return this.area.value.slice(this.area.selectionStart, this.area.selectionEnd);
  }
  /** Types the text in, so Ctrl+Z undoes it like anything else typed. */
  insert(text: string) {
    this.area.focus();
    if (!document.execCommand('insertText', false, text)) {
      this.area.setRangeText(text, this.area.selectionStart, this.area.selectionEnd, 'end');
      this.area.dispatchEvent(new Event('input'));
    }
  }
  wrap(before: string, after = before) {
    const start = this.area.selectionStart;
    const text = this.selected();
    this.insert(before + text + after);
    this.area.setSelectionRange(start + before.length, start + before.length + text.length);
  }
  /** Marks every line the selection touches (a list, a quote, a heading). */
  lines(mark: string) {
    const { value, selectionStart, selectionEnd } = this.area;
    const start = value.lastIndexOf('\n', selectionStart - 1) + 1;
    const end = value.indexOf('\n', Math.max(selectionStart, selectionEnd - 1));
    this.area.setSelectionRange(start, end < 0 ? value.length : end);
    const lines = this.selected().split('\n');
    // Blank lines between paragraphs stay blank.
    this.insert(lines.map((line) => (line.trim() || lines.length === 1 ? mark + line : line)).join('\n'));
  }
  link() {
    const start = this.area.selectionStart;
    const text = this.selected() || t('np.linkText');
    this.insert(`[${text}](https://)`);
    // Select the address, ready to paste over.
    this.area.setSelectionRange(start + text.length + 3, start + text.length + 11);
  }
}

export async function openNotepad(root: HTMLElement) {
  root.classList.add('np');
  const area = element('textarea', 'np-text');
  area.setAttribute('aria-label', t('np.text'));
  area.spellcheck = true;
  const pad = new Pad(area);

  const toolbar = element('div', 'np-format');
  toolbar.setAttribute('role', 'toolbar');
  toolbar.setAttribute('aria-label', t('np.format'));
  for (const [key, glyph, act, onPage] of FORMAT) {
    // A letter, or an icon's outline.
    const b = button(glyph.length > 2 ? '' : glyph, 'np-tool');
    if (glyph.length > 2)
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${glyph}"/></svg>`;
    b.setAttribute('aria-label', t(key));
    b.title = t(key);
    // mousedown keeps the page's caret where it was.
    b.onmousedown = (event) => root.dataset.view === 'page' && event.preventDefault();
    b.onclick = () => (root.dataset.view === 'page' ? onPage(page) : act(pad));
    toolbar.append(b);
  }

  const views = element('div', 'np-views');
  views.setAttribute('role', 'group');
  views.setAttribute('aria-label', t('np.view'));
  const viewButtons = (['page', 'write', 'split'] as View[]).map((name) => {
    const b = button(t(name === 'write' ? 'np.markdown' : `np.${name}`), 'np-view');
    b.onclick = () => show(name);
    b.dataset.view = name;
    return b;
  });
  views.append(...viewButtons);

  const notes = element('select', 'np-notes');
  notes.setAttribute('aria-label', t('np.notes'));
  const newNote = button(t('np.new'));
  const remove = button(t('np.delete'));
  const openFile = button(t('np.open'));
  const picker = Object.assign(element('input'), { type: 'file', accept: '.md,.markdown,.txt,text/plain,text/markdown', hidden: true });
  const downloads = element('div', 'np-downloads');
  const md = button(t('np.downloadMd'));
  const txt = button(t('np.downloadTxt'));
  const html = button(t('np.downloadHtml'));
  const pdf = button(t('np.pdf'), 'button small primary');
  downloads.append(md, txt, html, pdf);

  // The preview is a page of its own with scripts switched off: whatever a note holds can't run.
  const frame = element('iframe', 'np-preview');
  frame.setAttribute('sandbox', 'allow-same-origin');
  frame.title = t('np.previewTitle');
  const sheet = element('div', 'np-page');
  sheet.setAttribute('aria-label', t('np.text'));
  sheet.spellcheck = true;
  let pageTimer = 0;
  const page = new Page(sheet, () => {
    // The page becomes Markdown again after a pause in typing; that is what is saved.
    clearTimeout(pageTimer);
    pageTimer = window.setTimeout(fromPage, Math.min(1000, 200 + area.value.length / 2000));
  }, toHtml);
  const status = element('p', 'np-status');
  const warning = element('p', 'hint', t('np.warn'));

  const top = element('div', 'np-top');
  top.append(notes, newNote, remove, openFile, picker);
  const bar = element('div', 'np-bar');
  bar.append(toolbar, views);
  const panes = element('div', 'np-panes');
  panes.append(sheet, area, frame, page.menu);
  root.replaceChildren(top, bar, panes, status, downloads, warning);

  // Ready once our own page is in the frame, not the blank one a new frame starts with.
  const ready = new Promise<Document>(
    (resolve) => (frame.onload = () => frame.contentDocument?.head.querySelector('style') && resolve(frame.contentDocument)),
  );
  frame.srcdoc = htmlDocument(t('np.previewTitle'), '');
  void ready.then((doc) => {
    // Links open in a new tab; nothing inside the preview can navigate the page.
    doc.addEventListener('click', (event) => {
      const link = (event.target as Element).closest?.('a');
      if (!link) return;
      event.preventDefault();
      const href = link.getAttribute('href') ?? '';
      if (/^(https?:|mailto:)/i.test(href)) open(href, '_blank', 'noopener,noreferrer');
    });
  });

  // ---- notes ----
  let list: { id: string; title: string; updated: number }[] = [];
  let note: Note;
  let stored = false; // is this note in the database yet (a new or sample note isn't, until typed in)
  let dirty = false;
  let saving = 0;
  let storage = true;
  try {
    // ponytail: every note's text is read once here to list titles; a title-only store if people keep hundreds of long notes.
    // Text typed just before the last visit closed waits in localStorage (it writes at once); put it with the rest.
    const pending = localStorage.getItem(PENDING);
    if (pending) {
      await run('readwrite', (s) => s.put(JSON.parse(pending) as Note));
      localStorage.removeItem(PENDING);
    }
    const all = await run('readonly', (s) => s.getAll() as IDBRequest<Note[]>);
    list = all.map(({ id, text, updated }) => ({ id, title: titleOf(text), updated })).sort((a, b) => b.updated - a.updated);
    const latest = all.find((n) => n.id === list[0]?.id);
    note = latest ?? fresh(t('np.welcome'));
    stored = !!latest;
  } catch {
    storage = false;
    note = fresh(t('np.welcome'));
  }
  if (!stored) list.unshift({ id: note.id, title: titleOf(note.text), updated: note.updated });

  function fresh(text = ''): Note {
    return { id: crypto.randomUUID(), text, updated: Date.now() };
  }

  function listNotes() {
    notes.replaceChildren(...list.map(({ id, title }) => Object.assign(element('option', '', title), { value: id, selected: id === note.id })));
  }

  function load(next: Note, isStored: boolean) {
    // A note that was never typed in disappears when you move on.
    if (!stored) list = list.filter((n) => n.id !== note.id);
    note = next;
    stored = isStored;
    dirty = false;
    if (!list.some((n) => n.id === note.id)) list.unshift({ id: note.id, title: titleOf(note.text), updated: note.updated });
    area.value = note.text;
    listNotes();
    if (root.dataset.view === 'page') void showPage();
    changed(false);
  }

  /** Brings the page's latest edits into the Markdown. */
  function fromPage() {
    if (!pageTimer) return;
    clearTimeout(pageTimer);
    pageTimer = 0;
    area.value = toMarkdown(sheet);
    changed();
    void pageDiagrams();
  }

  async function save() {
    fromPage();
    clearTimeout(saving);
    if (!dirty) return;
    dirty = false;
    note.text = area.value;
    note.updated = Date.now();
    const entry = list.find((n) => n.id === note.id);
    if (entry && entry.title !== titleOf(note.text)) {
      entry.title = titleOf(note.text);
      listNotes();
    }
    if (!storage) return say();
    try {
      await run('readwrite', (s) => s.put({ ...note }));
      localStorage.removeItem(PENDING);
      if (!stored) void navigator.storage?.persist?.(); // ask once that the browser keeps the notes
      stored = true;
    } catch {
      storage = false;
    }
    say();
  }

  // ---- what's shown ----
  let counted = 0;
  let previewTimer = 0;
  let renders = 0;
  let marked: Promise<typeof import('marked')> | undefined;
  const diagrams = new Map<string, { svg?: string; error?: string }>();

  // A note never typed in (the sample, a new one) isn't saved yet, so it doesn't say "Saved".
  function say(state: UiKey | '' = !storage ? 'np.notSaved' : dirty ? 'np.saving' : stored ? 'np.saved' : '') {
    const text = area.value;
    const count = t('np.count', { words: (text.match(/\S+/g) ?? []).length, chars: text.length });
    status.textContent = state ? `${t(state)} · ${count}` : count;
    status.classList.toggle('np-error', state === 'np.notSaved');
  }

  function changed(edited = true) {
    if (edited) {
      dirty = true;
      clearTimeout(saving);
      saving = window.setTimeout(save, 600);
    }
    // Counting and drawing a long note on every key press would be wasted work: wait for a pause.
    clearTimeout(counted);
    clearTimeout(previewTimer);
    const pause = Math.min(1500, 150 + area.value.length / 1000);
    counted = window.setTimeout(() => say(), pause);
    if (root.dataset.view === 'split') previewTimer = window.setTimeout(render, pause);
  }

  /** Draws the note as a page and returns that page's HTML. */
  async function render() {
    const turn = ++renders;
    const { marked: md } = await (marked ??= import('marked'));
    const doc = await ready;
    if (turn !== renders) return doc.body.innerHTML;
    doc.body.innerHTML = await md.parse(area.value, { gfm: true, breaks: true });
    clean(doc.body);
    const blocks = [...doc.querySelectorAll('code.language-mermaid')];
    if (blocks.length) {
      for (const block of blocks) {
        const drawn = await drawing(block.textContent ?? '', doc);
        if (turn !== renders) return doc.body.innerHTML;
        const figure = doc.createElement('figure');
        figure.style.overflowX = 'auto'; // a wide diagram scrolls instead of spilling off the page
        figure.append(drawn);
        block.parentElement!.replaceWith(figure);
      }
    }
    return doc.body.innerHTML;
  }

  /**
   * A Mermaid diagram as a picture, or a line saying what is wrong with it. The SVG goes in an <img>, where
   * it can't run anything or restyle the page, however the diagram's code was written.
   */
  async function drawing(code: string, doc: Document) {
    let done = diagrams.get(code);
    if (!done) {
      const { renderSvg } = await import('../engine/mermaid');
      try {
        done = { svg: (await renderSvg(code, 'default', false)).svg };
      } catch (error) {
        done = { error: t('np.diagramError', { detail: String((error as LocalError).vars?.detail ?? '') }) };
      }
      if (diagrams.size > 20) diagrams.clear(); // ponytail: drop old drafts of diagrams rather than keep every version typed
      diagrams.set(code, done);
    }
    if (done.error !== undefined) return Object.assign(doc.createElement('p'), { textContent: done.error });
    return Object.assign(doc.createElement('img'), { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(done.svg!)}`, alt: t('np.diagram') });
  }

  /** Markdown to HTML, as GitHub writes it. */
  async function toHtml(markdown: string) {
    const { marked: md } = await (marked ??= import('marked'));
    return md.parse(markdown, { gfm: true, breaks: true });
  }

  async function showPage() {
    page.show(toNodes(await toHtml(area.value)));
    await pageDiagrams();
  }

  /** On the page, each diagram's code stays editable, with the drawing under it. */
  async function pageDiagrams() {
    for (const code of sheet.querySelectorAll('pre > code.language-mermaid')) {
      const pre = code.parentElement!;
      let figure = pre.nextElementSibling as HTMLElement | null;
      if (!figure?.hasAttribute('data-preview')) {
        figure = element('figure', 'np-figure');
        figure.dataset.preview = '';
        figure.contentEditable = 'false';
        pre.after(figure);
      }
      const source = code.textContent ?? '';
      if (figure.dataset.code === source) continue;
      figure.dataset.code = source;
      figure.replaceChildren(await drawing(source, document));
    }
    // A drawing whose code was deleted goes too.
    for (const figure of sheet.querySelectorAll('[data-preview]'))
      if (!figure.previousElementSibling?.matches('pre:has(> code.language-mermaid)')) figure.remove();
  }

  function show(view: View) {
    fromPage();
    page.close();
    root.dataset.view = view;
    for (const b of viewButtons) b.setAttribute('aria-pressed', String(b.dataset.view === view));
    if (view === 'page') void showPage();
    if (view === 'split') void render();
  }

  // ---- files ----
  function download(name: string, type: string, data: string) {
    const url = URL.createObjectURL(new Blob([data], { type }));
    Object.assign(element('a'), { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (data) notifyToolSuccess();
  }
  async function exported() {
    fromPage();
    return htmlDocument(titleOf(area.value), await render());
  }
  async function openText(file: File) {
    if (file.size > MAX_FILE) return void (status.textContent = t('np.tooBig'));
    await save();
    load(fresh((await file.text()).replace(/^\uFEFF/, '')), false);
    dirty = true;
    void save();
  }

  // ---- wiring ----
  area.addEventListener('input', () => changed());
  area.addEventListener('keydown', (event) => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    const key = event.key.toLowerCase();
    const act = { b: 'np.bold', i: 'np.italic', k: 'np.link' }[key];
    if (act) FORMAT.find(([k]) => k === act)![2](pad);
    else return;
    event.preventDefault();
  });
  // Side by side, the preview follows the text as it scrolls.
  area.addEventListener(
    'scroll',
    () => {
      const view = frame.contentDocument?.scrollingElement;
      if (!view || root.dataset.view !== 'split') return;
      view.scrollTop = (area.scrollTop / Math.max(1, area.scrollHeight - area.clientHeight)) * (view.scrollHeight - view.clientHeight);
    },
    { passive: true },
  );
  notes.onchange = async () => {
    await save();
    try {
      const next = await run('readonly', (s) => s.get(notes.value) as IDBRequest<Note | undefined>);
      if (next) load(next, true);
    } catch {
      listNotes();
    }
  };
  newNote.onclick = async () => {
    await save();
    load(fresh(), false);
    (root.dataset.view === 'page' ? sheet : area).focus();
  };
  remove.onclick = async () => {
    if (!confirm(t('np.deleteConfirm', { title: titleOf(area.value) }))) return;
    clearTimeout(saving);
    if (stored) await run('readwrite', (s) => s.delete(note.id)).catch(() => {});
    list = list.filter((n) => n.id !== note.id);
    stored = true; // already gone from the list; don't filter twice
    const next = list[0] && (await run('readonly', (s) => s.get(list[0].id) as IDBRequest<Note | undefined>).catch(() => undefined));
    load(next ?? fresh(), !!next);
  };
  openFile.onclick = () => picker.click();
  picker.onchange = () => {
    if (picker.files?.[0]) void openText(picker.files[0]);
    picker.value = '';
  };
  root.addEventListener('dragover', (event) => {
    if (event.dataTransfer?.types.includes('Files')) event.preventDefault();
  });
  root.addEventListener('drop', (event) => {
    const file = event.dataTransfer?.files[0];
    if (!file) return;
    event.preventDefault();
    void openText(file);
  });
  md.onclick = () => fromPage() ?? download(fileName(area.value, 'md'), 'text/markdown', area.value);
  txt.onclick = () => fromPage() ?? download(fileName(area.value, 'txt'), 'text/plain', area.value);
  html.onclick = async () => download(fileName(area.value, 'html'), 'text/html', await exported());
  let printFrame: HTMLIFrameElement | undefined;
  pdf.onclick = async () => {
    printFrame?.remove();
    printFrame = element('iframe', 'print-frame');
    printFrame.setAttribute('sandbox', 'allow-same-origin allow-modals');
    printFrame.title = t('np.pdf');
    const target = printFrame;
    target.onload = () => {
      target.contentWindow?.print();
      if (target === printFrame && target.isConnected) notifyToolSuccess();
    };
    target.srcdoc = await exported();
    document.body.append(target);
  };
  // Leaving the page or switching tabs saves at once instead of waiting for the pause.
  const leaving = () => {
    fromPage();
    // The database may not finish writing as the page closes, so keep a copy that is written at once.
    if (dirty && storage)
      try {
        localStorage.setItem(PENDING, JSON.stringify({ ...note, text: area.value, updated: Date.now() }));
      } catch {
        // full or blocked: the save below may still make it
      }
    void save();
  };
  addEventListener('pagehide', leaving);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && leaving());

  // ponytail: two tabs on the same note save over each other (last one wins); compare `updated` before saving if that bites.
  listNotes();
  area.value = note.text;
  root.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      void save();
    }
  });
  show('page');
  changed(false);
  say();
}
