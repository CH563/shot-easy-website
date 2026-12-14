// Notepad's Page view: the note as one flowing, editable page. Typing "# " makes a heading, "- " a list,
// "[] " a checkbox, "/" opens a menu of blocks. The note itself stays Markdown: the page is turned back
// into Markdown after every pause, so the Markdown view, the downloads and the saved note always agree.
import { t, type UiKey } from '../i18n';

/** Takes out anything that could run, load or restyle the page around it. */
export function clean(root: Element) {
  root.querySelectorAll('script, style, iframe, frame, object, embed, form, base, meta, link, template').forEach((node) => node.remove());
  for (const node of root.querySelectorAll('*'))
    for (const { name, value } of [...node.attributes])
      if (/^(on|style$|srcset$)/i.test(name) || (/^(href|src|xlink:href|action|formaction)$/i.test(name) && /^\s*(javascript|vbscript):/i.test(value)))
        node.removeAttribute(name);
}

// ---- page → Markdown ----

/** Text as Markdown shows it: marks that would format it get a backslash. In a table cell, so does "|". */
const escapeText = (text: string, cell = false) =>
  text
    .replace(cell ? /([\\`*[\]~|])/g : /([\\`*[\]~])/g, '\\$1')
    // "<b>" or "&amp;" typed as text stays text, instead of turning into a tag or a character.
    .replace(/<(?=[A-Za-z/!?])|&(?=#?\w+;)/g, '\\$&')
    // Underscores inside words (file_name) are not emphasis in Markdown, so only the others need a backslash.
    .replace(/(?<!\w)_|_(?!\w)/g, '\\_');

function inline(node: Node, cell = false): string {
  if (node.nodeType === Node.TEXT_NODE) return escapeText((node.textContent ?? '').replace(/\u00a0/g, ' '), cell);
  if (!(node instanceof Element) || node.hasAttribute('data-preview')) return '';
  const inner = () => [...node.childNodes].map((child) => inline(child, cell)).join('');
  switch (node.tagName) {
    case 'BR':
      return '\n';
    case 'STRONG':
    case 'B':
      return wrapped('**', inner());
    case 'EM':
    case 'I':
      return wrapped('*', inner());
    case 'DEL':
    case 'S':
    case 'STRIKE':
      return wrapped('~~', inner());
    case 'CODE': {
      // In a table, "|" in code is written "\|", GitHub Markdown's one exception for code in tables.
      // Nothing else in code needs a backslash: inside code, a backslash is just a backslash.
      const code = cell ? (node.textContent ?? '').split('|').join('\\|') : (node.textContent ?? '');
      const ticks = code.includes('`') ? '``' : '`';
      return code ? `${ticks}${code}${ticks}` : '';
    }
    case 'A': {
      const href = node.getAttribute('href') ?? '';
      return href ? `[${inner()}](${href.replace(/[ )]/g, encodeURIComponent)})` : inner();
    }
    case 'IMG':
      return `![${node.getAttribute('alt') ?? ''}](${node.getAttribute('src') ?? ''})`;
    case 'INPUT':
      return '';
    default:
      return inner();
  }
}

/** **bold** with its spaces kept outside the marks, where Markdown needs them. */
function wrapped(mark: string, text: string) {
  const [, before, core, after] = /^(\s*)([\s\S]*?)(\s*)$/.exec(text)!;
  return core ? `${before}${mark}${core}${mark}${after}` : text;
}

/** A line that would read as a block in Markdown ("# not a heading") gets a backslash. */
const plainLine = (text: string) => text.replace(/^(\s*)(#{1,6}\s|[>+-]\s|\d+[.)]\s|-{3,}\s*$)/gm, '$1\\$2');

const BLOCK = /^(P|DIV|H[1-6]|UL|OL|LI|BLOCKQUOTE|PRE|TABLE|HR|FIGURE)$/;

function blocks(parent: Element): string[] {
  const out: string[] = [];
  let run: Node[] = []; // loose text and inline tags between blocks make one paragraph
  const flush = () => {
    const text = plainLine(run.map((node) => inline(node)).join('').trim());
    if (text) out.push(text);
    run = [];
  };
  for (const node of parent.childNodes) {
    if (!(node instanceof Element) || !BLOCK.test(node.tagName)) {
      run.push(node);
      continue;
    }
    flush();
    const block = node;
    if (block.hasAttribute('data-preview')) continue;
    const tag = block.tagName;
    if (tag === 'P' || tag === 'DIV' || tag === 'LI') out.push(...blocks(block));
    else if (/^H[1-6]$/.test(tag)) {
      const text = inline(block).replace(/\n/g, ' ').trim();
      if (text) out.push(`${'#'.repeat(Number(tag[1]))} ${text}`);
    } else if (tag === 'UL' || tag === 'OL') out.push(list(block));
    else if (tag === 'BLOCKQUOTE')
      out.push(
        blocks(block)
          .join('\n\n')
          .split('\n')
          .map((line) => (line ? `> ${line}` : '>'))
          .join('\n'),
      );
    else if (tag === 'PRE') {
      const lang = /language-(\S+)/.exec(block.querySelector('code')?.className ?? '')?.[1] ?? '';
      out.push(`\`\`\`${lang}\n${(block.textContent ?? '').replace(/\n$/, '')}\n\`\`\``);
    } else if (tag === 'TABLE') out.push(table(block));
    else if (tag === 'HR') out.push('---');
    else out.push(...blocks(block)); // a figure: what's inside it
  }
  flush();
  return out;
}

function list(element: Element): string {
  const ordered = element.tagName === 'OL';
  let n = Number(element.getAttribute('start') ?? 1);
  const items: string[] = [];
  for (const item of element.children) {
    if (item.tagName !== 'LI') continue;
    const box = item.querySelector(':scope > input[type=checkbox], :scope > p > input[type=checkbox]') as HTMLInputElement | null;
    const marker = (ordered ? `${n++}. ` : '- ') + (box ? `[${box.checked ? 'x' : ' '}] ` : '');
    const body = blocks(item).join('\n') || '';
    const indent = ' '.repeat(ordered ? marker.length - (box ? 4 : 0) : 2);
    items.push(marker + body.split('\n').join(`\n${indent}`));
  }
  return items.join('\n');
}

function table(element: Element): string {
  const rows = [...element.querySelectorAll('tr')].map((row) => [...row.cells].map((cell) => inline(cell, true).replace(/\n/g, ' ').trim()));
  if (!rows.length) return '';
  const width = Math.max(...rows.map((r) => r.length));
  const line = (cells: string[]) => `| ${Array.from({ length: width }, (_, i) => cells[i] ?? '').join(' | ')} |`;
  return [line(rows[0]), line(Array(width).fill('---')), ...rows.slice(1).map(line)].join('\n');
}

export const toMarkdown = (root: Element) => blocks(root).join('\n\n') + '\n';

// ---- Markdown → page ----

/** Markdown to clean nodes ready to go on the page (parsed in a detached document, so nothing loads or runs). */
export function toNodes(html: string): Node[] {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  clean(doc.body);
  // Checkboxes can be ticked on the page.
  doc.body.querySelectorAll('input[type=checkbox]').forEach((box) => {
    box.removeAttribute('disabled');
    box.setAttribute('aria-label', t('np.done'));
  });
  return [...doc.body.childNodes];
}

// ---- editing ----

type Block = 'h1' | 'h2' | 'h3' | 'ul' | 'ol' | 'task' | 'quote' | 'code' | 'table' | 'diagram' | 'hr';
const MENU: [Block, UiKey | '', string][] = [
  ['h1', 'np.heading', ' 1'],
  ['h2', 'np.heading', ' 2'],
  ['h3', 'np.heading', ' 3'],
  ['ul', 'np.bullets', ''],
  ['ol', 'np.numbers', ''],
  ['task', 'np.task', ''],
  ['quote', 'np.quote', ''],
  ['code', 'np.code', ''],
  ['table', 'np.table', ''],
  ['diagram', 'np.diagram', ''],
  ['hr', 'np.divider', ''],
];
/** Everything Markdown can turn into: the only tags a paste may bring onto the page. */
const PASTE_TAGS = ['p', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'em', 'del', 'code', 'pre', 'a', 'img', 'ul', 'ol', 'li', 'input', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'hr'];
const command = (name: string, value?: string) => document.execCommand(name, false, value);
const escape = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export class Page {
  readonly menu = Object.assign(document.createElement('ul'), { className: 'np-menu', hidden: true, id: 'np-menu' });
  private active = 0;

  constructor(
    readonly element: HTMLElement,
    private readonly changed: () => void,
    /** Markdown to HTML, with the renderer the rest of the notepad uses. */
    private readonly render: (markdown: string) => Promise<string>,
  ) {
    element.contentEditable = 'true';
    element.setAttribute('role', 'textbox');
    element.setAttribute('aria-multiline', 'true');
    element.setAttribute('aria-controls', this.menu.id);
    element.dataset.placeholder = t('np.slash');
    this.menu.setAttribute('role', 'listbox');
    this.menu.setAttribute('aria-label', t('np.blocks'));
    MENU.forEach(([block, key, suffix], i) => {
      const option = Object.assign(document.createElement('li'), { id: `np-menu-${i}`, textContent: (key ? t(key) : '') + suffix });
      option.setAttribute('role', 'option');
      option.dataset.block = block;
      // mousedown, not click: the page keeps its caret.
      option.addEventListener('mousedown', (event) => {
        event.preventDefault();
        this.choose(block);
      });
      this.menu.append(option);
    });
    element.addEventListener('keydown', (event) => this.keydown(event));
    element.addEventListener('input', (event) => this.input(event as InputEvent));
    element.addEventListener('change', () => this.edited()); // a checkbox ticked
    element.addEventListener('paste', (event) => this.paste(event));
    element.addEventListener('blur', () => this.close());
  }

  /** Shows a note; the page's own undo history starts again. */
  show(nodes: Node[]) {
    this.element.replaceChildren(...nodes);
    if (!this.element.lastElementChild || /^(UL|OL|PRE|TABLE|BLOCKQUOTE|HR|FIGURE)$/.test(this.element.lastElementChild.tagName))
      this.element.append(Object.assign(document.createElement('p'), { innerHTML: '<br>' })); // somewhere to type after a list or a table
    this.placeholder();
  }

  private placeholder() {
    this.element.classList.toggle('np-empty', !this.element.textContent?.trim() && !this.element.querySelector('hr, table, img, input, pre'));
  }

  private edited() {
    this.placeholder();
    this.changed();
  }

  /** The block the caret is in (a paragraph, heading, list item, code block). */
  private block(): HTMLElement | null {
    const node = getSelection()?.anchorNode;
    const element = node instanceof Element ? node : node?.parentElement;
    const block = element?.closest('p, div, h1, h2, h3, h4, h5, h6, li, pre, blockquote, td, th') as HTMLElement | null;
    return block && this.element.contains(block) && block !== this.element ? block : null;
  }

  /** Text of the block before the caret. */
  private before(block: HTMLElement) {
    const selection = getSelection()!;
    if (!selection.rangeCount) return '';
    const range = document.createRange();
    range.selectNodeContents(block);
    range.setEnd(selection.anchorNode!, selection.anchorOffset);
    return range.toString();
  }

  /** Deletes the typed marks ("# ", "/hea") from the start of the block, so undo brings them back. */
  private eraseStart(block: HTMLElement, length: number) {
    const selection = getSelection()!;
    const range = document.createRange();
    range.selectNodeContents(block);
    range.setEnd(selection.anchorNode!, selection.anchorOffset);
    if (range.toString().length !== length) return;
    selection.removeAllRanges();
    selection.addRange(range);
    command('delete');
  }

  apply(kind: Block) {
    this.element.focus();
    if (/^h[1-3]$/.test(kind)) {
      const current = this.block()?.tagName.toLowerCase();
      command('formatBlock', current === kind ? 'p' : kind); // pressing it again turns the heading back into text
    } else if (kind === 'ul') command('insertUnorderedList');
    else if (kind === 'ol') command('insertOrderedList');
    else if (kind === 'task') {
      if (this.block()?.tagName !== 'LI') command('insertUnorderedList');
      this.box(this.block());
    } else if (kind === 'quote') command('formatBlock', this.block()?.closest('blockquote') ? 'p' : 'blockquote');
    else if (kind === 'code' || kind === 'diagram') {
      const text = getSelection()?.toString() || (kind === 'diagram' ? 'flowchart LR\n  A --> B' : '');
      command('insertHTML', `<pre><code${kind === 'diagram' ? ' class="language-mermaid"' : ''}>${escape(text) || '<br>'}</code></pre><p><br></p>`);
    } else if (kind === 'table') {
      const cell = `<td><br></td><td><br></td>`;
      command('insertHTML', `<table><thead><tr><th>${t('np.column')}</th><th>${t('np.column')}</th></tr></thead><tbody><tr>${cell}</tr></tbody></table><p><br></p>`);
    } else if (kind === 'hr') command('insertHTML', '<hr><p><br></p>');
    this.edited();
  }

  /** Makes a list item a checklist item. */
  private box(item: HTMLElement | null) {
    if (item?.tagName !== 'LI' || item.querySelector(':scope > input')) return;
    const caretAtStart = getSelection()?.anchorNode === item;
    const space = document.createTextNode(' ');
    const box = Object.assign(document.createElement('input'), { type: 'checkbox' });
    box.setAttribute('aria-label', t('np.done'));
    item.prepend(box, space);
    if (caretAtStart) getSelection()!.collapse(space, 1); // keep typing after the box, not before it
  }

  bold = () => command('bold');
  italic = () => command('italic');
  strike = () => command('strikeThrough');
  inlineCode() {
    const text = getSelection()?.toString();
    if (text) command('insertHTML', `<code>${escape(text)}</code>`);
    else this.apply('code');
  }
  link() {
    const href = prompt(t('np.linkAddress'), 'https://')?.trim();
    if (!href || !/^(https?:|mailto:)/i.test(href)) return;
    if (getSelection()?.isCollapsed) command('insertHTML', `<a href="${escape(href)}">${escape(href)}</a>`);
    else command('createLink', href);
    this.edited();
  }

  private keydown(event: KeyboardEvent) {
    if (!this.menu.hidden) {
      const options = this.visible();
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        this.active = (this.active + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % Math.max(1, options.length);
        this.highlight();
      } else if ((event.key === 'Enter' || event.key === 'Tab') && options[this.active]) this.choose(options[this.active].dataset.block as Block);
      else if (event.key === 'Escape') this.close();
      else return;
      event.preventDefault();
      return;
    }
    const block = this.block();
    if (!block) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.link();
    } else if (event.key === ' ' && /^(P|DIV)$/.test(block.tagName)) {
      // Markdown typed at the start of a line becomes the real thing.
      const typed = this.before(block);
      const rule: [RegExp, Block][] = [
        [/^#$/, 'h1'],
        [/^##$/, 'h2'],
        [/^###$/, 'h3'],
        [/^[-*+]$/, 'ul'],
        [/^1[.)]$/, 'ol'],
        [/^\[[ x]?\]$/i, 'task'],
        [/^>$/, 'quote'],
      ];
      const match = rule.find(([pattern]) => pattern.test(typed));
      if (!match) return;
      event.preventDefault();
      this.eraseStart(block, typed.length);
      this.apply(match[1]);
    } else if (event.key === 'Enter' && !event.shiftKey) {
      if (block.tagName === 'PRE') {
        // Inside code, Enter is a new line; Enter on an empty last line leaves the code block.
        event.preventDefault();
        const text = block.textContent ?? '';
        if (this.before(block) === text && text.endsWith('\n')) {
          block.lastChild!.textContent = (block.lastChild!.textContent ?? '').replace(/\n+$/, '');
          const next = document.createElement('p');
          next.append(document.createElement('br'));
          block.after(next);
          getSelection()!.collapse(next, 0);
          this.edited();
        } else command('insertText', '\n');
        return;
      }
      if (block.tagName === 'LI' && !block.textContent?.trim() && block.querySelector(':scope > input')) {
        // Enter on an empty checklist line ends the list, as it does for other lists.
        event.preventDefault();
        const next = document.createElement('p');
        next.append(document.createElement('br'));
        block.parentElement!.after(next);
        if (block.parentElement!.children.length === 1) block.parentElement!.remove();
        else block.remove();
        getSelection()!.collapse(next, 0);
        this.edited();
        return;
      }
      const typed = this.before(block);
      const fence = /^```(\w*)$/.exec(typed);
      if (/^(P|DIV)$/.test(block.tagName) && (fence || /^-{3,}$/.test(typed)) && typed === block.textContent) {
        event.preventDefault();
        this.eraseStart(block, typed.length);
        if (fence) command('insertHTML', `<pre><code${fence[1] ? ` class="language-${fence[1]}"` : ''}><br></code></pre>`);
        else this.apply('hr');
        this.edited();
      }
    }
  }

  private input(event: InputEvent) {
    const block = this.block();
    // A new line in a checklist gets its own checkbox.
    if (event.inputType === 'insertParagraph' && block?.tagName === 'LI' && block.previousElementSibling?.querySelector(':scope > input') && !block.textContent?.trim())
      this.box(block);
    // "/" on an empty line opens the block menu; what's typed after it filters the menu.
    const typed = block && !/^(PRE|TD|TH)$/.test(block.tagName) ? this.before(block) : '';
    if (typed.startsWith('/') && typed === block?.textContent && typed.length < 20) this.open(typed.slice(1));
    else this.close();
    this.edited();
  }

  private async paste(event: ClipboardEvent) {
    const html = event.clipboardData?.getData('text/html');
    const text = event.clipboardData?.getData('text/plain') ?? '';
    event.preventDefault();
    if (!html || this.block()?.tagName === 'PRE') return void command('insertText', text);
    // A copied web page goes through Markdown first, so only what a note can hold comes in: headings,
    // lists, links, tables, bold and the text. Styles, scripts and every other tag or attribute are dropped.
    // DOMPurify, the standard HTML cleaner, reads the copied page first and hands back clean nodes;
    // nothing else ever parses the raw HTML.
    const { default: purify } = await import('dompurify');
    const copied = purify.sanitize(html, { RETURN_DOM: true });
    if (!copied) return void command('insertText', text); // the cleaner can't run here: plain text is always safe
    clean(copied); // scripts and styles go entirely, text and all
    // Pictures from the web could never load here (the page fetches nothing), so only pasted-in ones stay.
    copied.querySelectorAll('img:not([src^="data:image/"])').forEach((image) => image.remove());
    const markdown = toMarkdown(copied);
    const holder = document.createElement('div');
    holder.append(...toNodes(await this.render(markdown)));
    // One paragraph pastes into the line, not as a block of its own.
    const only = holder.children.length === 1 && holder.firstElementChild!.tagName === 'P' ? holder.firstElementChild! : holder;
    // And a last pass through DOMPurify, keeping only what a note can show.
    command('insertHTML', purify.sanitize(only.innerHTML, { ALLOWED_TAGS: PASTE_TAGS, ALLOWED_ATTR: ['href', 'src', 'alt', 'type', 'checked', 'aria-label', 'class'] }));
  }

  private visible() {
    return [...this.menu.children].filter((option) => !(option as HTMLElement).hidden) as HTMLElement[];
  }

  private open(query: string) {
    for (const option of this.menu.children as HTMLCollectionOf<HTMLElement>) option.hidden = !option.textContent!.toLowerCase().includes(query.toLowerCase());
    if (!this.visible().length) return this.close();
    const caret = getSelection()!.getRangeAt(0).getBoundingClientRect();
    const box = this.element.offsetParent!.getBoundingClientRect();
    this.menu.style.left = `${caret.left - box.left}px`;
    this.menu.style.top = `${caret.bottom - box.top + 4}px`;
    if (this.menu.hidden) this.active = 0;
    this.menu.hidden = false;
    this.element.setAttribute('aria-expanded', 'true');
    this.highlight();
  }

  private highlight() {
    const options = this.visible();
    this.active = Math.min(this.active, options.length - 1);
    for (const option of this.menu.children) option.setAttribute('aria-selected', String(option === options[this.active]));
    this.element.setAttribute('aria-activedescendant', options[this.active]?.id ?? '');
  }

  close() {
    if (this.menu.hidden) return;
    this.menu.hidden = true;
    this.element.setAttribute('aria-expanded', 'false');
    this.element.removeAttribute('aria-activedescendant');
  }

  private choose(kind: Block) {
    const block = this.block();
    if (block) this.eraseStart(block, this.before(block).length);
    this.close();
    this.apply(kind);
  }
}
