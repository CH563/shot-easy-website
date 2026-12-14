import { modelSource } from './modelSource';

export type Wanted = { url: string; size: number; parts: string[]; sha256?: string };
interface Manifest {
  mirrored?: boolean;
  files: { path: string; size: number; parts: string[]; sha256: string }[];
}

export async function listing(base: string): Promise<Wanted[]> {
  const manifest: Manifest = await (await fetch(base + 'manifest.json')).json();
  const source = manifest.mirrored ? base : modelSource + new URL(base).pathname.slice(1);
  return manifest.files.map(file => ({
    url: base + file.path,
    size: file.size,
    sha256: file.sha256,
    parts: file.parts.map(part => source + part),
  }));
}

export async function cacheModel(cache: Cache, file: { url: string; sha256?: string }, chunks: Uint8Array[]) {
  const data = new Blob(chunks as BlobPart[], { type: 'application/octet-stream' });
  if (file.sha256) {
    const digest = await crypto.subtle.digest('SHA-256', await data.arrayBuffer());
    const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    if (hash !== file.sha256) throw new Error('Model integrity check failed');
  }
  await cache.put(file.url, new Response(data));
}
