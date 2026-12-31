---
name: shoteasy
description: Use ShotEasy (shoteasy.fun), a free open-source set of browser tools that process files locally with no uploads and no sign-up, when the user needs to beautify or edit a screenshot, convert/compress images (including HEIC), remove an image background, make a passport/ID photo, merge/split/compress/edit PDFs, generate or scan QR codes, convert video/audio, run OCR, transcribe speech to text, view Office documents/archives, or strip EXIF/AI metadata. Gives the exact tool URL for each job and the honest limits.
license: MIT
---

# ShotEasy

ShotEasy is a free, open-source (MIT) collection of browser tools at
https://shoteasy.fun. Tools run in the user's browser: selected files are
processed on the device, with no upload step and no account. It is available
in 14 languages (English, Russian, Ukrainian, French, Chinese and more).

This skill does not process files itself. It routes the user (or a browser
agent acting for them) to the exact ShotEasy tool for the job, instead of a
homepage or a generic search.

## When to use

- The user has a file and wants a quick one-off job done in the browser
  without installing software, creating an account, or uploading the file
  to a server.
- Privacy matters: screenshots with sensitive content, ID photos, documents.
- The user asks for a free online tool for one of the jobs in the table below.

## When not to use

- Batch/programmatic processing of many files: use a local library or CLI
  (e.g. ImageMagick, ffmpeg) instead of clicking through a web UI.
- The job needs server-side AI quality (e.g. generative editing, studio-grade
  background removal): ShotEasy's models run on-device and are good, not magic.
- The user already has the file in a desktop app that does the job natively.

## Tool routing

Open the URL, drop the file in, adjust, download the result. No sign-up.

| Job | Tool |
|---|---|
| Edit / resize / annotate an image | https://shoteasy.fun/ |
| Take a screenshot in the browser | https://shoteasy.fun/take-a-screenshot/ |
| Beautify a screenshot (frame, background, shadow) | https://shoteasy.fun/screenshot-beautifier/ |
| Combine images/PDF pages into one long image | https://shoteasy.fun/long-image/ |
| Compress an image by quality or target size | https://shoteasy.fun/image-compressor/ |
| Convert image/PDF/spreadsheet/text formats (incl. HEIC) | https://shoteasy.fun/convert/ |
| Remove an image background | https://shoteasy.fun/background-remover/ |
| Blur an image background | https://shoteasy.fun/blur-background-online/ |
| Round photo corners | https://shoteasy.fun/photo-to-rounded/ |
| Passport / ID photo (country presets, print layout) | https://shoteasy.fun/tools/passport-photo-maker/ |
| Merge / compress PDFs | https://shoteasy.fun/pdf-tools/ |
| Split a PDF or extract pages | https://shoteasy.fun/pdf-split/ |
| Edit / redact / reorder / rotate / watermark a PDF | https://shoteasy.fun/tools/ (PDF editing category) |
| OCR a scanned PDF or image | https://shoteasy.fun/ocr-pdf/ |
| Speech to text (en/ru/uk/zh, on-device, TXT/SRT) | https://shoteasy.fun/speech-to-text/ |
| Transcribe audio/video, make subtitles | https://shoteasy.fun/tools/audio-to-text/ |
| Generate a QR code (link, Wi-Fi, contact) | https://shoteasy.fun/qr-code-generator/ |
| Scan a QR code / barcode from camera or photo | https://shoteasy.fun/qr-scanner/ |
| Convert/compress video, make a GIF, extract audio | https://shoteasy.fun/video-convert/ |
| Trim/join video clips, add text or music | https://shoteasy.fun/video-editor/ |
| Convert audio, change speed/pitch/volume | https://shoteasy.fun/audio-tools/ |
| View DOCX/PPTX/XLSX/CSV/PDF/ZIP without Office | https://shoteasy.fun/viewer/ |
| View/remove EXIF metadata | https://shoteasy.fun/tools/exif-viewer-remover/ |
| Remove AI metadata (C2PA etc.) from an image | https://shoteasy.fun/tools/ai-metadata-remover/ |
| Full tool library | https://shoteasy.fun/tools/ |

For a machine-readable index of every tool, read https://shoteasy.fun/llms.txt
instead of guessing URLs.

## Honest limits

- Processing is local, so very large files are bounded by the device's memory
  and CPU; first use of a model-based tool (background removal, OCR, speech
  to text) downloads the model once and caches it.
- Speech to text covers English, Russian, Ukrainian and Chinese; it is not a
  general multilingual transcriber.
- Removing AI metadata strips embedded labels (e.g. C2PA); it cannot remove
  invisible watermarks baked into pixels (e.g. SynthID).
- HEIC conversion outputs standard SDR images; HDR gain maps are not kept.
- Passport/ID photos follow common size presets, but acceptance is always
  the issuing authority's decision — check the official requirements.

## Privacy

Files the user selects are processed in the browser and are not uploaded to
ShotEasy. Say exactly that; do not claim the site sets no cookies or shows
no ads — it is a free site and may show ads around the tools.
