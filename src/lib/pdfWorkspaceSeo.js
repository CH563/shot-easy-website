// Keep the on-page instructions and the search snippet in sync. The order
// of related tools follows the next task, independently of catalog order.
export const pdfWorkspaces = {
    'passport-photo-maker': {
        name: 'Passport Photo Maker – 35×45 mm & 2×2 in, Free Online',
        summary: 'Make a passport or visa photo free in your browser with 13 country presets — Russia and Schengen 35×45 mm, US 2×2 in, UK, Canada, China and more — white/blue/red background removed on your device, ICAO head guide, 300 DPI single photo or A4 print sheet. No upload, no sign-up.',
        keywords: 'passport photo maker, passport photo online, visa photo maker, 35x45 photo, 2x2 photo, id photo maker, passport size photo',
        related: ['remove-background', 'make-background-white', 'compress-image']
    },
    'video-to-text': {
        name: 'Video to Text – Transcribe Video Free, No Sign-Up',
        summary: 'Transcribe video to text online for free, right in your browser. Speech is transcribed on your device with Whisper — no upload, no account. Export TXT, SRT or VTT. Works best on clear English speech.',
        keywords: 'video to text, transcribe video, transcribe video to text, free video transcription, video transcript generator',
        related: ['subtitle-generator', 'audio-to-text', 'mp3-to-text']
    },
    'subtitle-generator': {
        name: 'Subtitle Generator – Generate Subtitles Free',
        summary: 'Generate SRT or VTT subtitles from a video or audio file, free in your browser. Whisper runs on your device — no upload, no account, no watermark. Works best on clear English speech.',
        keywords: 'subtitle generator, generate subtitles, auto subtitle generator, create subtitles online, srt generator',
        related: ['video-to-text', 'audio-to-text', 'mp3-to-text']
    },
    'mp3-to-text': {
        name: 'MP3 to Text – Transcribe MP3 Free, No Sign-Up',
        summary: 'Transcribe an MP3 recording to text for free in your browser. Whisper runs locally — no upload, no account. Export TXT, SRT or VTT. Works best on clear English speech.',
        keywords: 'mp3 to text, transcribe mp3, mp3 transcription, audio to text free',
        related: ['audio-to-text', 'video-to-text', 'subtitle-generator']
    },
    'audio-to-text': {
        name: 'Audio to Text – Transcribe Audio Free, No Sign-Up',
        summary: 'Transcribe audio to text online for free, in your browser. Whisper runs on your device — no upload, no account. Export TXT, SRT or VTT. Works best on clear English speech.',
        keywords: 'audio to text, transcribe audio, speech to text, transcribe audio to text free',
        related: ['video-to-text', 'subtitle-generator', 'mp3-to-text']
    },
    'ai-metadata-remover': {
        name: 'AI Metadata Remover – Remove C2PA & AI Labels from Images',
        summary: 'Remove AI metadata from an image: C2PA content credentials, XMP DigitalSourceType tags, EXIF and GPS. Free, no sign-up, and files never leave your browser. Pixel watermarks such as SynthID cannot be removed.',
        keywords: 'ai metadata remover, remove ai metadata, remove ai label, c2pa remover, ai metadata cleaner, remove ai detection from image',
        related: ['exif-viewer-remover', 'redact-image', 'compress-image']
    },
    'exif-viewer-remover': {
        name: 'EXIF Viewer & Metadata Remover',
        summary: 'Inspect camera, date, software and GPS tags, check for AI metadata (C2PA, XMP), then strip it all locally in your browser.',
        keywords: 'exif viewer, exif remover, metadata remover, remove gps from photo',
        related: ['ai-metadata-remover', 'redact-image', 'compress-image']
    },
    'edit-pdf': {
        name: 'Edit PDF Online',
        summary: 'Change existing PDF text, type a new note or cover a typo with whiteout. For sensitive content, use the PDF redaction tool instead.',
        keywords: 'PDF editor, edit PDF text, add text to PDF',
        related: ['redact-pdf', 'watermark-pdf', 'add-page-numbers-to-pdf']
    },
    'redact-pdf': {
        name: 'Redact PDF Online',
        summary: 'Mark text, signatures or photos to black out. Export a new PDF and review the marked areas before sharing the file.',
        keywords: 'redact PDF, black out text in PDF, PDF redaction tool',
        related: ['remove-pdf-metadata', 'delete-pdf-pages', 'protect-pdf']
    },
    'reorder-pdf-pages': {
        name: 'Rearrange PDF Pages',
        summary: 'Enter page numbers or ranges in the order you want. For example, use 3,1-2 to move page three to the front of a three-page PDF.',
        keywords: 'rearrange PDF pages, reorder PDF pages, change PDF page order',
        related: ['rotate-pdf', 'delete-pdf-pages', 'add-page-numbers-to-pdf']
    },
    'rotate-pdf': {
        name: 'Rotate PDF Pages Online',
        summary: 'Turn a sideways scan by 90° or flip an upside-down page by 180°. Apply the rotation to selected pages or the whole PDF and save a copy.',
        keywords: 'rotate PDF, rotate a single PDF page, rotate PDF 90 degrees',
        related: ['reorder-pdf-pages', 'delete-pdf-pages', 'merge-pdf']
    },
    'delete-pdf-pages': {
        name: 'Remove Pages from PDF',
        summary: 'Delete a blank page or remove several pages at once. Enter numbers or ranges such as 2,7-9 and save the remaining pages as a new PDF.',
        keywords: 'remove pages from PDF, delete PDF pages, remove blank PDF page',
        related: ['split-pdf', 'reorder-pdf-pages', 'merge-pdf']
    },
    'add-page-numbers-to-pdf': {
        name: 'Add Page Numbers to PDF',
        summary: 'Choose the position, starting number and numbering style. Include the page count to help readers navigate a merged PDF.',
        keywords: 'add page numbers to PDF, number PDF pages, PDF page numbering',
        related: ['merge-pdf', 'reorder-pdf-pages', 'watermark-pdf']
    },
    'watermark-pdf': {
        name: 'Add a Watermark to PDF',
        summary: 'Type a label such as DRAFT or CONFIDENTIAL and adjust its opacity. Apply the text watermark to every page of your PDF.',
        keywords: 'watermark PDF, add text watermark to PDF, draft watermark',
        related: ['edit-pdf', 'add-page-numbers-to-pdf', 'protect-pdf']
    },
    'document-scanner': {
        name: 'Scan to PDF with a Camera or Photos',
        summary: 'Use your camera or select photos of paper documents. Adjust the corners, choose a filter and save the pages together as a PDF.',
        keywords: 'scan to PDF, online document scanner, photo to PDF',
        related: ['ocr-pdf', 'compress-pdf', 'jpg-to-pdf']
    },
    'pdf-to-scanned-pdf': {
        name: 'Convert PDF to Scanned PDF',
        summary: 'Render each page as an image in a new PDF. Choose colour or grayscale and set the resolution to balance text clarity and file size.',
        keywords: 'PDF to scanned PDF, rasterize PDF, image-only PDF',
        related: ['compress-pdf', 'pdf-to-jpg', 'ocr-pdf']
    },
    'protect-pdf': {
        name: 'Password Protect PDF',
        summary: 'Set a password to open your PDF. Save the encrypted copy and keep the password somewhere safe before sending the file.',
        keywords: 'password protect PDF, encrypt PDF, add password to PDF',
        related: ['redact-pdf', 'remove-pdf-metadata', 'unlock-pdf']
    },
    'unlock-pdf': {
        name: 'Unlock PDF with Your Password',
        summary: 'Enter the current password to open a protected PDF and save a copy that opens without it. You need the correct password to continue.',
        keywords: 'unlock PDF, remove PDF password, save unlocked PDF',
        related: ['protect-pdf', 'edit-pdf', 'merge-pdf']
    },
    'remove-pdf-metadata': {
        name: 'Remove PDF Metadata',
        summary: 'Clear document properties such as author, title, software and XMP metadata. Check the visible page content separately before sharing.',
        keywords: 'PDF metadata remover, remove PDF metadata, remove author from PDF',
        related: ['redact-pdf', 'protect-pdf', 'view']
    },
    'pdf-to-word': {
        name: 'PDF to Word Converter',
        summary: 'Extract PDF text into an editable Word document (.docx). Page layouts may change. For scanned pages, run OCR first.',
        keywords: 'PDF to Word, PDF to DOCX, convert PDF to editable Word',
        related: ['word-to-pdf', 'ocr-pdf', 'pdf-to-text']
    },
    'pdf-to-powerpoint': {
        name: 'PDF to PowerPoint Converter',
        summary: 'Convert each PDF page into a full-slide image in a PowerPoint file (.pptx). The slide preserves the layout, with text embedded in the image.',
        keywords: 'PDF to PowerPoint, PDF to PPTX, PDF pages to slides',
        related: ['compress-powerpoint', 'pdf-to-png', 'pdf-to-text']
    },
    'pdf-to-text': {
        name: 'PDF to Text Converter',
        summary: 'Extract selectable text from a PDF and download a plain text file (.txt). If the pages are scans or photos, try OCR first.',
        keywords: 'PDF to text, PDF to TXT, extract text from PDF',
        related: ['ocr-pdf', 'pdf-to-word', 'pdf-to-markdown']
    },
    'pdf-to-markdown': {
        name: 'PDF to Markdown Converter',
        summary: 'Turn PDF text into a Markdown file (.md) with headings and lists. Check the result in your editor before publishing.',
        keywords: 'PDF to Markdown, PDF to MD, extract Markdown from PDF',
        related: ['markdown-to-pdf', 'word-to-markdown', 'pdf-to-text']
    },
    'word-to-pdf': {
        name: 'Word to PDF Converter',
        summary: 'Open a Word document (.docx), review the page layout in the print preview and choose Save as PDF to create a copy.',
        keywords: 'Word to PDF, DOCX to PDF, save Word as PDF',
        related: ['pdf-to-word', 'compress-pdf', 'merge-pdf']
    },
    'excel-to-pdf': {
        name: 'Excel to PDF Converter',
        summary: 'Print all worksheets in an Excel workbook (.xlsx) to one PDF. Review the page breaks and choose Save as PDF in the print window.',
        keywords: 'Excel to PDF, XLSX to PDF, save all Excel sheets as PDF',
        related: ['excel-to-csv', 'merge-pdf', 'add-page-numbers-to-pdf']
    },
    'text-to-pdf': {
        name: 'Text to PDF Converter',
        summary: 'Choose a plain text file (.txt) and check the page preview. Select Save as PDF in the print window to keep a formatted copy.',
        keywords: 'text to PDF, TXT to PDF, convert text file to PDF',
        related: ['pdf-to-text', 'notepad', 'markdown-to-pdf']
    },
    'markdown-to-pdf': {
        name: 'Markdown to PDF Converter',
        summary: 'Render a Markdown file (.md) as a formatted document. Check the print preview and choose Save as PDF to export it.',
        keywords: 'Markdown to PDF, MD to PDF, print Markdown to PDF',
        related: ['pdf-to-markdown', 'word-to-markdown', 'text-to-pdf']
    }
};

