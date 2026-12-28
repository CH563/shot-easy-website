import { writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import tailwind from "@astrojs/tailwind";
import vercel from "@astrojs/vercel";
import react from "@astrojs/react";
import wasm from "vite-plugin-wasm";

import { speechRuntime, toolAssets, webgpu } from "./integrations/tool-assets.mjs";
import { toolModels } from "./integrations/tool-models.mjs";
import { workspaces, workspaceLocales } from "./src/lib/toolRegistry.js";
import sitemap from "@astrojs/sitemap";
import { CONFIG, LANGUAGES_CODE } from "./src/lib/config";

const localizedPages = [
  '',
  'tools',
  'take-a-screenshot',
  'screenshot-beautifier',
  'image-compressor',
  'convert',
  'viewer',
  'doc-viewer',
  'ppt-viewer',
  'excel-viewer',
  'csv-viewer',
  'pdf-viewer',
  'pdf-tools',
  'pdf-split',
  'qr-code-generator',
  'qr-scanner',
  'christmas-card',
  'svg-to-mp4',
  'photo-dump',
  'birthday-card',
  'invitation-card',
  'ocr-pdf',
  'archive-viewer',
  'long-image',
  'video-convert',
  'video-editor',
  'capcut-alternative',
  'remove-bg-alternative',
  'remove-ai-info-instagram',
  'audio-tools',
  'camera-effects',
  'background-remover',
  'blur-background-online',
  'photo-to-rounded'
];

const ruScreenshotClusterPages = [
  'kak-sdelat-skrinshot',
  'obrezat-skrinshot-online',
  'redaktor-skrinshotov-online'
];

const ruQrClusterPages = [
  'kak-sdelat-qr-kod',
  'kak-sdelat-qr-kod-dlya-ssylki'
];

const ruPdfClusterPages = [
  'kak-obedinit-pdf',
  'kak-umenshit-razmer-pdf'
];

const ruPdfSplitClusterPages = [
  'kak-razdelit-pdf',
  'kak-izvlech-stranitsy-pdf'
];

const ruQrScanClusterPages = [
  'kak-skanirovat-qr-kod'
];

const ruExcelClusterPages = [
  'kak-otkryt-excel'
];

const ruLongImageClusterPages = [
  'kak-sdelat-skrinshot-vsey-stranitsy'
];

const ruArchiveClusterPages = [
  'kak-otkryt-arhiv',
  'kak-otkryt-rar'
];

const ruBackgroundRemoverClusterPages = [
  'kak-udalit-fon'
];

const ruCompressorClusterPages = [
  'kak-szhat-foto',
  'kak-izmenit-razmer-izobrazheniya'
];

const ruVideoConverterClusterPages = [
  'kak-konvertirovat-video',
  'kak-sdelat-gif-iz-video'
];

const ruAudioClusterPages = [
  'kak-izvlech-audio-iz-video'
];

const ruOcrClusterPages = [
  'kak-raspoznat-tekst',
  'kak-raspoznat-tekst-v-pdf'
];

const ruDocxClusterPages = [
  'kak-otkryt-docx'
];

const ruPptxClusterPages = [
  'kak-otkryt-prezentatsiyu'
];

const ruConvertClusterPages = [
  'kak-izmenit-format-foto'
];

const ruViewerClusterPages = [
  'kak-otkryt-dokument'
];

const ruPassportPhotoPages = [
  'foto-na-dokumenty'
];

const speechToTextPages = [
  '/speech-to-text/',
  '/zh-CN/speech-to-text/',
  '/ru/perevod-rechi-v-tekst/'
];

const ukDocxClusterPages = [
  'yak-vidkryty-docx'
];

const ukPptxClusterPages = [
  'yak-vidkryty-prezentatsiyu'
];

const convertModePages = [
  'image-to-webp',
  'image-to-jpg',
  'image-to-png',
  'images-to-pdf',
  'svg-to-png',
  'svg-to-jpg',
  'svg-to-webp',
  'png-to-ico',
  'pdf-to-images',
  'pdf-to-jpg',
  'pdf-to-webp',
  'csv-to-xlsx',
  'xlsx-to-csv',
  'json-to-csv',
  'csv-to-json',
  'json-to-xlsx',
  'xlsx-to-json',
  'tsv-to-csv',
  'tsv-to-xlsx',
  'md-to-html'
];

const toAbsoluteUrl = (path) => new URL(path, CONFIG.website).toString();
const toLocalizedPath = (locale, page) => page ? `/${locale}/${page}/` : `/${locale}/`;
const sitemapCustomPages = [
  toAbsoluteUrl('/tools/'),
  ...workspaceLocales.flatMap(locale => workspaces.map(({ slug }) =>
    toAbsoluteUrl(locale === 'en' ? '/tools/' + slug + '/' : toLocalizedPath(locale, 'tools/' + slug)))),
  ...CONFIG.locals
    .filter((locale) => locale !== 'en')
    .flatMap((locale) => localizedPages.map((page) => toAbsoluteUrl(toLocalizedPath(locale, page)))),
  ...ruScreenshotClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruQrClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruPdfClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruPdfSplitClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruQrScanClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruExcelClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruLongImageClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruArchiveClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruBackgroundRemoverClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruCompressorClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruVideoConverterClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruAudioClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruOcrClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruDocxClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruPptxClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruConvertClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruViewerClusterPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...ruPassportPhotoPages.map((page) => toAbsoluteUrl(`/ru/${page}/`)),
  ...speechToTextPages.map((page) => toAbsoluteUrl(page)),
  ...ukDocxClusterPages.map((page) => toAbsoluteUrl(`/uk/${page}/`)),
  ...ukPptxClusterPages.map((page) => toAbsoluteUrl(`/uk/${page}/`)),
  ...convertModePages.map((page) => toAbsoluteUrl(`/convert/${page}/`)),
  ...convertModePages.map((page) => toAbsoluteUrl(`/ru/convert/${page}/`)),
  ...convertModePages.map((page) => toAbsoluteUrl(`/uk/convert/${page}/`))
];

// Keep the existing multilingual sitemap and its index available to crawlers.
// The primary sitemap uses the same filtered URLs in one plain XML response.
const sitemapUrls = new Set();
const directSitemap = {
  name: 'shoteasy-direct-sitemap',
  hooks: {
    'astro:build:start': () => { sitemapUrls.clear(); },
    'astro:build:done': async ({ dir }) => {
      const rows = Array.from(sitemapUrls, url => {
        const loc = url.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
        return `  <url><loc>${loc}</loc></url>`;
      });
      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...rows,
        '</urlset>',
        ''
      ].join('\n');
      if (!sitemapUrls.has(CONFIG.website + '/') || rows.length > 50000 || Buffer.byteLength(xml) > 52428800) {
        throw new Error('Cannot publish sitemap.xml: missing homepage or sitemap size limit exceeded');
      }
      await writeFile(new URL('sitemap.xml', dir), xml);
    }
  }
};

