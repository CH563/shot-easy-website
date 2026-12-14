// Direct device-to-device connection with no server in between. Each side's connection details
// (ICE username/password, DTLS certificate fingerprint and local network candidates) travel as a
// short code inside a QR code, scanned by the other device's camera. The browser's WebRTC link is
// encrypted with DTLS, and because the certificate fingerprints arrive by camera rather than over a
// network, nobody in between can swap them: there is no server to trust.

export interface Ticket {
  /** 'o' for the device that starts (offer), 'a' for the one that answers. */
  role: 'o' | 'a';
  ufrag: string;
  pwd: string;
  /** SHA-256 certificate fingerprint, 32 bytes. */
  fingerprint: Uint8Array;
  /** "address port" pairs of UDP host candidates, for example "3f2b…-1c.local 54321". */
  candidates: string[];
}

const VERSION = 1;
const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64url = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

/** The parts of a local SDP that the other side needs, read from the browser's own description. */
export function ticketFromSdp(sdp: string, role: Ticket['role']): Ticket {
  const line = (name: string) => new RegExp(`^a=${name}:(.+)$`, 'm').exec(sdp)?.[1].trim() ?? '';
  const hex = /^a=fingerprint:sha-256 ([0-9A-F:]+)$/im.exec(sdp)?.[1] ?? '';
  const fingerprint = Uint8Array.from(hex.split(':').filter(Boolean), (h) => parseInt(h, 16));
  // Likeliest to work first: private IPv4 and .local names, then the rest (IPv6, VPNs, link-local).
  const rank = (address: string) => (/^(10|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(address) || address.endsWith('.local') ? 0 : address.includes(':') ? 2 : 1);
  const candidates = [...sdp.matchAll(/^a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host/gim)]
    .map(([, address, port]) => ({ address, text: `${address} ${port}` }))
    .sort((a, b) => rank(a.address) - rank(b.address))
    .map((c) => c.text);
  const ticket = { role, ufrag: line('ice-ufrag'), pwd: line('ice-pwd'), fingerprint, candidates };
  if (!ticket.ufrag || !ticket.pwd || fingerprint.length !== 32) throw new Error('BAD_SDP');
  // The rebuilt SDP assumes the usual DTLS roles; refuse anything else rather than guess.
  if (role === 'a' && line('setup') !== 'active') throw new Error('BAD_SDP');
  return ticket;
}

/** A ticket as compact text for a QR code. */
export function encodeTicket(t: Ticket): string {
  const json = JSON.stringify([VERSION, t.role, t.ufrag, t.pwd, b64url(t.fingerprint), t.candidates.slice(0, 6)]);
  return b64url(new TextEncoder().encode(json));
}

/** Reads a ticket back, checking every field, since it comes from a camera and could be anything. */
export function decodeTicket(text: string): Ticket {
  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder().decode(unb64url(text.trim())));
  } catch {
    throw new Error('BAD_CODE');
  }
  if (!Array.isArray(parsed) || parsed[0] !== VERSION) throw new Error('BAD_CODE');
  const [, role, ufrag, pwd, fp, candidates] = parsed as [number, unknown, unknown, unknown, unknown, unknown];
  const ice = /^[A-Za-z0-9+/]{4,256}$/;
  const fingerprint = typeof fp === 'string' && /^[\w-]{43}$/.test(fp) ? unb64url(fp) : new Uint8Array();
  const okCandidates =
    Array.isArray(candidates) && candidates.length <= 6 && candidates.every((c) => typeof c === 'string' && /^[\w.:-]{1,80} \d{1,5}$/.test(c));
  if ((role !== 'o' && role !== 'a') || typeof ufrag !== 'string' || !ice.test(ufrag) || typeof pwd !== 'string' || !ice.test(pwd) || fingerprint.length !== 32 || !okCandidates)
    throw new Error('BAD_CODE');
  return { role, ufrag, pwd, fingerprint, candidates: candidates as string[] };
}

