import { CONFIG } from './config.js';
import { workspaces } from './toolRegistry.js';
import { convertModes } from './convertModePages.js';

// One app per canonical tool. Translations of that app share votes.
// The homepage describes ShotEasy as a whole, not any one tool.
const tools = new Set([
    'home', 'take-a-screenshot', 'screenshot-beautifier', 'image-compressor',
    'background-remover', 'blur-background-online', 'photo-to-rounded', 'long-image',
    'convert', 'pdf-tools', 'pdf-split', 'ocr-pdf', 'viewer', 'doc-viewer',
    'excel-viewer', 'ppt-viewer', 'csv-viewer', 'pdf-viewer', 'archive-viewer',
    'video-convert', 'video-editor', 'audio-tools', 'camera-effects', 'svg-to-mp4',
    'qr-code-generator', 'qr-scanner', 'photo-dump', 'birthday-card', 'invitation-card',
    'christmas-card',
    ...workspaces.map(({ slug }) => 'tools/' + slug),
    ...convertModes.map(({ value }) => 'convert/' + value)
]);

export function ratingKey(pathname) {
    const segments = pathname.split('/').filter(Boolean);
    if (CONFIG.locals.includes(segments[0])) segments.shift();
    const key = segments.join('/') || 'home';
    return tools.has(key) ? key : null;
}

export function validVote(value) {
    return value && tools.has(value.tool) && Number.isInteger(value.rating)
        && value.rating >= 1 && value.rating <= 5 && Object.keys(value).length === 2;
}

// Accept exact vote totals only. Historical estimates never enter this calculation.
export function ratingStats(totals) {
    if (!totals || !Number.isSafeInteger(totals.count) || totals.count < 1 ||
        !Number.isSafeInteger(totals.sum) || totals.sum < totals.count || totals.sum > 5 * totals.count) return null;
    return {
        ratingCount: totals.count,
        ratingValue: Math.round(totals.sum * 10 / totals.count) / 10
    };
}

export function ratingMarkup(stats) {
    return stats ? {
        aggregateRating: { '@type': 'AggregateRating', ...stats, bestRating: 5, worstRating: 1 }
    } : {};
}
