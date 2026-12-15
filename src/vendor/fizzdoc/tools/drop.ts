// FizzDrop: send files and text straight to another device on the same Wi-Fi or hotspot.
// The two devices swap short connection codes by QR code (camera) or by copy and paste, then talk
// directly over an encrypted WebRTC channel. There is no server: nothing is uploaded or relayed.
//
// Safety rules, in order: a FizzDrop link never connects by itself (Accept first); nothing can be
// sent or received until both people confirm the safety codes match; every incoming file is
// accepted by the receiver before a byte arrives, within this device's memory budget; anything a
// peer sends is shown as text and saved as a plain download, never opened or rendered.
import { encode } from 'uqr';
import { inputBudget } from '../budget';
import { notifyToolSuccess } from '../../../lib/toolSuccess';
import { acceptAnswer, answerOffer, safetyCode, startOffer, type Ticket } from '../engine/p2p';
import { t } from '../i18n';
import './drop.css';

const element = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};
const button = (text: string, className = 'button') => Object.assign(element('button', className, text), { type: 'button' as const });

const CHUNK = 64 * 1024;
const HIGH_WATER = 4 * 1024 * 1024;
const MAX_TEXT = 100_000;
const MAX_ROWS = 200;

/** The code inside a scanned QR: either a FizzDrop link (…/drop/#j=CODE) or the bare code. */
export function codeFrom(text: string): string {
  const hash = /#j=([\w-]+)/.exec(text);
  return (hash ? hash[1] : text).trim();
}

/** A received file name that is safe to save: no folders, control or text-direction characters. */
export function safeName(name: string): string {
  const clean = name
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]+/g, '_')
    .replace(/^\.+/, '')
    .slice(0, 120)
    .trim();
  return clean || 'file';
}

const size = (bytes: number) =>
  bytes < 1024 ? `${bytes} B` : bytes < 1024 ** 2 ? `${(bytes / 1024).toFixed(0)} KB` : bytes < 1024 ** 3 ? `${(bytes / 1024 ** 2).toFixed(1)} MB` : `${(bytes / 1024 ** 3).toFixed(2)} GB`;

/** A QR code drawn on a canvas, black on white, big enough to scan from a screen. */
function qrCanvas(text: string) {
  const { data, size: n } = encode(text, { ecc: 'L', border: 2 });
  const scale = Math.max(4, Math.floor(320 / n));
  const canvas = Object.assign(element('canvas', 'drop-qr'), { width: n * scale, height: n * scale });
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#000';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (data[y][x]) context.fillRect(x * scale, y * scale, scale, scale);
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', t('drop.qrLabel'));
  return canvas;
}

/** Reads QR codes from the camera until one is found or it is stopped. */
function camera(onCode: (text: string) => void) {
  const video = Object.assign(element('video', 'drop-camera'), { muted: true, playsInline: true, hidden: true });
  video.setAttribute('aria-label', t('scan.cameraView'));
  let stream: MediaStream | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const frame = element('canvas');
  const stop = () => {
    clearTimeout(timer);
    stream?.getTracks().forEach((track) => track.stop());
    stream = undefined;
    video.srcObject = null;
    video.hidden = true;
  };
  const tick = async () => {
    if (!stream) return;
    if (video.videoWidth) {
      const scale = Math.min(1, 960 / Math.max(video.videoWidth, video.videoHeight));
      frame.width = Math.round(video.videoWidth * scale);
      frame.height = Math.round(video.videoHeight * scale);
      const context = frame.getContext('2d', { willReadFrequently: true })!;
      context.drawImage(video, 0, 0, frame.width, frame.height);
      const { readCodes } = await import('../engine/scan');
      const [found] = await readCodes(context.getImageData(0, 0, frame.width, frame.height), true);
      if (found && stream) {
        stop();
        return onCode(found.text);
      }
    }
    timer = setTimeout(tick, 200);
  };
  const start = async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    } catch {
      return false;
    }
    video.srcObject = stream;
    video.hidden = false;
    await video.play();
    void tick();
    return true;
  };
  return { video, start, stop };
}

