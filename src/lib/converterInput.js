import { imageExtensions, imageInputTypes, mimeForImageExtension } from './imageConvert.js';
import { dataInputTypes, dataMimeByExtension, getFileExtension } from './dataConvert.js';

// File pickers and clipboards sometimes omit the MIME type or return
// application/octet-stream. Use the same type for admission, preview and conversion.
const byExtension = new Map([
    ...imageExtensions.map(ext => [ext, mimeForImageExtension(ext)]),
    ...Object.entries(dataMimeByExtension),
    ['pdf', 'application/pdf'],
    ['md', 'text/markdown'],
]);
const inputTypes = new Set([...imageInputTypes, ...dataInputTypes, 'application/pdf']);
export const converterAccept = [...inputTypes, ...Array.from(byExtension.keys(), ext => '.' + ext)].join(',');

export function converterInputType(file) {
    if (inputTypes.has(file.type)) return file.type;
    return byExtension.get(getFileExtension(file.name)) || '';
}

export const isConverterInput = file => Boolean(converterInputType(file));
