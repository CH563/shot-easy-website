// HEIC/HEIF decoding runs here so a 12 MP photo never freezes the page.
// heifer-js is a Rust WASM decoder (MIT OR Apache-2.0) that handles the
// iOS 18+ HDR gain-map (tmap) items the old libheif 1.10 build in
// heic2any 0.0.4 rejected with ERR_LIBHEIF.
import { decode } from 'heifer-js';

self.onmessage = async (event) => {
    const { id, buffer } = event.data;
    try {
        const { width, height, data } = await decode(new Uint8Array(buffer));
        const pixels = data instanceof Uint8ClampedArray ? data : new Uint8ClampedArray(data);
        self.postMessage({ id, width, height, data: pixels.buffer }, [pixels.buffer]);
    } catch (error) {
        self.postMessage({ id, error: error?.message || String(error) });
    }
};
