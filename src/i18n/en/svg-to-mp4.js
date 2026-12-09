export default {
    title: 'SVG to MP4 Converter Online Free — Animated SVG to GIF & Video | ShotEasy',
    description: 'Convert an animated SVG to MP4, GIF or WebM online for free. CSS and SMIL animation, transparent background for GIF/WebM, no upload, no sign-up, no watermark.',
    keywords: 'svg to mp4, svg to gif, svg to video, animated svg to mp4, animated svg to gif, convert svg to video online, svg animation converter',
    h1: 'SVG to MP4 Converter',
    tip: 'Animated SVG to MP4, GIF or WebM — converted locally, never uploaded',
    online: 'Convert Animated SVG to Video Online',
    onlineCont1: 'Free SVG to MP4 converter for animated SVG files: drop in an SVG with CSS @keyframes or SMIL animation, preview it playing, choose duration, frame rate, size and background, and download an MP4 video, a looping GIF or a transparent WebM.',
    onlineCont2: 'Everything runs locally in your browser: your SVG is never uploaded to a server. No account, no sign-up and no watermark on the downloaded video or GIF.',
    stepsTitle: 'How to convert SVG to MP4 or GIF',
    steps: [
        'Drop an animated .svg file, or paste the SVG code. A sample animation is built in if you just want to try it.',
        'Check the live preview — CSS and SMIL animations play as they will in the export.',
        'Pick MP4, GIF or WebM, then set duration, frame rate, width and background.',
        'Convert and download. GIF and WebM can keep a transparent background; MP4 uses a solid background.'
    ],
    relatedTitle: 'More free browser tools',
    faqTitle: 'SVG to MP4 Converter FAQ',
    faq: [
        {
            question: 'How do I convert an animated SVG to MP4?',
            answer: 'Add your animated SVG file or paste its code, choose MP4, set the duration, frame rate and width, then convert and download. The frames are rendered and encoded locally in your browser.'
        },
        {
            question: 'Can I convert SVG to GIF instead?',
            answer: 'Yes. Choose GIF as the output format to get a looping animated GIF, which can keep a transparent background — handy for chats, email and documentation.'
        },
        {
            question: 'Which SVG animations are supported?',
            answer: 'CSS @keyframes animations and SMIL animation elements (animate, animateTransform, animateMotion) inside a self-contained SVG. Scripts are removed and external files referenced by the SVG are not loaded, so embed images and fonts as data URIs if your SVG needs them. Lottie and Telegram sticker (.tgs) files are not supported.'
        },
        {
            question: 'Is my SVG uploaded to a server?',
            answer: 'No. Preview, frame rendering and video/GIF encoding all happen locally in your browser, so your file never leaves your device.'
        },
        {
            question: 'Can the output have a transparent background?',
            answer: 'GIF and WebM can keep transparency. MP4 has no alpha channel, so it is rendered on a solid background — white by default, or a color you pick.'
        },
        {
            question: 'Is the converter free?',
            answer: 'Yes. Converting and downloading are free, with no account, no sign-up and no watermark.'
        }
    ],
    why: 'Why convert SVG animation in the browser?',
    whyCont1: 'Animated SVGs often carry logos, product illustrations and brand assets. Converting locally means those files are never sent to a server, stored in an account or shared with third parties.',
    whyCont2: 'It is also direct: no screen recording, no video editor — set the length and size, and get a ready-to-send MP4 or GIF for social posts, presentations and chats.',
    ui: {
        dropTitle: 'Drop an animated SVG here, or click to choose',
        dropDesc: 'CSS @keyframes and SMIL animation. The file stays in your browser.',
        pastePlaceholder: '…or paste SVG code here',
        sample: 'Try the sample animation',
        previewAlt: 'Animated SVG preview',
        format: 'Output format',
        duration: 'Duration (seconds)',
        fps: 'Frame rate',
        width: 'Width (px)',
        background: 'Background',
        bgTransparent: 'Transparent',
        bgColor: 'Solid color',
        outputHint: 'Output: {w} × {h}px, {n} frames.',
        mp4BgNote: 'MP4 has no transparency, so a white background is used.',
        convert: 'Convert SVG',
        loadingEncoder: 'Loading the local encoder…',
        rendering: 'Rendering frames',
        encoding: 'Encoding…',
        download: 'Download',
        resultAlt: 'Converted animated GIF',
        errorNotSvg: 'That does not look like an SVG file. Please add an .svg file or paste SVG code.',
        errorEncode: 'Conversion failed in this browser. Try a shorter duration, a smaller width, or another format.'
    }
}
