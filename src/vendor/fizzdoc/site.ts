// Adapted for ShotEasy from Fizzdoc by Rishab Dugar (Apache-2.0). See README.md.
import type { Op } from './engine/pdf';

/** qpdf jobs (engine/pdf.ts) plus the tools that run in engine/local.ts. */
export type ToolOp =
  | Op
  | 'jpg-to-pdf'
  | 'pdf-to-jpg'
  | 'office-clean'
  | 'office-images'
  | 'office-compress'
  | 'compress-pdf'
  | 'edit-pdf'
  | 'redact-pdf'
  | 'remove-bg'
  | 'photo-edit'
  | 'view'
  | 'collage'
  | 'id-photo'
  | 'qr'
  | 'qr-scan'
  | 'fizzdrop'
  | 'scan-pdf'
  | 'ocr-pdf'
  | 'pdf-to-word'
  | 'pdf-to-powerpoint'
  | 'pdf-to-text'
  | 'text-to-pdf'
  | 'word-to-pdf'
  | 'word-export'
  | 'excel-to-pdf'
  | 'excel-to-csv'
  | 'csv-to-excel'
  | 'excel-to-json'
  | 'json-to-excel'
  | 'mermaid-image'
  | 'notepad'
  | 'image-convert'
  | 'image-ocr'
  | 'page-numbers'
  | 'watermark-pdf'
  | 'audio-split'
  | 'audio-merge'
  | 'transcribe'
  | 'exif'
  | 'redact-image'
  | 'doc-scanner'
  | 'video-quick'
  | 'video-merge'
  | 'video-timeline'
  | 'video-fx';
export type Format = 'pdf' | 'word' | 'excel' | 'powerpoint' | 'image' | 'audio';

export interface Tool {
  op: ToolOp;
  format: Format;
  slug: string;
  name: string;
  /** One line for tool cards. */
  summary: string;
  /** Verb on the action button. */
  action: string;
  /** File picker override; the default follows the format (one .pdf, .docx, …). */
  input?: { accept: string; multiple?: boolean };
  /** Fixed engine options for this page, e.g. { format: 'md' } for PDF to Markdown. */
  preset?: Record<string, string>;
}

export const FORMATS: Record<Format, { label: string; badge: string; ext: string }> = {
  pdf: { label: 'PDF', badge: 'PDF', ext: 'pdf' },
  word: { label: 'Word', badge: 'DOC', ext: 'docx' },
  excel: { label: 'Excel', badge: 'XLS', ext: 'xlsx' },
  powerpoint: { label: 'PowerPoint', badge: 'PPT', ext: 'pptx' },
  image: { label: 'Image', badge: 'IMG', ext: 'jpg' },
  audio: { label: 'Audio', badge: 'MP3', ext: 'mp3' },
};