interface Incoming {
  id: number;
  name: string;
  size: number;
  parts: ArrayBuffer[];
  received: number;
  row: HTMLLIElement;
  bar: HTMLProgressElement;
}

export function openDrop(root: HTMLElement) {
  root.classList.add('drop-app');
  const status = element('p', 'status');
  status.setAttribute('role', 'status');
  const stage = element('div', 'drop-stage');
  root.replaceChildren(stage, status);

  // Everything one connection attempt owns, so Cancel or Disconnect can undo all of it.
  let session = 0;
  let pc: RTCPeerConnection | undefined;
  let channel: RTCDataChannel | undefined;
  let stopCamera = () => {};
  let timer: ReturnType<typeof setTimeout> | undefined;
  let urls: string[] = [];
  let held = 0; // bytes received and kept in memory this session

  const say = (text: string) => (status.textContent = text);
  /** Swaps the screen and moves keyboard focus to its first line, so nothing is lost. */
  const show = (...nodes: Node[]) => {
    stage.replaceChildren(...nodes);
    const first = stage.firstElementChild as HTMLElement | null;
    if (first) {
      first.tabIndex = -1;
      first.focus({ preventScroll: true });
    }
  };
  const clearHash = () => location.hash && history.replaceState(null, '', location.pathname + location.search);
  function reset() {
    session++;
    clearTimeout(timer);
    stopCamera();
    if (channel) channel.onclose = channel.onmessage = null;
    channel?.close();
    pc?.close();
    pc = channel = undefined;
    urls.forEach((url) => URL.revokeObjectURL(url));
    urls = [];
    held = 0;
    clearHash();
    home();
  }
  addEventListener('pagehide', () => stopCamera());

  /** Shows the "can't reach each other" help if the devices haven't connected in 15 seconds. */
  const watch = (connection: RTCPeerConnection, mine: number) => {
    clearTimeout(timer);
    const fail = () => mine === session && say(t('drop.noLink'));
    timer = setTimeout(fail, 15_000);
    connection.addEventListener('connectionstatechange', () => connection.connectionState === 'failed' && fail());
  };

  /** A code box for when a camera isn't handy: copy it, or paste the other device's code. */
  const codeBox = (code: string) => {
    const row = element('div', 'drop-code');
    const copy = button(t('drop.copyCode'));
    copy.onclick = async () => {
      await navigator.clipboard.writeText(code).catch(() => {});
      copy.textContent = t('scan.copied');
      setTimeout(() => (copy.textContent = t('drop.copyCode')), 1500);
    };
    const output = element('output', 'drop-code-text', code);
    output.dataset.code = code;
    row.append(output, copy);
    return row;
  };
  const pasteBox = (onCode: (code: string) => void) => {
    const form = element('form', 'drop-paste');
    const input = Object.assign(element('input'), { type: 'text', autocomplete: 'off', spellcheck: false, name: 'code' });
    input.setAttribute('aria-label', t('drop.pasteLabel'));
    input.placeholder = t('drop.pasteLabel');
    const go = Object.assign(button(t('drop.connect')), { type: 'submit' as const });
    form.append(input, go);
    form.onsubmit = (event) => {
      event.preventDefault();
      if (input.value.trim()) onCode(codeFrom(input.value));
    };
    return form;
  };
  const cancelButton = () => Object.assign(button(t('drop.cancel')), { onclick: reset });

  function home() {
    const start = button(t('drop.start'), 'button primary');
    const join = button(t('drop.join'));
    const actions = element('div', 'actions');
    actions.append(start, join);
    const beta = element('p', 'drop-beta', t('drop.beta'));
    show(beta, element('p', 'drop-lede', t('drop.how')), actions, element('p', 'note', t('drop.sameWifi')));
    say('');
    start.onclick = () => void host();
    join.onclick = joinByCamera;
  }

  /** Device 1: shows its code, then scans (or is given) the other device's answer. */
  async function host() {
    const mine = session;
    say(t('drop.preparing'));
    let started: Awaited<ReturnType<typeof startOffer>>;
    try {
      started = await startOffer();
    } catch {
      return say(t('drop.noNetwork'));
    }
    if (mine !== session) return started.pc.close();
    pc = started.pc;
    if (!started.ticket.candidates.length) return say(t('drop.noNetwork'));
    const link = `${location.origin}${location.pathname}#j=${started.code}`;
    const cam = camera((text) => void finish(codeFrom(text)));
    stopCamera = cam.stop;
    const scan = button(t('drop.scanBack'), 'button primary');
    scan.onclick = async () => {
      if (!(await cam.start())) say(t('scan.noCamera'));
    };
    const actions = element('div', 'actions');
    actions.append(scan, cancelButton());
    show(
      element('p', 'drop-step', t('drop.step1')),
      qrCanvas(link),
      codeBox(started.code),
      element('p', 'drop-step', t('drop.step2')),
      actions,
      cam.video,
      pasteBox((code) => void finish(code)),
    );
    say('');
    const finish = async (code: string) => {
      cam.stop();
      let answer: Ticket;
      try {
        answer = await acceptAnswer(started.pc, code);
      } catch {
        return say(t('drop.badCode'));
      }
      if (mine !== session) return;
      watch(started.pc, mine);
      await connected(started.channel, started.ticket, answer, mine);
    };
  }

  /** Device 2: scans the first device's QR code with the in-page camera, or takes a pasted code. */
  function joinByCamera() {
    const cam = camera((text) => void join(codeFrom(text)));
    stopCamera = cam.stop;
    show(element('p', 'drop-step', t('drop.scanFirst')), cam.video, pasteBox((code) => void join(code)), cancelButton());
    void cam.start().then((ok) => ok || say(t('scan.noCamera')));
  }

  /** A FizzDrop link (opened from a phone's own camera app) never connects until the person agrees. */
  function confirmLink(code: string) {
    const go = button(t('drop.accept'), 'button primary');
    go.onclick = () => void join(code);
    const actions = element('div', 'actions');
    actions.append(go, cancelButton());
    show(element('p', 'drop-step', t('drop.linkAsk')), element('p', 'note', t('drop.linkWarn')), actions);
  }

  async function join(code: string) {
    stopCamera();
    const mine = session;
    say(t('drop.preparing'));
    let joined: Awaited<ReturnType<typeof answerOffer>>;
    try {
      joined = await answerOffer(code);
    } catch {
      return say(t('drop.badCode'));
    }
    if (mine !== session) return joined.pc.close();
    pc = joined.pc;
    show(element('p', 'drop-step', t('drop.showBack')), qrCanvas(joined.code), codeBox(joined.code), cancelButton());
    say('');
    watch(joined.pc, mine);
    const open = await joined.channel;
    if (mine === session) await connected(open, joined.ticket, joined.offer, mine);
  }

  /** Both devices: check the safety code, then files and text can go either way. */
  async function connected(link: RTCDataChannel, mine: Ticket, theirs: Ticket, own: number) {
    channel = link;
    link.binaryType = 'arraybuffer';
    say(t('drop.connecting'));
    if (link.readyState !== 'open') await new Promise((resolve) => link.addEventListener('open', resolve, { once: true }));
    if (own !== session) return;
    clearTimeout(timer);
    const code = await safetyCode(mine.fingerprint, theirs.fingerprint);
    const send = (message: object) => link.readyState === 'open' && link.send(JSON.stringify(message));

    // ---- Step 1: both people confirm the codes match; until then nothing else is accepted ----
    let iConfirmed = false;
    let theyConfirmed = false;
    const shown = element('p', 'drop-safety-box');
    shown.append(element('span', '', t('drop.safety')), element('code', 'drop-safety', code));
    const match = button(t('drop.match'), 'button primary');
    const differ = button(t('drop.differ'));
    differ.onclick = reset;
    const actions = element('div', 'actions');
    actions.append(match, differ);
    show(element('p', 'drop-step', t('drop.compare')), shown, element('p', 'note', t('drop.compareHint')), actions);
    say('');
    const ready = () => {
      if (iConfirmed && theyConfirmed) transfers();
      else if (iConfirmed) say(t('drop.waitOther'));
    };
    match.onclick = () => {
      iConfirmed = true;
      send({ t: 'ok' });
      ready();
    };
    link.onmessage = ({ data }) => {
      if (typeof data === 'string' && data === '{"t":"ok"}') {
        theyConfirmed = true;
        ready();
      }
    };
    link.onclose = () => own === session && say(t('drop.closed'));

    // ---- Step 2: transfers. Every file is offered, and sent only once the other side accepts ----
    function transfers() {
      const files = Object.assign(element('input'), { type: 'file', multiple: true, hidden: true });
      files.setAttribute('aria-label', t('drop.chooseFiles'));
      const choose = button(t('drop.chooseFiles'), 'button primary');
      choose.onclick = () => files.click();
      const text = element('textarea', 'drop-text');
      text.rows = 2;
      text.placeholder = t('drop.textLabel');
      text.setAttribute('aria-label', t('drop.textLabel'));
      const sendText = button(t('drop.sendText'));
      const end = button(t('drop.disconnect'));
      end.onclick = reset;
      const buttons = element('div', 'actions');
      buttons.append(choose, files, sendText, end);
      const list = element('ol', 'drop-list');
      list.setAttribute('aria-label', t('drop.transfers'));
      list.setAttribute('aria-live', 'polite');
      const linked = element('p', 'drop-linked');
      linked.append(element('strong', '', t('drop.connected')), document.createTextNode(` ${t('drop.safety')} `), element('code', 'drop-safety', code));
      show(linked, text, buttons, list);
      say('');

      const row = (direction: 'sent' | 'received', label: string, total?: number) => {
        const li = element('li', `drop-item ${direction}`);
        const name = element('span', 'drop-name');
        name.append(element('span', 'visually-hidden', `${t(direction === 'sent' ? 'drop.sent' : 'drop.received')}: `), document.createTextNode(label));
        name.id = `drop-${Math.random().toString(36).slice(2)}`;
        li.append(name);
        const bar = element('progress');
        if (total !== undefined) {
          bar.max = total || 1;
          bar.value = 0;
          bar.setAttribute('aria-labelledby', name.id);
          li.append(bar);
        }
        list.prepend(li);
        while (list.children.length > MAX_ROWS) list.lastElementChild!.remove();
        return { li, bar };
      };
      const fail = (li: HTMLLIElement, note: string) => {
        li.classList.add('done', 'failed');
        li.append(element('span', 'drop-note', note));
      };

      // Sending: one file at a time, in chunks, waiting whenever the link is busy.
      let nextId = 1;
      const answers = new Map<number, (yes: boolean) => void>();
      link.bufferedAmountLowThreshold = HIGH_WATER / 4;
      const drained = () =>
        link.bufferedAmount < HIGH_WATER || link.readyState !== 'open'
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              link.addEventListener('bufferedamountlow', () => resolve(), { once: true });
              link.addEventListener('close', () => resolve(), { once: true });
            });
      let queue = Promise.resolve();
      const sendFile = async (file: File) => {
        const id = nextId++;
        const { li, bar } = row('sent', `${file.name} (${size(file.size)})`, file.size);
        li.append(element('span', 'drop-note', t('drop.waiting')));
        const yes = await new Promise<boolean>((resolve) => {
          answers.set(id, resolve);
          send({ t: 'file', id, name: file.name, size: file.size });
        });
        li.querySelector('.drop-note')?.remove();
        if (!yes) return fail(li, t('drop.declined'));
        for (let offset = 0; offset < file.size; offset += CHUNK) {
          await drained();
          if (link.readyState !== 'open') return fail(li, t('drop.closed'));
          link.send(await file.slice(offset, offset + CHUNK).arrayBuffer());
          bar.value = Math.min(file.size, offset + CHUNK);
        }
        li.classList.add('done');
        notifyToolSuccess();
      };
      const enqueue = (list: Iterable<File>) => {
        for (const file of list)
          queue = queue.then(() => sendFile(file)).catch(() => void say(t('drop.closed')));
      };
      files.onchange = () => {
        enqueue(files.files ?? []);
        files.value = '';
      };
      stage.ondragover = (event) => event.preventDefault();
      stage.ondrop = (event) => {
        event.preventDefault();
        enqueue(event.dataTransfer?.files ?? []);
      };
      sendText.onclick = () => {
        const value = text.value.trim().slice(0, MAX_TEXT);
        if (!value) return;
        send({ t: 'text', value });
        row('sent', value.slice(0, 200)).li.classList.add('done');
        text.value = '';
        if (link.readyState === 'open') notifyToolSuccess();
      };

      // Receiving: JSON describes what comes next; binary messages are the accepted file's bytes.
      let incoming: Incoming | undefined;
      const protocolError = () => {
        say(t('drop.protocol'));
        reset();
      };
      link.onmessage = ({ data }) => {
        if (typeof data !== 'string') {
          if (!incoming || incoming.received + data.byteLength > incoming.size) return protocolError();
          incoming.parts.push(data);
          incoming.received += data.byteLength;
          incoming.bar.value = incoming.received;
          if (incoming.received === incoming.size) finished(incoming);
          return;
        }
        if (data.length > MAX_TEXT * 2) return protocolError();
        let message: { t?: unknown; id?: unknown; name?: unknown; size?: unknown; value?: unknown };
        try {
          message = JSON.parse(data);
        } catch {
          return protocolError();
        }
        if ((message.t === 'yes' || message.t === 'no') && typeof message.id === 'number') {
          answers.get(message.id)?.(message.t === 'yes');
          answers.delete(message.id);
        } else if (message.t === 'file' && typeof message.id === 'number' && typeof message.name === 'string' && Number.isSafeInteger(message.size) && (message.size as number) >= 0) {
          if (incoming) return protocolError(); // one file at a time
          offer(message.id, safeName(message.name), message.size as number);
        } else if (message.t === 'text' && typeof message.value === 'string') {
          const value = message.value.slice(0, MAX_TEXT);
          const { li } = row('received', value);
          const copy = button(t('drop.copy'));
          copy.onclick = () => void navigator.clipboard.writeText(value).catch(() => {});
          li.append(copy);
          li.classList.add('done');
          say(t('drop.gotText'));
          if (value) notifyToolSuccess();
        }
      };
      /** An incoming file waits for Accept, and only fits if this device has the memory for it. */
      const offer = (id: number, name: string, total: number) => {
        const { li, bar } = row('received', `${name} (${size(total)})`, total);
        if (held + total > inputBudget()) {
          send({ t: 'no', id });
          return fail(li, t('drop.tooBig', { max: size(inputBudget()) }));
        }
        const yes = button(t('drop.acceptFile'), 'button primary');
        const no = button(t('drop.decline'));
        li.append(yes, no);
        say(t('drop.incoming', { name }));
        yes.onclick = () => {
          yes.remove();
          no.remove();
          held += total;
          incoming = { id, name, size: total, parts: [], received: 0, row: li, bar };
          send({ t: 'yes', id });
          if (total === 0) finished(incoming);
        };
        no.onclick = () => {
          yes.remove();
          no.remove();
          send({ t: 'no', id });
          fail(li, t('drop.declined'));
        };
      };
      function finished(file: Incoming) {
        incoming = undefined;
        // Always a plain download: the other device can't make it open as a web page here.
        const url = URL.createObjectURL(new Blob(file.parts, { type: 'application/octet-stream' }));
        urls.push(url);
        const save = Object.assign(element('a', 'button primary', t('drop.save')), { href: url, download: file.name });
        save.setAttribute('aria-label', `${t('drop.save')} ${file.name}`);
        file.row.append(save);
        file.row.classList.add('done');
        say(t('drop.gotFile', { name: file.name }));
        notifyToolSuccess();
      }
      link.onclose = () => {
        if (own !== session) return;
        if (incoming) fail(incoming.row, t('drop.closed'));
        incoming = undefined;
        say(t('drop.closed'));
      };
    }
  }

  // Opened from a FizzDrop QR link: read the code, take it out of the address bar, then ask first.
  const shared = location.hash.startsWith('#j=') ? codeFrom(location.hash) : '';
  clearHash();
  if (shared) confirmLink(shared);
  else home();
}
