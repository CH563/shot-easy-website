export default {
    title: 'Christmas Card Maker Online Free — Add Your Photo, No Upload | ShotEasy',
    description: 'Make a Christmas or New Year card online for free: add your photo, pick a festive design, write your greeting and download a PNG. No upload, no sign-up, no watermark.',
    keywords: 'christmas card maker online free, make christmas card with photo, new year card maker, holiday greeting card maker, christmas card generator no sign up',
    h1: 'Christmas Card Maker',
    tip: 'Not uploaded — your photo stays in your browser',
    online: 'Make a Christmas Card Online',
    onlineCont1: 'Free online Christmas and New Year card maker with real photo background presets. Put your family photo front and center — full-bleed, with a greeting band, or as a collage — add stickers like a Santa hat or reindeer antlers, write your greeting and download a ready-to-send PNG card for chats, social posts and stories.',
    onlineCont2: 'Everything runs locally in your browser: your photo is never uploaded to a server. No account, no sign-up and no watermark on the downloaded card.',
    stepsTitle: 'How to make your card',
    steps: [
        'Pick a layout and a festive design — illustrated scenes or real photo backgrounds. Tap an example card below to start from it.',
        'Add your photo or photos (optional) — they stay on your device. Drag to position, zoom to crop.',
        'Add stickers and drag them into place — try a Santa hat on someone in the photo.',
        'Write your greeting, message, names and year.',
        'Choose the card size and download the PNG.'
    ],
    relatedTitle: 'More free browser tools',
    faqTitle: 'Christmas Card Maker FAQ',
    faq: [
        {
            question: 'Is the Christmas card maker free?',
            answer: 'Yes. Every layout, design, sticker and the PNG download are free, with no account and no sign-up.'
        },
        {
            question: 'Is my photo uploaded to a server?',
            answer: 'No. The card is drawn locally in your browser, so your photo never leaves your device.'
        },
        {
            question: 'What size is the downloaded card?',
            answer: 'You can download a 1080 × 1350 PNG (4:5, good for feeds and chats) or a 1080 × 1080 square PNG. There is no watermark.'
        },
        {
            question: 'Can I make a New Year card instead?',
            answer: 'Yes. Change the greeting text to your New Year wishes — the designs work for both Christmas and New Year cards.'
        },
        {
            question: 'Do I need a photo to make a card?',
            answer: 'No. Without a photo the card shows a rich winter scene with a decorated tree, cabin, lights and gifts, and you can still write your greeting and download it.'
        },
        {
            question: 'Can I put a Santa hat on a person in my photo?',
            answer: 'Yes. Add the Santa hat sticker, then drag it onto the person, and adjust its size and rotation with the sliders. You place stickers manually, so it works on any photo.'
        },
        {
            question: 'Can I cut a person out of my photo and put them in the scene?',
            answer: 'Yes. Add a photo and tap "Cut out subject into the scene": the background is removed locally in your browser (WebGPU, latest Chrome/Edge; the model downloads on first use) and the subject is placed into the winter scene with an adjustable white sticker outline. If cutout is unavailable, the normal photo layouts still work.'
        },
        {
            question: 'Are there real photo backgrounds?',
            answer: 'Yes. Alongside the illustrated scenes there are photo preset backgrounds (Christmas tree bokeh, gifts, a snowy tree and holly). Pick one in the Design row; your greeting is drawn over it and included in the PNG download. The example cards below show finished cards made with sample photos — tap one to load it into the editor.'
        },
        {
            question: 'Can I make a photo collage card?',
            answer: 'Yes. Choose the collage layout and add up to four photos: one large photo plus smaller ones beside it, with your greeting below.'
        }
    ],
    why: 'Why make your card in the browser?',
    whyCont1: 'Holiday cards carry family photos and personal wishes. Making the card locally means those photos are never sent to a server, stored in an account or shared with third parties.',
    whyCont2: 'It is also fast: pick a design, drop in a photo, write a line and send the PNG through any messenger or social app — no design software to install.',
    ui: {
        designLabel: 'Design',
        designs: ['Evergreen', 'Cranberry', 'Midnight', 'Frost', 'Gold', 'Plum', 'Tree bokeh photo', 'Gifts photo', 'Snowy tree photo', 'Holly photo'],
        photoLabel: 'Your photos (optional, up to 4)',
        addPhoto: 'Click or drag a photo here',
        addPhotoDesc: 'Photos stay on your device and are never uploaded. Add several for a collage.',
        removePhoto: 'Remove photos',
        greetingLabel: 'Greeting',
        greetingDefault: 'Merry Christmas!',
        messageLabel: 'Message',
        messageDefault: 'Wishing you warmth, health and happy moments with the people you love.',
        senderLabel: 'From',
        senderPlaceholder: 'Your name',
        senderPrefix: '— ',
        textColorLabel: 'Text color',
        greetingSizeLabel: 'Greeting size',
        sizeLabel: 'Card size',
        sizePortrait: '1080 × 1350',
        sizeSquare: '1080 × 1080',
        layoutLabel: 'Layout',
        layouts: ['Full photo', 'Photo + band', 'Collage'],
        photoZoomLabel: 'Photo zoom',
        dragHint: 'Drag the photo or a sticker on the card to position it.',
        stickersLabel: 'Stickers & decorations',
        stickers: ['Santa hat', 'Antlers', 'Snowman', 'Tree', 'Bauble', 'Star', 'Gift', 'Garland', 'Snow frame'],
        stickerSizeLabel: 'Sticker size',
        stickerRotateLabel: 'Rotate',
        deleteSticker: 'Delete sticker',
        yearLabel: 'Year',
        yearPlaceholder: '2026',
        eyebrow: 'MERRY & BRIGHT',
        cutoutButton: 'Cut out subject into the scene',
        cutoutOff: 'Use full photo',
        cutoutLoading: 'Loading the cutout model locally (first use downloads the model)…',
        cutoutProcessing: 'Cutting out the subject locally…',
        cutoutUnsupported: 'Cutout needs WebGPU (latest Chrome/Edge). Your photo layout still works.',
        cutoutError: 'Cutout failed on this device. Your photo layout still works.',
        cutoutHint: 'Removes the photo background in your browser and places the subject, with a white sticker outline, into the winter scene.',
        outlineLabel: 'White outline',
        examplesTitle: 'Example cards',
        examplesHint: 'Finished cards made with sample photos. Tap one to load it into the editor, then swap in your own photo and words.',
        exampleBadge: 'Example',
        examplesCredit: 'Sample photos: picjumbo (free photos). Your own photos are never uploaded.',
        examples: [
            {
                kind: 'photo',
                img: '/christmas/sample-woman-tree.jpg',
                alt: 'Example Christmas card with a woman decorating a Christmas tree at home',
                greeting: 'Merry Christmas!',
                message: 'Wishing you a cozy home, warm lights and time with the people you love.',
                sender: 'The Miller Family',
                year: '2026'
            },
            {
                kind: 'photo',
                img: '/christmas/sample-dog-santa.jpg',
                alt: 'Example Christmas card with a dog wearing a Santa hat',
                greeting: 'Merry Christmas!',
                message: 'Sending you wagging tails, warm hugs and a very happy holiday.',
                sender: 'Buddy & family',
                year: '2026'
            }
        ],
        download: 'Download PNG card',
        errorNotImage: 'Only image files are supported. Please add a JPG, PNG or WebP photo.'
    }
}
