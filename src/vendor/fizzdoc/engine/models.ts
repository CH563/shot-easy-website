// Only model weights are fetched from the pinned public release. Verify the
// assembled file against our local manifest before saving it for inference.
const release = 'https://raw.githubusercontent.com/kingrishabdugar/fizzdoc/64d88072ad870606c243999a5003064c64fbb37e/public';

export function modelPart(url: string) {
  const { pathname } = new URL(url);
  return pathname.includes('/ort/') ? url : release + pathname;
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