/** The other side's SDP, rebuilt from its ticket: one data channel, nothing else. */
export function sdpFromTicket(t: Ticket): string {
  const hex = [...t.fingerprint].map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(':');
  return [
    'v=0',
    `o=- ${Date.now()} 2 IN IP4 127.0.0.1`,
    's=-',
    't=0 0',
    'a=group:BUNDLE 0',
    'a=msid-semantic: WMS',
    'm=application 9 UDP/DTLS/SCTP webrtc-datachannel',
    'c=IN IP4 0.0.0.0',
    `a=ice-ufrag:${t.ufrag}`,
    `a=ice-pwd:${t.pwd}`,
    `a=fingerprint:sha-256 ${hex}`,
    `a=setup:${t.role === 'o' ? 'actpass' : 'active'}`,
    'a=mid:0',
    'a=sctp-port:5000',
    'a=max-message-size:262144',
    ...t.candidates.map((c, i) => {
      const [address, port] = c.split(' ');
      return `a=candidate:${i + 1} 1 udp ${2122260223 - i} ${address} ${port} typ host generation 0`;
    }),
    '',
  ].join('\r\n');
}

/**
 * A 12-digit code both screens show; it matches only if nobody swapped a connection code. 40 bits
 * of the hash, so an attacker in the middle can't search for a certificate pair that collides.
 */
export async function safetyCode(a: Uint8Array, b: Uint8Array): Promise<string> {
  const [x, y] = [b64url(a), b64url(b)].sort();
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(x + y)));
  const n = hash.slice(0, 5).reduce((value, byte) => value * 256 + byte, 0); // 0 … 2^40-1, exact in a double
  return String(n % 1e12).padStart(12, '0').replace(/(\d{3})(?=\d)/g, '$1 ');
}

/** Waits until the browser has found its local network addresses (no STUN: same Wi-Fi only). */
export function gathered(pc: RTCPeerConnection, ms = 4000): Promise<void> {
  return new Promise((resolve) => {
    if (pc.iceGatheringState === 'complete') return resolve();
    const done = () => pc.iceGatheringState === 'complete' && resolve();
    pc.addEventListener('icegatheringstatechange', done);
    setTimeout(resolve, ms);
  });
}

/** Starts a connection and returns the code to show as a QR. */
export async function startOffer() {
  const pc = new RTCPeerConnection({ iceServers: [] });
  const channel = pc.createDataChannel('fizzdoc', { ordered: true });
  await pc.setLocalDescription(await pc.createOffer());
  await gathered(pc);
  const ticket = ticketFromSdp(pc.localDescription!.sdp, 'o');
  return { pc, channel, ticket, code: encodeTicket(ticket) };
}

/** Answers a scanned offer code; returns the code to show back. */
export async function answerOffer(code: string) {
  const offer = decodeTicket(code);
  if (offer.role !== 'o') throw new Error('BAD_CODE');
  const pc = new RTCPeerConnection({ iceServers: [] });
  const channel = new Promise<RTCDataChannel>((resolve) => pc.addEventListener('datachannel', (e) => resolve(e.channel), { once: true }));
  await pc.setRemoteDescription({ type: 'offer', sdp: sdpFromTicket(offer) });
  await pc.setLocalDescription(await pc.createAnswer());
  await gathered(pc);
  const ticket = ticketFromSdp(pc.localDescription!.sdp, 'a');
  return { pc, channel, ticket, offer, code: encodeTicket(ticket) };
}

/** Finishes the starting side once the answer code is scanned. */
export async function acceptAnswer(pc: RTCPeerConnection, code: string): Promise<Ticket> {
  const answer = decodeTicket(code);
  if (answer.role !== 'a') throw new Error('BAD_CODE');
  await pc.setRemoteDescription({ type: 'answer', sdp: sdpFromTicket(answer) });
  return answer;
}