const localNote = {
    'zh-CN': '文件在本机处理，无需上传。',
    de: 'Die Datei bleibt auf deinem Gerät.',
    es: 'El archivo se procesa en tu dispositivo, sin subirlo a un servidor.',
    fr: 'Le fichier est traité sur votre appareil, sans envoi à un serveur.',
    hi: 'फ़ाइल आपके डिवाइस पर ही प्रोसेस होती है।',
    id: 'File diproses langsung di perangkat Anda tanpa diunggah.',
    ja: 'ファイルは端末上で処理され、アップロードは不要です。',
    ko: '파일을 업로드하지 않고 기기에서 처리합니다.',
    'pt-br': 'O arquivo é processado no seu dispositivo, sem envio ao servidor.',
    vn: 'Tệp được xử lý ngay trên thiết bị của bạn, không cần tải lên.'
};

export function workspaceMetadata(tool, locale, category) {
    const page = pdfWorkspaces[tool.slug];
    const name = page && locale === 'en' ? page.name : tool.name;
    const description = page && locale === 'en' ? page.summary : tool.summary;
    const context = page && !/pdf/i.test(name) ? ' – ' + category : '';
    const keywords = page && locale === 'en' ? page.keywords : [name, category].join(', ');
    return {
        name,
        title: name + context + ' | ShotEasy',
        description: page && localNote[locale] ? description + ' ' + localNote[locale] : description,
        keywords,
        relatedSlugs: page?.related
    };
}
