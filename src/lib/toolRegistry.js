import { workspaceLocales } from './toolLocales.js';
export { workspaceLocales };
import { convertModeLocales, getRelativeLocaleUrl } from './localePaths.js';

// Each row is one user-facing task, followed by other source slugs served
// by the same controls. Native tools keep their URLs and saved bookmarks.
export const groups = {
    pdf: [
        'merge-pdf', 'split-pdf extract-pdf-pages split-pdf-every-n-pages', 'compress-pdf', 'edit-pdf', 'redact-pdf',
        'reorder-pdf-pages', 'rotate-pdf', 'delete-pdf-pages',
        'add-page-numbers-to-pdf', 'watermark-pdf', 'ocr-pdf', 'document-scanner', 'pdf-to-scanned-pdf',
        'protect-pdf', 'unlock-pdf unlock-aadhaar-pdf unlock-pan-card-pdf unlock-bank-statement-pdf unlock-itr-pdf',
        'remove-pdf-metadata', 'view',
    ],
    convert: [
        'jpg-to-pdf png-to-pdf', 'pdf-to-jpg', 'pdf-to-png', 'pdf-to-word', 'pdf-to-powerpoint',
        'pdf-to-text', 'pdf-to-markdown', 'word-to-pdf', 'excel-to-pdf', 'text-to-pdf', 'markdown-to-pdf',
    ],
    office: [
        'notepad', 'word-to-html', 'word-to-markdown', 'excel-to-csv', 'csv-to-excel', 'excel-to-json',
        'json-to-excel', 'compress-word', 'remove-word-metadata', 'extract-images-from-word', 'compress-excel',
        'remove-excel-metadata', 'extract-images-from-excel', 'compress-powerpoint', 'remove-powerpoint-metadata',
        'extract-images-from-powerpoint',
    ],
    images: [
        'photo-editor', 'compress-image', 'compress-image-to-20kb compress-image-to-50kb compress-image-to-100kb',
        'resize-image', 'convert-image png-to-jpg jpg-to-png webp-to-jpg jpg-to-webp',
        'image-to-text', 'remove-background', 'make-background-white', 'blur-background',
        'remove-gif-background', 'whatsapp-sticker-maker', 'passport-photo-maker', 'collage-maker',
        'exif-viewer-remover', 'ai-metadata-remover', 'redact-image',
    ],
    video: [
        'video-editor merge-videos add-text-to-video add-music-to-video', 'compress-video',
        'extract-audio-from-video', 'video-for-reels', 'video-filters-effects video-voiceover', 'remove-video-background',
    ],
    audio: ['split-audio', 'merge-audio', 'audio-to-text', 'video-to-text', 'subtitle-generator', 'mp3-to-text'],
    more: [
        'qr-code-generator wifi-qr-code-generator upi-qr-code-generator whatsapp-qr-code-generator vcard-qr-code-generator',
        'qr-code-scanner', 'mermaid-to-image mermaid-to-png mermaid-to-svg', 'drop',
    ],
};

export const nativeRoutes = {
    'merge-pdf': '/pdf-tools/',
    'compress-pdf': '/pdf-tools/?mode=compress',
    'split-pdf': '/pdf-split/',
    'ocr-pdf': '/ocr-pdf/',
    'image-to-text': '/ocr-pdf/?mode=image',
    view: '/viewer/',
    'jpg-to-pdf': '/convert/?mode=images-to-pdf',
    'pdf-to-jpg': '/convert/?mode=pdf-to-jpg',
    'pdf-to-png': '/convert/?mode=pdf-to-images',
    'excel-to-csv': '/convert/?mode=xlsx-to-csv',
    'csv-to-excel': '/convert/?mode=csv-to-xlsx',
    'excel-to-json': '/convert/?mode=xlsx-to-json',
    'json-to-excel': '/convert/?mode=json-to-xlsx',
    'photo-editor': '/',
    'resize-image': '/#resize',
    'compress-image': '/image-compressor/',
    'compress-image-to-20kb': '/image-compressor/?mode=target',
    'convert-image': '/convert/',
    'remove-background': '/background-remover/',
    'blur-background': '/blur-background-online/',
    'video-editor': '/video-editor/',
    'compress-video': '/video-convert/?mode=compress',
    'extract-audio-from-video': '/video-convert/?mode=audio',
    'qr-code-generator': '/qr-code-generator/',
    'qr-code-scanner': '/qr-scanner/',
};

export const directory = Object.entries(groups).flatMap(([category, entries]) =>
    entries.map(entry => {
        const [slug, ...variants] = entry.split(' ');
        return { category, slug, variants };
    })
);

export const workspaces = directory.filter(({ slug }) => !Object.hasOwn(nativeRoutes, slug));

export function toolUrl(slug, locale) {
    const target = nativeRoutes[slug];
    if (!target) return getRelativeLocaleUrl(workspaceLocales.includes(locale) ? locale : 'en', '/tools/' + slug);
    const url = new URL(target, 'https://shoteasy.fun');
    // Prefer the dedicated page wherever the converter has a translation.
    // Otherwise keep the user in the localized tool with the mode selected.
    const mode = url.searchParams.get('mode');
    if (url.pathname === '/convert/' && mode && convertModeLocales.includes(locale)) {
        return getRelativeLocaleUrl(locale, '/convert/' + mode);
    }
    return getRelativeLocaleUrl(locale, url.pathname) + url.search + url.hash;
}
