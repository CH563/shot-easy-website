export default {
    title: '在线拆分 PDF，提取指定页面或按页数分割 | ShotEasy',
    description: '免费在线拆分 PDF，按页码或范围提取指定页面，也可以每隔几页分割成独立的 PDF，打包为 ZIP 下载。浏览器本地处理，文件无需上传。',
    keywords: '在线拆分 PDF, PDF 提取指定页面, PDF 按页数分割, PDF 逐页拆分, PDF 分割器',
    h1: '拆分 PDF 和提取页面',
    tip: '选取页面另存为一个 PDF，或按固定页数拆分后下载 ZIP。文件只在浏览器中处理。',
    extractHeading: '提取指定页面，另存为一个 PDF',
    extractGuide: '例如，只想保留报告的前 3 页和第 5 页，输入 1-3, 5，点击「提取页面」后下载新 PDF。',
    splitHeading: '按固定页数拆分，打包下载 ZIP',
    splitGuide: '在「按页数拆分」中将每个文件的页数设为 2。一份 5 页的文件会拆成 3 份，分别包含第 1–2 页、第 3–4 页和第 5 页。下载 ZIP 即可一次保存全部文件。',
    faqTitle: 'PDF 拆分常见问题',
    faq: [
        {
            question: '如何把 PDF 的每一页保存成独立文件？',
            answer: '选择「按页数拆分」，保留默认值 1。点击「拆分 PDF」后下载 ZIP，解压后可按文件名中的页码找到每一页。'
        },
        {
            question: '能按输入页码的顺序提取页面吗？',
            answer: '提取时会保留原文档中的顺序，自动忽略重复页码。例如输入 5, 2, 5，得到的新 PDF 依次包含第 2 页和第 5 页。'
        },
        {
            question: '有密码的 PDF 怎么拆分？',
            answer: '请先使用正确密码解锁 PDF，再选择解锁后的副本进行拆分。'
        },
        {
            question: '需要上传文件或注册账号吗？',
            answer: '无需上传或注册。浏览器直接在你的设备上处理 PDF，提取和拆分均可免费使用。'
        },
    ],
    ui: {
        extractTab: '提取页面',
        everyPageTab: '按页数拆分',
        pagesPerFile: '每个文件的页数',
        addFileDesc: '每次可选择一个 PDF 文件。',
        rangesLabel: '要提取的页码',
        rangesPlaceholder: '1-3, 5, 8-10',
        rangesHint: '页码从 1 开始，用英文逗号分隔。页面按原文档顺序排列，重复页码会自动忽略。',
        extractButton: '提取页面',
        extracting: '提取中…',
        splitEveryButton: '拆分 PDF',
        splitting: '拆分中…',
        everyPageDesc: '每页将保存为一个独立的 PDF，打包成 ZIP 下载。',
        downloadSplit: '下载 PDF',
        downloadZip: '下载 ZIP',
        clearFile: '移除文件',
        pages: '页',
        splitSize: '文件大小',
        splitReady: '已提取所选页面。',
        errorNotPdf: '请选择 PDF 文件。',
        errorEncrypted: '此 PDF 已加密，请先解锁。',
        errorLoad: '无法读取 PDF，请检查文件后重试。',
        errorNoFile: '请先选择 PDF 文件。',
        errorEmptyRanges: '请填写要提取的页码，例如 1-3, 5。',
        errorInvalidRanges: '请用数字、短横线和英文逗号填写页码，例如 1-3, 5。',
        errorOutOfRange: '填写的页码超出了 PDF 的总页数。',
        errorSplit: '拆分失败，请检查文件后重试。'
    }
};
