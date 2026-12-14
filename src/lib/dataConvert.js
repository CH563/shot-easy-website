// Pure-frontend data and text conversion: CSV / TSV / JSON / XLSX and Markdown.
// All work happens locally with SheetJS and markdown-it; nothing is uploaded.

export const dataExtensions = ['csv', 'tsv', 'json', 'xlsx'];
export const textExtensions = ['md'];

export const dataMimeByExtension = {
    csv: 'text/csv',
    tsv: 'text/tab-separated-values',
    json: 'application/json',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

export const dataInputTypes = [
    'text/csv',
    'text/tab-separated-values',
    'application/json',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/markdown',
];

export const getFileExtension = (name = '') => {
    const dotIndex = name.lastIndexOf('.');
    return dotIndex > 0 ? name.slice(dotIndex + 1).toLowerCase() : '';
};

export const isDataFile = (file) => dataExtensions.includes(getFileExtension(file?.name));
export const isTextFile = (file) => textExtensions.includes(getFileExtension(file?.name));

const loadXlsx = async () => {
    const mod = await import('xlsx');
    return mod.default ?? mod;
};

const readDataWorkbook = async (file, XLSX) => {
    const extension = getFileExtension(file.name);
    if (extension === 'xlsx') {
        const buffer = await file.arrayBuffer();
        return XLSX.read(buffer, { type: 'array' });
    }
    if (extension === 'json') {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const rows = Array.isArray(parsed) ? parsed : [parsed];
        const sheet = XLSX.utils.json_to_sheet(rows);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, sheet, 'Sheet1');
        return workbook;
    }
    if (extension === 'csv' || extension === 'tsv') {
        const text = await file.text();
        return XLSX.read(text, { type: 'string', FS: extension === 'tsv' ? '\t' : ',' });
    }
    throw new Error(`Unsupported data file: ${file.name}`);
};

const dataOutput = (name, body, target) => {
    const blob = new Blob([body], { type: dataMimeByExtension[target] });
    return { name, blob, type: blob.type, size: blob.size };
};

export const convertDataFiles = async (file, target, allSheets = false) => {
    if (!['xlsx', 'csv', 'json'].includes(target)) {
        throw new Error(`Unsupported data target: ${target}`);
    }
    const XLSX = await loadXlsx();
    const workbook = await readDataWorkbook(file, XLSX);
    const base = file.name.replace(/\.[^.]+$/, '') || 'converted';
    if (target === 'xlsx') {
        const bytes = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        return [dataOutput(`${base}.xlsx`, bytes, target)];
    }

    const names = allSheets ? workbook.SheetNames : workbook.SheetNames.slice(0, 1);
    if (!names.length) throw new Error('The file has no data sheet.');
    return names.map((name, index) => {
        const sheet = workbook.Sheets[name];
        const stem = names.length === 1 ? base : `${base}-${index + 1}-${name.replace(/[\\/:*?"<>|]/g, '_')}`;
        const text = target === 'csv'
            ? XLSX.utils.sheet_to_csv(sheet)
            : JSON.stringify(XLSX.utils.sheet_to_json(sheet, { defval: null }), null, 2);
        return dataOutput(`${stem}.${target}`, text, target);
    });
};

export const convertDataFile = async (file, target) => (await convertDataFiles(file, target))[0];

export const convertMarkdownFile = async (file) => {
    const { default: MarkdownIt } = await import('markdown-it');
    const text = await file.text();
    const body = new MarkdownIt().render(text);
    const title = file.name.replace(/\.[^.]+$/, '') || 'Document';
    const html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>${title}</title>\n</head>\n<body>\n${body}</body>\n</html>\n`;
    const blob = new Blob([html], { type: 'text/html' });
    return { name: `${title}.html`, blob, type: 'text/html', size: blob.size };
};
