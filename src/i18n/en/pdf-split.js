export default {
    title: 'Split PDF – Extract Pages or Split Every N Pages | ShotEasy',
    description: 'Extract selected pages into one PDF or split a document every few pages. Download separate PDFs in a ZIP. Free in your browser, with no file upload.',
    keywords: 'split PDF online, extract pages from PDF, split PDF every N pages, PDF splitter',
    h1: 'Split PDF and extract pages',
    tip: 'Save selected pages as one PDF or choose how many pages go in each file and download the ZIP. Your PDF stays in your browser.',
    extractHeading: 'Save selected pages as one PDF',
    extractGuide: 'Enter 1-3, 5 to keep the first three pages and page 5 together. Select Extract pages, then download your new PDF.',
    splitHeading: 'Split a PDF every N pages',
    splitGuide: 'Choose Pages per file and enter 2 to turn a five-page scan into three PDFs covering pages 1–2, 3–4 and 5. Download them together as a ZIP.',
    faqTitle: 'PDF splitting FAQ',
    faq: [
        {
            question: 'How do I save each page as a separate PDF?',
            answer: 'Choose Pages per file and leave the value at 1. The ZIP contains one PDF per page, named by page number.'
        },
        {
            question: 'Can I change the page order?',
            answer: 'Extraction preserves the original order and removes duplicates. Entering 5, 2, 5 produces pages 2 and 5 once each.'
        },
        {
            question: 'Can I split a password-protected PDF?',
            answer: 'Unlock it with the correct password first, then select the unlocked copy here.'
        },
        {
            question: 'Do I need to upload my file?',
            answer: 'No. Your browser reads and splits the PDF on this device. Both modes are free and require no account.'
        },
    ],
    ui: {
        extractTab: 'Extract pages',
        everyPageTab: 'Pages per file',
        addFileDesc: 'Select one PDF to begin.',
        rangesLabel: 'Pages to extract',
        rangesPlaceholder: '1-3, 5, 8-10',
        rangesHint: 'Start at 1. Duplicate numbers are ignored and pages stay in their original order.',
        extractButton: 'Extract pages',
        extracting: 'Extracting…',
        splitEveryButton: 'Split PDF',
        splitting: 'Splitting…',
        everyPageDesc: 'Each page becomes a separate PDF in one ZIP file.',
        downloadSplit: 'Download PDF',
        downloadZip: 'Download ZIP',
        clearFile: 'Remove file',
        pages: 'pages',
        splitSize: 'Split file size',
        splitReady: 'Your split PDF is ready.',
        errorNotPdf: 'Only PDF files are supported. Please add .pdf files.',
        errorEncrypted: 'This PDF is encrypted or password-protected and cannot be opened here.',
        errorLoad: 'This file could not be read as a PDF. Please check the file and try again.',
        errorNoFile: 'Add a PDF file first.',
        errorEmptyRanges: 'Enter the pages to extract, for example 1-3, 5.',
        errorInvalidRanges: 'Check the page numbers. Use numbers and ranges like 1-3, 5, 8-10.',
        errorOutOfRange: 'One of the page numbers is beyond the end of this PDF.',
        errorSplit: 'Splitting failed. Please try again with a different file.'
    }
}