// https://astro.build/config
export default defineConfig({
  site: CONFIG.website,
  // Astro 5 validates Host/X-Forwarded-Host before exposing the request URL.
  // Trust the production domain, never arbitrary forwarded hosts.
  security: {
    allowedDomains: [{ hostname: new URL(CONFIG.website).hostname }]
  },
  trailingSlash: 'ignore',
  compressHTML: false,
  integrations: [tailwind(), react(), sitemap({
    customPages: sitemapCustomPages,
    // English-only documents have one canonical URL and no translations.
    filter: page => !/^\/[^/]+\/(privacy-policy|terms-of-service)\/$/.test(new URL(page).pathname),
    serialize: item => {
      sitemapUrls.add(item.url);
      return /\/(privacy-policy|terms-of-service)\/$/.test(item.url) ? { ...item, links: [] } : item;
    },
    i18n: {
      defaultLocale: "en",
      locales: LANGUAGES_CODE
    }
  }), directSitemap, toolModels],
  output: "server",
  vite: {
    plugins: [wasm(), toolAssets(), speechRuntime()],
    optimizeDeps: { exclude: ['speech-transformers'] },
    worker: { format: 'es', plugins: () => [speechRuntime()] },
    resolve: { alias: { 'ort-webgpu': webgpu } }
  },
  adapter: vercel()
});
