import { pdfCatalogCopy } from './pdfCatalogCopy';
import { directory, toolUrl } from './toolRegistry';
import tools from '../vendor/fizzdoc/tools.json';
import type { Tool } from '../vendor/fizzdoc/site';
import { UI, fill, type UiKey, type Strings } from '../vendor/fizzdoc/i18n';

type Catalog = { ui: Strings; tools: Record<string, Partial<Pick<Tool, 'name' | 'summary' | 'action'>>> };
const translations = import.meta.glob<Catalog>('../vendor/fizzdoc/i18n/*.json', { eager: true, import: 'default' });
const base = new Map((tools as Tool[]).map(tool => [tool.slug, tool]));

const text = {
    en: ['Tool library', 'PDF tools', 'Convert PDF', 'Office', 'Images', 'Video', 'Audio', 'QR & utilities', 'All', 'No tools found', 'Clear', 'Related tools'],
    'zh-CN': ['工具库', 'PDF 工具', 'PDF 转换', '办公文档', '图片', '视频', '音频', '二维码与实用工具', '全部', '没有匹配的工具', '清空', '相关工具'],
    ru: ['Все инструменты', 'PDF', 'Конвертация PDF', 'Офис', 'Изображения', 'Видео', 'Аудио', 'QR и другое', 'Все', 'Ничего не найдено', 'Очистить', 'Похожие инструменты'],
    uk: ['Інструменти', 'PDF', 'Конвертація PDF', 'Офіс', 'Зображення', 'Відео', 'Аудіо', 'QR та інше', 'Усі', 'Нічого не знайдено', 'Очистити', 'Схожі інструменти'],
    es: ['Herramientas', 'Herramientas PDF', 'Convertir PDF', 'Oficina', 'Imágenes', 'Vídeo', 'Audio', 'QR y utilidades', 'Todo', 'Sin resultados', 'Borrar', 'Relacionadas'],
    fr: ['Outils', 'Outils PDF', 'Convertir un PDF', 'Bureautique', 'Images', 'Vidéo', 'Audio', 'QR et utilitaires', 'Tout', 'Aucun résultat', 'Effacer', 'Outils associés'],
    de: ['Werkzeuge', 'PDF-Tools', 'PDF konvertieren', 'Office', 'Bilder', 'Video', 'Audio', 'QR & mehr', 'Alle', 'Keine Treffer', 'Löschen', 'Weitere Tools'],
    'pt-br': ['Ferramentas', 'Ferramentas PDF', 'Converter PDF', 'Escritório', 'Imagens', 'Vídeo', 'Áudio', 'QR e utilitários', 'Tudo', 'Nenhum resultado', 'Limpar', 'Ferramentas relacionadas'],
    ja: ['ツール一覧', 'PDF ツール', 'PDF 変換', '文書', '画像', '動画', '音声', 'QR と便利ツール', 'すべて', '見つかりません', 'クリア', '関連ツール'],
    ko: ['도구 모음', 'PDF 도구', 'PDF 변환', '문서', '이미지', '동영상', '오디오', 'QR 및 기타', '전체', '검색 결과 없음', '지우기', '관련 도구'],
    hi: ['सभी टूल', 'PDF टूल', 'PDF बदलें', 'ऑफ़िस', 'चित्र', 'वीडियो', 'ऑडियो', 'QR और अन्य', 'सभी', 'कोई टूल नहीं मिला', 'हटाएँ', 'संबंधित टूल'],
    id: ['Semua alat', 'Alat PDF', 'Konversi PDF', 'Kantor', 'Gambar', 'Video', 'Audio', 'QR dan lainnya', 'Semua', 'Tidak ada hasil', 'Hapus', 'Alat terkait'],
    vn: ['Thư viện công cụ', 'Công cụ PDF', 'Chuyển đổi PDF', 'Văn phòng', 'Hình ảnh', 'Video', 'Âm thanh', 'QR và tiện ích', 'Tất cả', 'Không có kết quả', 'Xóa', 'Công cụ liên quan'],
};
export function libraryCopy(lang: string) {
    const [title, pdf, convert, office, images, video, audio, more, all, empty, clear, related] = text[lang as keyof typeof text] ?? text.en;
    return { title, categories: { pdf, convert, office, images, video, audio, more } as Record<string, string>, all, empty, clear, related };
}

