# Browser tools in ShotEasy

Adapted from [Fizzdoc by Rishab Dugar](https://github.com/kingrishabdugar/fizzdoc/tree/64d88072ad870606c243999a5003064c64fbb37e), revision 64d88072ad870606c243999a5003064c64fbb37e.
The Apache 2.0 license, attribution and upstream third-party notices are in [public/licenses/fizzdoc](../../../public/licenses/fizzdoc/).
The original ShotEasy code retains its MIT license.

This directory contains the engines, editors and UI strings needed by the new workspaces.
ShotEasy provides the navigation, directory, locale routing, file chooser, paste handling and layout.
The upstream site shell, analytics, offline registration and duplicate editors are excluded.
The route and preset mapping lives in src/lib/toolRegistry.js.
The metadata JSON files contain only the fields used in this integration.

## Adding or updating a tool

- Check [the registry](../../lib/toolRegistry.js) for an existing task. A row starts with the primary slug. Subsequent slugs are aliases for search. Use `nativeRoutes` for a ShotEasy tool that already handles the task, including the relevant mode in the URL.
- Update `tools.json`, the translations and the registry together. Check the controls in the destination tool, especially when importing a new preset. The directory, search API, related links and sitemap share this registry.
- Run `node --test tests/tool-library.test.mjs`. With `NAVIGATION_BASE_URL` set to a loopback preview, the suite also requests every localized workspace and checks the existing modes and invalid routes. Run the full suite against a production build before shipping.

## Runtime dependencies

PDF operations use browser workers. Conversions that use the browser print dialog require the user to choose Save as PDF. The separate image text selection mode uses English Tesseract data. The original OCR editor remains available.

Speech recognition and background removal download model parts on first use. Vercel builds [mirror](../../../integrations/tool-models.mjs) Whisper Tiny and U²-Net small on the site after checking each file's SHA-256 digest. Set `SHOTEASY_MIRROR_MODELS=1` to enable this for local builds or `0` to skip it on Vercel. If the mirror is unavailable at build time, the browser uses the pinned upstream revision. The browser checks the assembled files in both cases. Change the revision, manifests in `public/whisper` and `public/bg`, and worker cache names together when upgrading. The local WASM, OCR and FFmpeg assets are emitted by [the Vite plugin](../../../integrations/tool-assets.mjs).

Device transfer uses a WebRTC connection after pairing. Files go to the selected peer. The camera and audio recorder require user permission and a secure context.