// Summaries describe the combined ShotEasy tools, including existing modes.
const combined: Record<string, [string, string, string, string]> = {
    'jpg-to-pdf': ['Images to PDF', 'Combine JPG, PNG and other images into one PDF.', '图片转 PDF', '将 JPG、PNG 等图片合并为一个 PDF。'],
    'compress-image-to-20kb': ['Compress to a size', 'Choose 20, 50, 100 KB or your own limit.', '按大小压缩图片', '选择 20、50、100 KB 或自定义大小。'],
    'audio-to-text': ['Audio to Text', 'Transcribe speech from audio or video, locally in your browser.', '音频转文字', '在浏览器本地把音频或视频语音转成文字。'],
    'video-to-text': ['Video to Text', 'Transcribe a video to text free, in your browser. No upload.', '视频转文字', '在浏览器免费把视频语音转成文字，不上传。'],
    'subtitle-generator': ['Subtitle Generator', 'Generate SRT or VTT subtitles from video or audio, locally.', '字幕生成器', '在本地从视频或音频生成 SRT、VTT 字幕。'],
    'mp3-to-text': ['MP3 to Text', 'Transcribe an MP3 recording to text, free and local.', 'MP3 转文字', '免费在本地把 MP3 录音转成文字。'],
    'video-editor': ['Video editor', 'Trim, join clips, add text and music on a timeline.', '视频编辑器', '在时间线上剪辑、拼接、添加文字和音乐。'],
    'video-filters-effects': ['Video effects & voiceover', 'Add filters, picture in picture or a recorded voiceover.', '视频特效与配音', '添加滤镜、画中画或录制旁白。'],
    'qr-code-generator': ['QR code generator', 'Create codes for links, Wi-Fi, UPI, WhatsApp and contacts.', '二维码生成器', '为链接、Wi-Fi、UPI、WhatsApp 和联系人生成二维码。'],
    'qr-code-scanner': ['QR & barcode scanner', 'Read codes from a photo or camera.', '二维码和条码扫描', '上传图片或打开相机识别条码。'],
    'drop': ['Device transfer', 'Send directly between two devices on the same network.', '设备互传', '通过二维码配对，在同一网络的两台设备间直接传输文件。'],
    'split-pdf': ['Split & extract PDF', 'Extract pages or split a document at regular intervals.', '拆分与提取 PDF', '按页码提取，或每隔指定页数拆分文档。'],
    'compress-pdf': ['Compress PDF', 'Optimize a PDF and compare its file size.', '压缩 PDF', '优化 PDF 并查看压缩前后的大小。'],
    'passport-photo-maker': ['Passport photo maker', 'Russia/Schengen 35×45 mm and US 2×2 in photos with background replacement and print sheet.', '证件照制作', '俄罗斯/申根 35×45mm、美国 2×2 英寸证件照，换背景并生成打印排版。'],
    'ai-metadata-remover': ['AI Metadata Remover', 'Remove C2PA, XMP AI tags, EXIF and GPS locally, with no upload.', 'AI 元数据清除', '在本地清除 C2PA、XMP AI 标签、EXIF 与 GPS，不上传文件。'],
    'view': ['File viewer', 'Open PDF, Word, Excel, PowerPoint, images and archives.', '文件查看器', '打开 PDF、Word、Excel、PPT、图片与压缩包。'],
};
export function getCatalog(locale: string) {
    const lang = locale === 'vn' ? 'vi' : locale.split('-')[0];
    const translation = translations['../vendor/fizzdoc/i18n/' + lang + '.json'];
    const localizedPdf = pdfCatalogCopy[lang];
    const ui = translation?.ui ?? localizedPdf?.ui ?? {};
    const t = (key: UiKey, vars?: Record<string, string | number>) => fill(ui[key] ?? UI[key], vars);
    const entries = directory.map(({ slug, category, variants }) => {
        const tool = { ...base.get(slug)!, ...translation?.tools[slug] };
        const match = combined[slug];
        if (match && (lang === 'zh' || !translation)) {
            tool.name = match[lang === 'zh' ? 2 : 0];
            tool.summary = match[lang === 'zh' ? 3 : 1];
        }
        return { ...tool, ...localizedPdf?.tools[slug], category, href: toolUrl(slug, locale),
            keywords: [slug, ...variants, ...variants.map(v => base.get(v)?.name)].join(' ').replaceAll('-', ' ') };
    });
    return { entries, t, ui };
}
