// One SEO page per converter mode on /convert/. Each mode gets its own route
// (/convert/<mode>/, /ru/convert/<mode>/ and /uk/convert/<mode>/), its own TDK, and an article:
// what the formats are, when to use the conversion, and how it works in the
// browser. The mode list mirrors the tool's dropdown order in ConvertTool.jsx.
// Content is en + ru + uk; fr falls back to en until translated.

export const convertModes = [
    { value: 'image-to-webp', labelKey: 'imageToWebp', group: 'images' },
    { value: 'image-to-jpg', labelKey: 'imageToJpg', group: 'images' },
    { value: 'image-to-png', labelKey: 'imageToPng', group: 'images' },
    { value: 'images-to-pdf', labelKey: 'imagesToPdf', group: 'images' },
    { value: 'svg-to-png', labelKey: 'svgToPng', group: 'images' },
    { value: 'svg-to-jpg', labelKey: 'svgToJpg', group: 'images' },
    { value: 'svg-to-webp', labelKey: 'svgToWebp', group: 'images' },
    { value: 'png-to-ico', labelKey: 'pngToIco', group: 'images' },
    { value: 'pdf-to-images', labelKey: 'pdfToImages', group: 'pdf' },
    { value: 'pdf-to-jpg', labelKey: 'pdfToJpg', group: 'pdf' },
    { value: 'pdf-to-webp', labelKey: 'pdfToWebp', group: 'pdf' },
    { value: 'csv-to-xlsx', labelKey: 'csvToXlsx', group: 'data' },
    { value: 'xlsx-to-csv', labelKey: 'xlsxToCsv', group: 'data' },
    { value: 'json-to-csv', labelKey: 'jsonToCsv', group: 'data' },
    { value: 'csv-to-json', labelKey: 'csvToJson', group: 'data' },
    { value: 'json-to-xlsx', labelKey: 'jsonToXlsx', group: 'data' },
    { value: 'xlsx-to-json', labelKey: 'xlsxToJson', group: 'data' },
    { value: 'tsv-to-csv', labelKey: 'tsvToCsv', group: 'data' },
    { value: 'tsv-to-xlsx', labelKey: 'tsvToXlsx', group: 'data' },
    { value: 'md-to-html', labelKey: 'mdToHtml', group: 'data' },
];

export const convertModePages = {
    'image-to-webp': {
        en: {
            title: 'Image to WebP Converter for JPG, PNG and HEIC | ShotEasy',
            description: 'Convert JPG, PNG or HEIC files to WebP in your browser. Choose a quality setting, compare file sizes and download the results together. No upload required.',
            keywords: 'image to WebP, JPG to WebP, PNG to WebP, HEIC to WebP',
            h1: 'Image to WebP Converter',
            eyebrow: 'Batch image conversion',
            intro: [
                'Add photos or graphics and choose a quality level.',
                'Compare file sizes before downloading the WebP files.',
            ],
            sections: [
                {
                    title: 'What is WebP?',
                    body: [
                        'WebP is Google’s image format for the web. It supports both lossy compression (like JPG) and transparency (like PNG), so one format covers photos and graphics.',
                        'Most browsers and apps support WebP today, including Chrome, Firefox, Safari, Edge, Android and iOS. It is the default choice when file size matters.',
                    ],
                },
                {
                    title: 'When to convert to WebP',
                    body: [
                        'Use WebP for website images, blog covers, product photos and social graphics — anywhere a smaller file means a faster page.',
                        'Keep the original if you need maximum compatibility with very old software, or if you are printing: WebP is a screen format, not a print format.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'Your image is decoded in the browser (HEIC and TIFF are decoded first with a built-in decoder) and re-encoded to WebP with the quality you choose — 92% by default.',
                        'Transparency is preserved, and the original file is never modified: you download a new .webp file next to it.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting to WebP free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'Will WebP keep my image quality?',
                    answer: 'WebP encoding can lose fine detail. Start at 92% quality, then compare the result with the original before choosing a smaller file.',
                },
                {
                    question: 'Can I convert HEIC photos to WebP?',
                    answer: 'Yes. iPhone HEIC photos are decoded in the browser first and then encoded to WebP like any other image.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'Конвертер изображений в WebP онлайн | ShotEasy',
            description: 'Преобразуйте JPG, PNG и HEIC в WebP прямо в браузере. Выберите качество, сравните размер файлов и скачайте результат одним архивом без отправки на сервер.',
            keywords: 'конвертер в WebP, JPG в WebP, PNG в WebP, HEIC в WebP',
            h1: 'Конвертер изображений в WebP',
            eyebrow: 'Пакетная конвертация',
            intro: [
                'Добавьте фото или рисунки и выберите качество.',
                'Сравните размеры файлов перед скачиванием.',
            ],
            sections: [
                {
                    title: 'Что такое WebP?',
                    body: [
                        'WebP — формат изображений Google для веба. Он поддерживает сжатие с потерями (как JPG) и прозрачность (как PNG), поэтому один формат подходит и для фото, и для графики.',
                        'Сегодня WebP поддерживают почти все браузеры и приложения: Chrome, Firefox, Safari, Edge, Android и iOS. Это выбор по умолчанию, когда важен размер файла.',
                    ],
                },
                {
                    title: 'Когда конвертировать в WebP',
                    body: [
                        'Используйте WebP для изображений на сайте, обложек блога, фото товаров и графики для соцсетей — везде, где меньший файл означает более быструю страницу.',
                        'Оставьте оригинал, если нужна максимальная совместимость со старым софтом или если вы печатаете: WebP — экранный формат, а не формат для печати.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'Изображение декодируется в браузере (HEIC и TIFF сначала декодируются встроенным декодером), а затем кодируется в WebP с выбранным вами качеством — по умолчанию 92%.',
                        'Прозрачность сохраняется, а исходный файл не меняется: вы скачиваете новый файл .webp рядом с ним.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация в WebP бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Сохранится ли качество изображения в WebP?',
                    answer: 'При сжатии WebP мелкие детали могут потеряться. Начните с качества 92% и сравните результат с оригиналом.',
                },
                {
                    question: 'Можно ли конвертировать фото HEIC в WebP?',
                    answer: 'Да. Фото HEIC с iPhone сначала декодируются в браузере, а затем кодируются в WebP, как любое другое изображение.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'Конвертер зображень у WebP онлайн | ShotEasy',
            description: 'Перетворюйте JPG, PNG та HEIC на WebP у браузері. Виберіть якість, порівняйте розміри файлів і завантажте їх одним архівом без передавання на сервер.',
            keywords: 'конвертер у WebP, JPG у WebP, PNG у WebP, HEIC у WebP',
            h1: 'Конвертер зображень у WebP',
            eyebrow: 'Пакетна конвертація',
            intro: [
                'Додайте фото чи малюнки й виберіть якість.',
                'Порівняйте розміри файлів перед завантаженням.',
            ],
            sections: [
                {
                    title: 'Що таке WebP?',
                    body: [
                        'WebP — формат зображень Google для вебу. Він підтримує стиснення з втратами (як JPG) і прозорість (як PNG), тому один формат підходить і для фото, і для графіки.',
                        'Сьогодні WebP підтримують майже всі браузери та програми: Chrome, Firefox, Safari, Edge, Android та iOS. Це вибір за замовчуванням, коли важливий розмір файлу.'
                    ]
                },
                {
                    title: 'Коли конвертувати у WebP',
                    body: [
                        'Використовуйте WebP для зображень на сайті, обкладинок блогу, фото товарів і графіки для соцмереж — скрізь, де менший файл означає швидшу сторінку.',
                        'Залиште оригінал, якщо потрібна максимальна сумісність зі старим софтом або якщо ви друкуєте: WebP — екранний формат, а не формат для друку.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'Зображення декодується в браузері (HEIC і TIFF спочатку декодуються вбудованим декодером), а потім кодується у WebP з обраною вами якістю — за замовчуванням 92%.',
                        'Прозорість зберігається, а вихідний файл не змінюється: ви завантажуєте новий файл .webp поруч із ним.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація у WebP безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Чи збережеться якість зображення у WebP?',
                    answer: 'Стиснення WebP може призвести до втрати дрібних деталей. Почніть із якості 92% і порівняйте результат з оригіналом.'
                },
                {
                    question: 'Чи можна конвертувати фото HEIC у WebP?',
                    answer: 'Так. Фото HEIC з iPhone спочатку декодуються в браузері, а потім кодуються у WebP, як будь-яке інше зображення.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'image-to-jpg': {
        en: {
            title: 'Image to JPG Converter for HEIC, PNG and WebP | ShotEasy',
            description: 'Convert HEIC photos, PNGs and WebP images to JPG online. Set JPEG quality and save one or more files locally. Transparent areas get a white background.',
            keywords: 'image to JPG, HEIC to JPG, PNG to JPG, WebP to JPG',
            h1: 'Image to JPG Converter',
            eyebrow: 'Batch image conversion',
            intro: [
                'Choose images and set the JPEG quality.',
                'Transparent areas appear white in the JPG.',
            ],
            sections: [
                {
                    title: 'What is JPG?',
                    body: [
                        'JPG (JPEG) is the standard format for photos. It compresses images by discarding fine detail the eye barely notices, which keeps files small.',
                        'JPG has no transparency: any transparent areas become white. It is best for photos and worst for screenshots, logos and text, where its compression shows.',
                    ],
                },
                {
                    title: 'When to convert to JPG',
                    body: [
                        'Use JPG for photos you email, upload to social media, or attach to documents — anywhere compatibility matters more than pixel-perfect quality.',
                        'Don’t use JPG for images with sharp edges or transparency: PNG or WebP keeps those crisp.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'Your image is decoded in the browser and drawn onto a canvas, where transparent areas are filled white, then encoded as JPG at the quality you choose.',
                        'The original file stays untouched. You download a new .jpg file; nothing is sent to a server.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting to JPG free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'Why did my transparent PNG get a white background?',
                    answer: 'JPG cannot store transparency, so transparent pixels are filled with white during conversion. Use PNG or WebP if you need to keep transparency.',
                },
                {
                    question: 'Can I convert HEIC photos to JPG?',
                    answer: 'Yes. iPhone HEIC photos are decoded in the browser first and then saved as JPG.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'Конвертер изображений в JPG онлайн | ShotEasy',
            description: 'Конвертируйте фото HEIC, изображения PNG и WebP в JPG без загрузки на сервер. Настройте качество JPEG и сохраните файлы. Прозрачный фон станет белым.',
            keywords: 'конвертер в JPG, HEIC в JPG, PNG в JPG, WebP в JPG',
            h1: 'Конвертер изображений в JPG',
            eyebrow: 'Пакетная конвертация',
            intro: [
                'Выберите изображения и задайте качество JPEG.',
                'Прозрачные области станут белыми.',
            ],
            sections: [
                {
                    title: 'Что такое JPG?',
                    body: [
                        'JPG (JPEG) — стандартный формат для фотографий. Он сжимает изображения, отбрасывая мелкие детали, которые глаз почти не замечает, поэтому файлы остаются небольшими.',
                        'В JPG нет прозрачности: прозрачные области становятся белыми. Он лучше всего подходит для фото и хуже всего — для скриншотов, логотипов и текста, где его сжатие заметно.',
                    ],
                },
                {
                    title: 'Когда конвертировать в JPG',
                    body: [
                        'Используйте JPG для фото, которые отправляете по почте, загружаете в соцсети или прикладываете к документам, — везде, где совместимость важнее идеального качества.',
                        'Не используйте JPG для изображений с резкими краями или прозрачностью: PNG или WebP сохранят их чёткими.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'Изображение декодируется в браузере и рисуется на холсте, где прозрачные области заливаются белым, а затем кодируется в JPG с выбранным вами качеством.',
                        'Исходный файл не меняется. Вы скачиваете новый файл .jpg; на сервер ничего не отправляется.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация в JPG бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Почему у моего прозрачного PNG появился белый фон?',
                    answer: 'JPG не хранит прозрачность, поэтому прозрачные пиксели при конвертации заливаются белым. Используйте PNG или WebP, если нужно сохранить прозрачность.',
                },
                {
                    question: 'Можно ли конвертировать фото HEIC в JPG?',
                    answer: 'Да. Фото HEIC с iPhone сначала декодируются в браузере, а затем сохраняются как JPG.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'Конвертер зображень у JPG онлайн | ShotEasy',
            description: 'Перетворіть фото HEIC, зображення PNG і WebP на JPG без передавання на сервер. Налаштуйте якість JPEG і збережіть файли. Прозоре тло стане білим.',
            keywords: 'конвертер у JPG, HEIC у JPG, PNG у JPG, WebP у JPG',
            h1: 'Конвертер зображень у JPG',
            eyebrow: 'Пакетна конвертація',
            intro: [
                'Виберіть зображення та якість JPEG.',
                'Прозорі ділянки стануть білими.',
            ],
            sections: [
                {
                    title: 'Що таке JPG?',
                    body: [
                        'JPG (JPEG) — стандартний формат для фотографій. Він стискає зображення, відкидаючи дрібні деталі, які око майже не помічає, тому файли залишаються невеликими.',
                        'У JPG немає прозорості: прозорі області стають білими. Він найкраще підходить для фото і найгірше — для скриншотів, логотипів і тексту, де його стиснення помітне.'
                    ]
                },
                {
                    title: 'Коли конвертувати у JPG',
                    body: [
                        'Використовуйте JPG для фото, які надсилаєте поштою, завантажуєте в соцмережі або додаєте до документів, — скрізь, де сумісність важливіша за ідеальну якість.',
                        'Не використовуйте JPG для зображень із різкими краями або прозорістю: PNG або WebP збережуть їх чіткими.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'Зображення декодується в браузері та малюється на полотні, де прозорі області заливаються білим, а потім кодується у JPG з обраною вами якістю.',
                        'Вихідний файл не змінюється. Ви завантажуєте новий файл .jpg; на сервер нічого не надсилається.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація у JPG безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Чому в мого прозорого PNG з’явився білий фон?',
                    answer: 'JPG не зберігає прозорість, тому прозорі пікселі під час конвертації заливаються білим. Використовуйте PNG або WebP, якщо потрібно зберегти прозорість.'
                },
                {
                    question: 'Чи можна конвертувати фото HEIC у JPG?',
                    answer: 'Так. Фото HEIC з iPhone спочатку декодуються в браузері, а потім зберігаються як JPG.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'image-to-png': {
        en: {
            title: 'Image to PNG Converter for Screenshots and Photos | ShotEasy',
            description: 'Convert a screenshot, JPG, WebP or HEIC photo to PNG. Paste an image or choose files to convert in your browser. Keep transparent areas where present.',
            keywords: 'image to PNG converter, screenshot to PNG, JPG to PNG, WebP to PNG',
            h1: 'Image to PNG Converter',
            eyebrow: 'Batch image conversion',
            intro: [
                'Paste a screenshot or select photos to save as PNG.',
                'Existing transparency stays intact.',
            ],
            sections: [
                {
                    title: 'What is PNG?',
                    body: [
                        'PNG is a lossless format: unlike JPG it throws away no detail, so the converted image is pixel-for-pixel identical to the source.',
                        'PNG also supports full transparency, which makes it the standard for logos, icons, screenshots and overlays.',
                    ],
                },
                {
                    title: 'When to convert to PNG',
                    body: [
                        'Use PNG for screenshots, UI graphics, logos and images with text or transparency — anywhere exact pixels matter.',
                        'Don’t use PNG for large photos: the files are bigger than JPG or WebP, and the extra quality is invisible on a photo.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'Your image is decoded in the browser and drawn onto a canvas, then encoded as PNG without any quality loss.',
                        'No data leaves your device: the PNG is created locally and downloaded straight from your browser.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting to PNG free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'Will converting a JPG to PNG improve its quality?',
                    answer: 'No. PNG is lossless, but it can only preserve the quality that is already there — it cannot restore detail a JPG already lost.',
                },
                {
                    question: 'Does PNG keep transparency?',
                    answer: 'Yes. Transparent areas stay transparent, unlike JPG, which fills them white.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'Конвертер изображений в PNG онлайн | ShotEasy',
            description: 'Преобразуйте скриншот, JPG, WebP или фото HEIC в PNG в браузере. Вставьте снимок из буфера обмена или выберите файлы. Прозрачный фон сохранится.',
            keywords: 'конвертер в PNG, скриншот в PNG, JPG в PNG, WebP в PNG',
            h1: 'Конвертер изображений в PNG',
            eyebrow: 'Пакетная конвертация',
            intro: [
                'Вставьте скриншот или выберите фотографии.',
                'Прозрачные области останутся прозрачными.',
            ],
            sections: [
                {
                    title: 'Что такое PNG?',
                    body: [
                        'PNG — формат без потерь: в отличие от JPG он не отбрасывает детали, поэтому сконвертированное изображение попиксельно совпадает с исходным.',
                        'PNG также поддерживает полную прозрачность, поэтому это стандарт для логотипов, иконок, скриншотов и наложений.',
                    ],
                },
                {
                    title: 'Когда конвертировать в PNG',
                    body: [
                        'Используйте PNG для скриншотов, графики интерфейса, логотипов и изображений с текстом или прозрачностью — везде, где важны точные пиксели.',
                        'Не используйте PNG для больших фотографий: файлы получаются больше, чем JPG или WebP, а дополнительное качество на фото незаметно.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'Изображение декодируется в браузере и рисуется на холсте, а затем кодируется в PNG без потери качества.',
                        'Данные не покидают ваше устройство: PNG создаётся локально и скачивается прямо из браузера.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация в PNG бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Улучшит ли конвертация JPG в PNG качество?',
                    answer: 'Нет. PNG — формат без потерь, но он может лишь сохранить то качество, которое уже есть, — он не восстановит детали, уже потерянные в JPG.',
                },
                {
                    question: 'Сохраняет ли PNG прозрачность?',
                    answer: 'Да. Прозрачные области остаются прозрачными, в отличие от JPG, который заливает их белым.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'Конвертер зображень у PNG онлайн | ShotEasy',
            description: 'Перетворіть скриншот, JPG, WebP або фото HEIC на PNG у браузері. Вставте знімок з буфера обміну чи виберіть файли. Прозоре тло збережеться.',
            keywords: 'конвертер у PNG, скриншот у PNG, JPG у PNG, WebP у PNG',
            h1: 'Конвертер зображень у PNG',
            eyebrow: 'Пакетна конвертація',
            intro: [
                'Вставте скриншот або виберіть фотографії.',
                'Прозорі ділянки залишаться прозорими.',
            ],
            sections: [
                {
                    title: 'Що таке PNG?',
                    body: [
                        'PNG — формат без втрат: на відміну від JPG він не відкидає деталі, тому сконвертоване зображення попіксельно збігається з вихідним.',
                        'PNG також підтримує повну прозорість, тому це стандарт для логотипів, іконок, скриншотів і накладень.'
                    ]
                },
                {
                    title: 'Коли конвертувати у PNG',
                    body: [
                        'Використовуйте PNG для скриншотів, графіки інтерфейсу, логотипів і зображень із текстом або прозорістю — скрізь, де важливі точні пікселі.',
                        'Не використовуйте PNG для великих фотографій: файли виходять більшими, ніж JPG або WebP, а додаткова якість на фото непомітна.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'Зображення декодується в браузері та малюється на полотні, а потім кодується у PNG без втрати якості.',
                        'Дані не покидають ваш пристрій: PNG створюється локально і завантажується прямо з браузера.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація у PNG безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Чи покращить конвертація JPG у PNG якість?',
                    answer: 'Ні. PNG — формат без втрат, але він може лише зберегти ту якість, яка вже є, — він не відновить деталі, уже втрачені у JPG.'
                },
                {
                    question: 'Чи зберігає PNG прозорість?',
                    answer: 'Так. Прозорі області залишаються прозорими, на відміну від JPG, який заливає їх білим.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'images-to-pdf': {
        en: {
            title: 'Images to PDF Converter – Combine JPG and PNG | ShotEasy',
            description: 'Combine JPG, PNG and HEIC photos into one PDF with one image per page. Number the filenames to set the page order and create the PDF in your browser.',
            keywords: 'images to PDF, JPG to PDF, PNG to PDF, combine images into one PDF',
            h1: 'Combine Images into One PDF',
            eyebrow: 'One PDF per batch',
            intro: [
                'Each picture becomes a page in the PDF.',
                'Number your files 01, 02, 03 to set the order.',
            ],
            sections: [
                {
                    title: 'What is an image PDF?',
                    body: [
                        'A PDF made from images keeps each image on its own page at full size. It is the standard way to share scans, photo sets and receipts as one file.',
                        'Unlike a ZIP, a PDF opens everywhere — on phones, in browsers and in any PDF reader — with no extra software.',
                    ],
                },
                {
                    title: 'When to combine images into a PDF',
                    body: [
                        'Use it for scanned documents, expense receipts, photo albums, screenshots of a long page, or any set of images that belongs together.',
                        'If you need editable text, use OCR first: a PDF made from images contains pictures, not selectable text.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'Each image is decoded in the browser (HEIC and TIFF included) and placed on its own PDF page at its original size.',
                        'The browser places each image on a white background and encodes it as JPEG inside the PDF. The original images stay unchanged.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting images to PDF free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'Can I change the page order?',
                    answer: 'Files added together are sorted by name. Number them 01, 02, 03 before adding them, or add one file at a time in the order you want.',
                },
                {
                    question: 'Will the PDF contain selectable text?',
                    answer: 'No. The pages are images, so text inside them is not selectable. Use the OCR tool first if you need searchable text.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'Изображения в PDF – объединить JPG и PNG | ShotEasy',
            description: 'Объедините JPG, PNG и HEIC в один PDF в браузере. Каждое фото займёт отдельную страницу. Для нужного порядка пронумеруйте файлы перед добавлением.',
            keywords: 'изображения в PDF, JPG в PDF, PNG в PDF, объединить фото в PDF',
            h1: 'Объединить изображения в один PDF',
            eyebrow: 'Один PDF из нескольких фото',
            intro: [
                'Каждое фото займёт отдельную страницу.',
                'Пронумеруйте файлы 01, 02, 03 в нужном порядке.',
            ],
            sections: [
                {
                    title: 'Что такое PDF из изображений?',
                    body: [
                        'PDF из изображений хранит каждое изображение на отдельной странице в полном размере. Это стандартный способ поделиться сканами, наборами фото и чеками одним файлом.',
                        'В отличие от ZIP, PDF открывается везде — на телефонах, в браузерах и в любом просмотрщике PDF — без дополнительного софта.',
                    ],
                },
                {
                    title: 'Когда объединять изображения в PDF',
                    body: [
                        'Используйте это для отсканированных документов, чеков, фотоальбомов, скриншотов длинной страницы или любого набора изображений, которые должны быть вместе.',
                        'Если нужен редактируемый текст, сначала используйте OCR: PDF из изображений содержит картинки, а не выделяемый текст.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'Каждое изображение декодируется в браузере (включая HEIC и TIFF) и размещается на отдельной странице PDF в исходном размере.',
                        'Браузер помещает изображения на белый фон и сохраняет их в PDF в формате JPEG. Исходные файлы остаются без изменений.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация изображений в PDF бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Можно ли изменить порядок страниц?',
                    answer: 'Файлы из одной партии сортируются по имени. Пронумеруйте их перед добавлением или добавляйте по одному в нужном порядке.',
                },
                {
                    question: 'Будет ли в PDF выделяемый текст?',
                    answer: 'Нет. Страницы — это изображения, поэтому текст внутри них не выделяется. Сначала используйте инструмент OCR, если нужен текст с поиском.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'Зображення в PDF – об’єднати JPG і PNG | ShotEasy',
            description: 'Зберіть JPG, PNG та HEIC в один PDF у браузері. Кожне фото займе окрему сторінку. Пронумеруйте файли перед додаванням, щоб задати порядок.',
            keywords: 'зображення в PDF, JPG у PDF, PNG у PDF, об’єднати фото в PDF',
            h1: 'Об’єднати зображення в один PDF',
            eyebrow: 'Один PDF із кількох фото',
            intro: [
                'Кожне фото займе окрему сторінку.',
                'Пронумеруйте файли 01, 02, 03 у потрібному порядку.',
            ],
            sections: [
                {
                    title: 'Що таке PDF із зображень?',
                    body: [
                        'PDF із зображень зберігає кожне зображення на окремій сторінці в повному розмірі. Це стандартний спосіб поділитися сканами, наборами фото та чеками одним файлом.',
                        'На відміну від ZIP, PDF відкривається скрізь — на телефонах, у браузерах і в будь-якому переглядачі PDF — без додаткового софту.'
                    ]
                },
                {
                    title: 'Коли об’єднувати зображення у PDF',
                    body: [
                        'Використовуйте це для відсканованих документів, чеків, фотоальбомів, скриншотів довгої сторінки або будь-якого набору зображень, які мають бути разом.',
                        'Якщо потрібен редагований текст, спочатку скористайтеся OCR: PDF із зображень містить картинки, а не текст, що виділяється.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'Кожне зображення декодується в браузері (включно з HEIC і TIFF) і розміщується на окремій сторінці PDF у вихідному розмірі.',
                        'Браузер розміщує зображення на білому тлі та зберігає їх у PDF у форматі JPEG. Оригінали залишаються без змін.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація зображень у PDF безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Чи можна змінити порядок сторінок?',
                    answer: 'Файли однієї партії сортуються за назвою. Пронумеруйте їх заздалегідь або додавайте по одному в потрібному порядку.'
                },
                {
                    question: 'Чи буде в PDF текст, що виділяється?',
                    answer: 'Ні. Сторінки — це зображення, тому текст усередині них не виділяється. Спочатку скористайтеся інструментом OCR, якщо потрібен текст із пошуком.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'svg-to-png': {
        en: {
            title: 'SVG to PNG Converter – Keep Transparency | ShotEasy',
            description: 'Convert SVG to PNG for icons, logos and illustrations. Keep transparent areas and export at the SVG’s natural size, directly in your browser for free.',
            keywords: 'SVG to PNG, SVG to PNG converter, transparent PNG, convert SVG logo to PNG',
            h1: 'SVG to PNG Converter',
            eyebrow: 'Vector graphics',
            intro: [
                'Choose SVG files to export at their natural size.',
                'Transparent areas stay transparent in the PNG.',
            ],
            sections: [
                {
                    title: 'What is SVG?',
                    body: [
                        'SVG (Scalable Vector Graphics) describes an image as shapes and paths in code, not as pixels. It stays sharp at any size and is the standard for logos and icons on the web.',
                        'Because it is code, an SVG needs a browser or editor to render it — it is not a photo you can paste into a document or a chat app.',
                    ],
                },
                {
                    title: 'When to convert SVG to PNG',
                    body: [
                        'Use PNG when you need the logo or icon as a plain image: in a document, a presentation, a social post, or an app that does not accept SVG.',
                        'PNG keeps transparency, so icons and logos sit cleanly on any background.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'The SVG is loaded as an image in the browser and drawn onto a canvas at its natural size, then encoded as PNG without quality loss.',
                        'Note: SVGs that reference external images or web fonts may not render fully — the conversion uses only what is inside the file. Nothing is uploaded.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting SVG to PNG free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'What size will the PNG be?',
                    answer: 'The PNG is rendered at the SVG’s own width and height. If the SVG has no fixed size, it is rendered at its default size.',
                },
                {
                    question: 'Does the PNG keep transparency?',
                    answer: 'Yes. Transparent areas of the SVG stay transparent in the PNG.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'SVG в PNG онлайн с сохранением прозрачности | ShotEasy',
            description: 'Преобразуйте SVG в PNG онлайн бесплатно. Сохраните прозрачность логотипов, значков и иллюстраций при экспорте в исходном размере без отправки на сервер.',
            keywords: 'SVG в PNG, конвертер SVG в PNG, SVG в PNG с прозрачностью',
            h1: 'Конвертер SVG в PNG',
            eyebrow: 'Векторная графика',
            intro: [
                'Выберите SVG для экспорта в исходном размере.',
                'Прозрачность сохранится в PNG.',
            ],
            sections: [
                {
                    title: 'Что такое SVG?',
                    body: [
                        'SVG (Scalable Vector Graphics) описывает изображение фигурами и путями в коде, а не пикселями. Он остаётся чётким при любом размере и является стандартом для логотипов и иконок в вебе.',
                        'Поскольку это код, для отображения SVG нужен браузер или редактор — это не фото, которое можно вставить в документ или чат.',
                    ],
                },
                {
                    title: 'Когда конвертировать SVG в PNG',
                    body: [
                        'Используйте PNG, когда логотип или иконка нужны как обычное изображение: в документе, презентации, посте в соцсети или приложении, которое не принимает SVG.',
                        'PNG сохраняет прозрачность, поэтому иконки и логотипы чисто ложатся на любой фон.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'SVG загружается как изображение в браузере и рисуется на холсте в естественном размере, затем кодируется в PNG без потери качества.',
                        'Обратите внимание: SVG, ссылающиеся на внешние изображения или веб-шрифты, могут отобразиться не полностью — конвертация использует только то, что внутри файла. Ничего не загружается.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация SVG в PNG бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Какого размера будет PNG?',
                    answer: 'PNG рендерится в собственной ширине и высоте SVG. Если у SVG нет фиксированного размера, используется размер по умолчанию.',
                },
                {
                    question: 'Сохраняет ли PNG прозрачность?',
                    answer: 'Да. Прозрачные области SVG остаются прозрачными в PNG.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'SVG у PNG онлайн зі збереженням прозорості | ShotEasy',
            description: 'Перетворіть SVG на PNG онлайн безкоштовно. Збережіть прозорість логотипів, значків та ілюстрацій під час експорту у вихідному розмірі без передавання на сервер.',
            keywords: 'SVG у PNG, конвертер SVG у PNG, SVG у PNG з прозорістю',
            h1: 'Конвертер SVG у PNG',
            eyebrow: 'Векторна графіка',
            intro: [
                'Виберіть SVG для експорту у вихідному розмірі.',
                'Прозорість збережеться у PNG.',
            ],
            sections: [
                {
                    title: 'Що таке SVG?',
                    body: [
                        'SVG (Scalable Vector Graphics) описує зображення фігурами та шляхами в коді, а не пікселями. Він залишається чітким за будь-якого розміру і є стандартом для логотипів та іконок у вебі.',
                        'Оскільки це код, для відображення SVG потрібен браузер або редактор — це не фото, яке можна вставити в документ або чат.'
                    ]
                },
                {
                    title: 'Коли конвертувати SVG у PNG',
                    body: [
                        'Використовуйте PNG, коли логотип або іконка потрібні як звичайне зображення: у документі, презентації, дописі в соцмережі або програмі, яка не приймає SVG.',
                        'PNG зберігає прозорість, тому іконки та логотипи чисто лягають на будь-який фон.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'SVG завантажується як зображення в браузері та малюється на полотні в природному розмірі, потім кодується у PNG без втрати якості.',
                        'Зверніть увагу: SVG, що посилаються на зовнішні зображення або вебшрифти, можуть відобразитися не повністю — конвертація використовує лише те, що всередині файлу. Нічого не завантажується.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація SVG у PNG безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Якого розміру буде PNG?',
                    answer: 'PNG рендериться у власній ширині та висоті SVG. Якщо у SVG немає фіксованого розміру, використовується розмір за замовчуванням.'
                },
                {
                    question: 'Чи зберігає PNG прозорість?',
                    answer: 'Так. Прозорі області SVG залишаються прозорими в PNG.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'svg-to-jpg': {
        en: {
            title: 'SVG to JPG Converter – White Background | ShotEasy',
            description: 'Turn SVG graphics into JPG images for forms, emails and slides. Choose JPEG quality and save each graphic with a white background in your browser.',
            keywords: 'SVG to JPG, SVG to JPEG, SVG to JPG converter, SVG white background',
            h1: 'SVG to JPG Converter',
            eyebrow: 'Vector graphics',
            intro: [
                'Choose a quality setting for your JPG files.',
                'Transparent parts of the SVG turn white.',
            ],
            sections: [
                {
                    title: 'What is SVG?',
                    body: [
                        'SVG (Scalable Vector Graphics) describes an image as shapes and paths in code, not as pixels. It stays sharp at any size and is the standard for logos and icons on the web.',
                        'Because it is code, an SVG needs a browser or editor to render it — it is not a photo you can paste into a document or a chat app.',
                    ],
                },
                {
                    title: 'When to convert SVG to JPG',
                    body: [
                        'Use JPG when the image has to work everywhere: email attachments, documents, forms, or apps that do not accept SVG or PNG.',
                        'JPG has no transparency, so it suits logos and icons on a solid background — not ones that need to float over other content.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'The SVG is loaded as an image in the browser and drawn onto a canvas at its natural size, with transparent areas filled white, then encoded as JPG at the quality you choose.',
                        'Note: SVGs that reference external images or web fonts may not render fully — the conversion uses only what is inside the file. Nothing is uploaded.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting SVG to JPG free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'What size will the JPG be?',
                    answer: 'The JPG is rendered at the SVG’s own width and height. If the SVG has no fixed size, it is rendered at its default size.',
                },
                {
                    question: 'Why does my icon have a white background now?',
                    answer: 'JPG cannot store transparency, so transparent pixels are filled with white. Use PNG or WebP if you need to keep transparency.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'SVG в JPG онлайн на белом фоне | ShotEasy',
            description: 'Преобразуйте SVG в JPG для анкет, писем и презентаций. Задайте качество JPEG, и браузер сохранит графику с белым фоном без загрузки на сервер.',
            keywords: 'SVG в JPG, SVG в JPEG, конвертер SVG в JPG, SVG на белом фоне',
            h1: 'Конвертер SVG в JPG',
            eyebrow: 'Векторная графика',
            intro: [
                'Выберите качество для файлов JPG.',
                'Вместо прозрачного фона появится белый.',
            ],
            sections: [
                {
                    title: 'Что такое SVG?',
                    body: [
                        'SVG (Scalable Vector Graphics) описывает изображение фигурами и путями в коде, а не пикселями. Он остаётся чётким при любом размере и является стандартом для логотипов и иконок в вебе.',
                        'Поскольку это код, для отображения SVG нужен браузер или редактор — это не фото, которое можно вставить в документ или чат.',
                    ],
                },
                {
                    title: 'Когда конвертировать SVG в JPG',
                    body: [
                        'Используйте JPG, когда изображение должно работать везде: вложения в письмах, документы, формы или приложения, которые не принимают SVG или PNG.',
                        'В JPG нет прозрачности, поэтому он подходит для логотипов и иконок на сплошном фоне, а не для тех, что должны лежать поверх другого содержимого.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'SVG загружается как изображение в браузере и рисуется на холсте в естественном размере, прозрачные области заливаются белым, а затем файл кодируется в JPG с выбранным вами качеством.',
                        'Обратите внимание: SVG, ссылающиеся на внешние изображения или веб-шрифты, могут отобразиться не полностью — конвертация использует только то, что внутри файла. Ничего не загружается.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация SVG в JPG бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Какого размера будет JPG?',
                    answer: 'JPG рендерится в собственной ширине и высоте SVG. Если у SVG нет фиксированного размера, используется размер по умолчанию.',
                },
                {
                    question: 'Почему у моей иконки теперь белый фон?',
                    answer: 'JPG не хранит прозрачность, поэтому прозрачные области заливаются белым. Используйте PNG или WebP, если нужно сохранить прозрачность.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'SVG у JPG онлайн на білому тлі | ShotEasy',
            description: 'Перетворіть SVG на JPG для анкет, листів і презентацій. Виберіть якість JPEG та збережіть графіку на білому тлі прямо у браузері.',
            keywords: 'SVG у JPG, SVG у JPEG, конвертер SVG у JPG, SVG на білому тлі',
            h1: 'Конвертер SVG у JPG',
            eyebrow: 'Векторна графіка',
            intro: [
                'Виберіть якість файлів JPG.',
                'Прозоре тло стане білим.',
            ],
            sections: [
                {
                    title: 'Що таке SVG?',
                    body: [
                        'SVG (Scalable Vector Graphics) описує зображення фігурами та шляхами в коді, а не пікселями. Він залишається чітким за будь-якого розміру і є стандартом для логотипів та іконок у вебі.',
                        'Оскільки це код, для відображення SVG потрібен браузер або редактор — це не фото, яке можна вставити в документ або чат.'
                    ]
                },
                {
                    title: 'Коли конвертувати SVG у JPG',
                    body: [
                        'Використовуйте JPG, коли зображення має працювати скрізь: вкладення в листах, документи, форми або програми, які не приймають SVG або PNG.',
                        'У JPG немає прозорості, тому він підходить для логотипів та іконок на суцільному фоні, а не для тих, що мають лежати поверх іншого вмісту.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'SVG завантажується як зображення в браузері та малюється на полотні в природному розмірі, прозорі області заливаються білим, а потім файл кодується у JPG з обраною вами якістю.',
                        'Зверніть увагу: SVG, що посилаються на зовнішні зображення або вебшрифти, можуть відобразитися не повністю — конвертація використовує лише те, що всередині файлу. Нічого не завантажується.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація SVG у JPG безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Якого розміру буде JPG?',
                    answer: 'JPG рендериться у власній ширині та висоті SVG. Якщо у SVG немає фіксованого розміру, використовується розмір за замовчуванням.'
                },
                {
                    question: 'Чому в моєї іконки тепер білий фон?',
                    answer: 'JPG не зберігає прозорість, тому прозорі області заливаються білим. Використовуйте PNG або WebP, якщо потрібно зберегти прозорість.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'svg-to-webp': {
        en: {
            title: 'SVG to WebP Converter for Logos and Icons | ShotEasy',
            description: 'Convert SVG to WebP for websites and apps. Set the image quality and save logos or icons at their natural size with transparency, all in your browser.',
            keywords: 'SVG to WebP, SVG to WebP converter, convert SVG icons to WebP',
            h1: 'SVG to WebP Converter',
            eyebrow: 'Vector graphics',
            intro: [
                'Export logos and icons as WebP images.',
                'Choose a quality level and keep the transparent background.',
            ],
            sections: [
                {
                    title: 'What is SVG?',
                    body: [
                        'SVG (Scalable Vector Graphics) describes an image as shapes and paths in code, not as pixels. It stays sharp at any size and is the standard for logos and icons on the web.',
                        'Because it is code, an SVG needs a browser or editor to render it — it is not a photo you can paste into a document or a chat app.',
                    ],
                },
                {
                    title: 'When to convert SVG to WebP',
                    body: [
                        'Use WebP for logos and icons on a website: it is smaller than PNG at the same visible quality, loads faster, and keeps transparency.',
                        'WebP is the best choice when the image is headed for the web and file size matters.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'The SVG is loaded as an image in the browser and drawn onto a canvas at its natural size, then encoded to WebP at the quality you choose — 92% by default.',
                        'Transparency is preserved. Note: SVGs that reference external images or web fonts may not render fully — the conversion uses only what is inside the file. Nothing is uploaded.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting SVG to WebP free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'What size will the WebP be?',
                    answer: 'The WebP is rendered at the SVG’s own width and height. If the SVG has no fixed size, it is rendered at its default size.',
                },
                {
                    question: 'Does the WebP keep transparency?',
                    answer: 'Yes. Transparent areas of the SVG stay transparent in the WebP.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'SVG в WebP онлайн для логотипов и значков | ShotEasy',
            description: 'Конвертируйте SVG в WebP для сайтов и приложений. Выберите качество и сохраните логотипы или иконки в исходном размере с прозрачным фоном в браузере.',
            keywords: 'SVG в WebP, конвертер SVG в WebP, иконка SVG в WebP',
            h1: 'Конвертер SVG в WebP',
            eyebrow: 'Векторная графика',
            intro: [
                'Сохраните логотипы и иконки в формате WebP.',
                'Выберите качество. Прозрачный фон сохранится.',
            ],
            sections: [
                {
                    title: 'Что такое SVG?',
                    body: [
                        'SVG (Scalable Vector Graphics) описывает изображение фигурами и путями в коде, а не пикселями. Он остаётся чётким при любом размере и является стандартом для логотипов и иконок в вебе.',
                        'Поскольку это код, для отображения SVG нужен браузер или редактор — это не фото, которое можно вставить в документ или чат.',
                    ],
                },
                {
                    title: 'Когда конвертировать SVG в WebP',
                    body: [
                        'Используйте WebP для логотипов и иконок на сайте: он меньше PNG при том же видимом качестве, грузится быстрее и сохраняет прозрачность.',
                        'WebP — лучший выбор, когда изображение предназначено для веба и важен размер файла.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'SVG загружается как изображение в браузере и рисуется на холсте в естественном размере, а затем кодируется в WebP с выбранным вами качеством — по умолчанию 92%.',
                        'Прозрачность сохраняется. Обратите внимание: SVG, ссылающиеся на внешние изображения или веб-шрифты, могут отобразиться не полностью — конвертация использует только то, что внутри файла. Ничего не загружается.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация SVG в WebP бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Какого размера будет WebP?',
                    answer: 'WebP рендерится в собственной ширине и высоте SVG. Если у SVG нет фиксированного размера, используется размер по умолчанию.',
                },
                {
                    question: 'Сохраняет ли WebP прозрачность?',
                    answer: 'Да. Прозрачные области SVG остаются прозрачными в WebP.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'SVG у WebP онлайн для логотипів і значків | ShotEasy',
            description: 'Конвертуйте SVG у WebP для сайтів і застосунків. Виберіть якість і збережіть логотипи чи значки у вихідному розмірі з прозорим тлом у браузері.',
            keywords: 'SVG у WebP, конвертер SVG у WebP, значок SVG у WebP',
            h1: 'Конвертер SVG у WebP',
            eyebrow: 'Векторна графіка',
            intro: [
                'Збережіть логотипи та значки у форматі WebP.',
                'Виберіть якість. Прозоре тло збережеться.',
            ],
            sections: [
                {
                    title: 'Що таке SVG?',
                    body: [
                        'SVG (Scalable Vector Graphics) описує зображення фігурами та шляхами в коді, а не пікселями. Він залишається чітким за будь-якого розміру і є стандартом для логотипів та іконок у вебі.',
                        'Оскільки це код, для відображення SVG потрібен браузер або редактор — це не фото, яке можна вставити в документ або чат.'
                    ]
                },
                {
                    title: 'Коли конвертувати SVG у WebP',
                    body: [
                        'Використовуйте WebP для логотипів та іконок на сайті: він менший за PNG за тієї самої видимої якості, завантажується швидше і зберігає прозорість.',
                        'WebP — найкращий вибір, коли зображення призначене для вебу і важливий розмір файлу.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'SVG завантажується як зображення в браузері та малюється на полотні в природному розмірі, а потім кодується у WebP з обраною вами якістю — за замовчуванням 92%.',
                        'Прозорість зберігається. Зверніть увагу: SVG, що посилаються на зовнішні зображення або вебшрифти, можуть відобразитися не повністю — конвертація використовує лише те, що всередині файлу. Нічого не завантажується.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація SVG у WebP безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Якого розміру буде WebP?',
                    answer: 'WebP рендериться у власній ширині та висоті SVG. Якщо у SVG немає фіксованого розміру, використовується розмір за замовчуванням.'
                },
                {
                    question: 'Чи зберігає WebP прозорість?',
                    answer: 'Так. Прозорі області SVG залишаються прозорими у WebP.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'png-to-ico': {
        en: {
            title: 'PNG to ICO Converter – Create a Favicon Online | ShotEasy',
            description: 'Turn a PNG into an ICO favicon or Windows icon. Choose a square size from 16 to 256 pixels, keep transparency and download the icon without uploading files.',
            keywords: 'PNG to ICO, PNG to favicon, ICO converter, Windows icon',
            h1: 'PNG to ICO Converter',
            eyebrow: 'Favicons and app icons',
            intro: [
                'Choose a square PNG and an icon size from 16 to 256 px.',
                'Try 32 × 32 px for a website favicon.',
            ],
            sections: [
                {
                    title: 'What is ICO?',
                    body: [
                        'ICO is a container for icon images. A single .ico file holds one or more images at fixed sizes, and Windows, browsers and apps read it directly.',
                        'The classic use is favicon.ico — the small icon a browser shows in the tab and bookmarks for a website.',
                    ],
                },
                {
                    title: 'When to convert PNG to ICO',
                    body: [
                        'Use ICO for website favicons, desktop shortcuts and app icons — anywhere the system expects an icon file rather than a plain image.',
                        'For a favicon, 16×16 or 32×32 pixels is standard; 48×48 and larger sizes look sharper on high-resolution screens.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'Each ICO contains one square image at the selected size. Use a square PNG to avoid stretching the design.',
                        'Transparency is preserved, so the icon has no white box around it. Nothing is uploaded.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting PNG to ICO free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'What size should I choose for a favicon?',
                    answer: '16×16 or 32×32 pixels is the standard favicon size. Choose 48×48 or larger if the icon also appears on high-resolution screens.',
                },
                {
                    question: 'Does the ICO keep transparency?',
                    answer: 'Yes. Transparent areas of the PNG stay transparent in the ICO.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'PNG в ICO онлайн – создать фавикон для сайта | ShotEasy',
            description: 'Создайте фавикон или значок Windows из PNG. Выберите размер от 16 до 256 пикселей и скачайте файл ICO с прозрачным фоном без отправки исходника на сервер.',
            keywords: 'PNG в ICO, создать фавикон из PNG, конвертер ICO, значок Windows',
            h1: 'Конвертер PNG в ICO',
            eyebrow: 'Фавиконы и иконки приложений',
            intro: [
                'Выберите квадратный PNG и размер от 16 до 256 пикселей.',
                'Для фавикона попробуйте 32 × 32 пикселя.',
            ],
            sections: [
                {
                    title: 'Что такое ICO?',
                    body: [
                        'ICO — контейнер для изображений иконок. Один файл .ico содержит одно или несколько изображений фиксированных размеров, и Windows, браузеры и приложения читают его напрямую.',
                        'Классическое применение — favicon.ico: маленькая иконка, которую браузер показывает во вкладке и закладках для сайта.',
                    ],
                },
                {
                    title: 'Когда конвертировать PNG в ICO',
                    body: [
                        'Используйте ICO для фавиконок сайтов, ярлыков на рабочем столе и иконок приложений — везде, где система ожидает файл иконки, а не обычное изображение.',
                        'Для фавиконки стандарт — 16×16 или 32×32 пикселя; 48×48 и больше выглядят резче на экранах высокого разрешения.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'Каждый ICO содержит одно квадратное изображение выбранного размера. Используйте квадратный PNG, чтобы избежать искажений.',
                        'Прозрачность сохраняется, поэтому у иконки нет белой рамки. Ничего не загружается.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация PNG в ICO бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Какой размер выбрать для фавиконки?',
                    answer: 'Стандартный размер фавиконки — 16×16 или 32×32 пикселя. Выберите 48×48 или больше, если иконка также будет на экранах высокого разрешения.',
                },
                {
                    question: 'Сохраняет ли ICO прозрачность?',
                    answer: 'Да. Прозрачные области PNG остаются прозрачными в ICO.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'PNG в ICO онлайн – створити фавікон для сайту | ShotEasy',
            description: 'Створіть фавікон або значок Windows з PNG. Виберіть розмір від 16 до 256 пікселів і збережіть файл ICO з прозорим тлом без передавання оригіналу на сервер.',
            keywords: 'PNG в ICO, створити фавікон з PNG, конвертер ICO, значок Windows',
            h1: 'Конвертер PNG в ICO',
            eyebrow: 'Фавікони та значки застосунків',
            intro: [
                'Виберіть квадратний PNG і розмір від 16 до 256 пікселів.',
                'Для фавікона спробуйте 32 × 32 пікселі.',
            ],
            sections: [
                {
                    title: 'Що таке ICO?',
                    body: [
                        'ICO — контейнер для зображень іконок. Один файл .ico містить одне або кілька зображень фіксованих розмірів, і Windows, браузери та програми читають його напряму.',
                        'Класичне застосування — favicon.ico: маленька іконка, яку браузер показує у вкладці та закладках для сайту.'
                    ]
                },
                {
                    title: 'Коли конвертувати PNG у ICO',
                    body: [
                        'Використовуйте ICO для фавіконок сайтів, ярликів на робочому столі та іконок програм — скрізь, де система очікує файл іконки, а не звичайне зображення.',
                        'Для фавіконки стандарт — 16×16 або 32×32 пікселі; 48×48 і більше виглядають різкіше на екранах високої роздільної здатності.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'Кожен ICO містить одне квадратне зображення вибраного розміру. Використовуйте квадратний PNG, щоб уникнути спотворень.',
                        'Прозорість зберігається, тому в іконки немає білої рамки. Нічого не завантажується.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація PNG у ICO безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Який розмір вибрати для фавіконки?',
                    answer: 'Стандартний розмір фавіконки — 16×16 або 32×32 пікселі. Виберіть 48×48 або більше, якщо іконка також буде на екранах високої роздільної здатності.'
                },
                {
                    question: 'Чи зберігає ICO прозорість?',
                    answer: 'Так. Прозорі області PNG залишаються прозорими в ICO.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'pdf-to-images': {
        en: {
            title: 'PDF to PNG Converter – Save PDF Pages as Images | ShotEasy',
            description: 'Convert PDF to PNG online. Set the scale from 0.5× to 4×, save one image per page and download multiple pages as a ZIP. Your PDF stays in your browser.',
            keywords: 'PDF to PNG, PDF to images, save PDF pages as PNG, PDF to PNG converter',
            h1: 'Convert PDF Pages to PNG Images',
            eyebrow: 'PDF pages to images',
            intro: [
                'Each PDF page becomes a separate PNG.',
                'Choose a scale and download multiple pages as a ZIP.',
            ],
            sections: [
                {
                    title: 'What does PDF to images mean?',
                    body: [
                        'Each page of the PDF becomes a separate image file, rendered exactly as the page looks — text, photos, tables and all.',
                        'Images are easier to share than a PDF: paste them into a chat, a document or a social post without asking anyone to open a PDF reader.',
                    ],
                },
                {
                    title: 'When to convert PDF pages to images',
                    body: [
                        'Use it to share a single page on social media, to use a slide as a picture, to extract a scan, or to preview a document where only images are accepted.',
                        'It is also handy for archiving: a page saved as an image keeps its exact appearance even if fonts or software change later.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'Each PDF page is rendered in the browser with pdf.js onto a canvas at the scale you choose, then saved as a PNG image.',
                        'The PDF Scale setting controls sharpness: higher values make crisper images and larger files. Password-protected PDFs cannot be opened. Nothing is uploaded.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting PDF to images free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'What image quality will I get?',
                    answer: 'Use the PDF Scale setting: 2× is the default and looks sharp on most screens. Raise it for print-quality images, or lower it for smaller files.',
                },
                {
                    question: 'Can I convert a password-protected PDF?',
                    answer: 'No. Encrypted PDFs cannot be opened here. Remove the password in a PDF app first, then convert the pages.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'PDF в PNG онлайн – страницы в картинки | ShotEasy',
            description: 'Преобразуйте PDF в PNG в масштабе от 0,5× до 4×. Сохраните каждую страницу как изображение и скачайте все страницы в ZIP без отправки PDF на сервер.',
            keywords: 'PDF в PNG, PDF в картинки, сохранить страницы PDF в PNG',
            h1: 'Конвертер PDF в PNG',
            eyebrow: 'Страницы PDF в изображения',
            intro: [
                'Каждая страница PDF станет отдельным файлом PNG.',
                'Выберите масштаб и скачайте страницы в ZIP.',
            ],
            sections: [
                {
                    title: 'Что значит «PDF в изображения»?',
                    body: [
                        'Каждая страница PDF становится отдельным файлом изображения, отрисованным точно так, как выглядит страница, — с текстом, фото, таблицами и всем остальным.',
                        'Изображениями делиться проще, чем PDF: их можно вставить в чат, документ или пост в соцсети, не прося никого открывать просмотрщик PDF.',
                    ],
                },
                {
                    title: 'Когда конвертировать страницы PDF в изображения',
                    body: [
                        'Используйте это, чтобы поделиться одной страницей в соцсетях, использовать слайд как картинку, извлечь скан или показать документ там, где принимаются только изображения.',
                        'Это также удобно для архива: страница, сохранённая как изображение, сохраняет точный вид, даже если шрифты или программы позже изменятся.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'Каждая страница PDF рендерится в браузере с помощью pdf.js на холст в выбранном вами масштабе, а затем сохраняется как изображение PNG.',
                        'Настройка «Масштаб PDF» управляет резкостью: большие значения дают более чёткие изображения и большие файлы. PDF с паролем открыть нельзя. Ничего не загружается.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация PDF в изображения бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Какое качество изображений я получу?',
                    answer: 'Используйте настройку «Масштаб PDF»: 2× по умолчанию и выглядит резко на большинстве экранов. Поднимите для качества печати или уменьшите для меньших файлов.',
                },
                {
                    question: 'Можно ли конвертировать PDF с паролем?',
                    answer: 'Нет. Зашифрованные PDF здесь не открываются. Сначала снимите пароль в приложении для PDF, затем конвертируйте страницы.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'PDF у PNG онлайн – сторінки як зображення | ShotEasy',
            description: 'Перетворіть PDF на PNG у масштабі від 0,5× до 4×. Збережіть кожну сторінку як зображення та завантажте всі сторінки у ZIP без передавання PDF на сервер.',
            keywords: 'PDF у PNG, PDF у зображення, зберегти сторінки PDF у PNG',
            h1: 'Конвертер PDF у PNG',
            eyebrow: 'Сторінки PDF у зображення',
            intro: [
                'Кожна сторінка PDF стане окремим файлом PNG.',
                'Виберіть масштаб і завантажте сторінки в ZIP.',
            ],
            sections: [
                {
                    title: 'Що означає «PDF у зображення»?',
                    body: [
                        'Кожна сторінка PDF стає окремим файлом зображення, відмальованим точно так, як виглядає сторінка, — з текстом, фото, таблицями та всім іншим.',
                        'Зображеннями ділитися простіше, ніж PDF: їх можна вставити в чат, документ або допис у соцмережі, не просячи нікого відкривати переглядач PDF.'
                    ]
                },
                {
                    title: 'Коли конвертувати сторінки PDF у зображення',
                    body: [
                        'Використовуйте це, щоб поділитися однією сторінкою в соцмережах, використати слайд як картинку, витягти скан або показати документ там, де приймаються лише зображення.',
                        'Це також зручно для архіву: сторінка, збережена як зображення, зберігає точний вигляд, навіть якщо шрифти або програми пізніше зміняться.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'Кожна сторінка PDF рендериться в браузері за допомогою pdf.js на полотно в обраному вами масштабі, а потім зберігається як зображення PNG.',
                        'Налаштування «Масштаб PDF» керує різкістю: більші значення дають чіткіші зображення і більші файли. PDF із паролем відкрити не можна. Нічого не завантажується.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація PDF у зображення безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Яку якість зображень я отримаю?',
                    answer: 'Використовуйте налаштування «Масштаб PDF»: 2× за замовчуванням і виглядає різко на більшості екранів. Підніміть для якості друку або зменште для менших файлів.'
                },
                {
                    question: 'Чи можна конвертувати PDF із паролем?',
                    answer: 'Ні. Зашифровані PDF тут не відкриваються. Спочатку зніміть пароль у програмі для PDF, потім конвертуйте сторінки.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'pdf-to-jpg': {
        en: {
            title: 'PDF to JPG Converter – Save Each Page as a JPEG | ShotEasy',
            description: 'Convert PDF to JPG online for free. Adjust scale and JPEG quality, then download your pages as images or a ZIP for sharing by email. No file upload required.',
            keywords: 'PDF to JPG, PDF to JPEG, PDF to JPG converter, save PDF as JPG',
            h1: 'PDF to JPG Converter',
            eyebrow: 'PDF pages to images',
            intro: [
                'Save each PDF page as a JPG for email or sharing.',
                'Adjust the scale for detail and JPEG quality for file size.',
            ],
            sections: [
                {
                    title: 'What does PDF to JPG mean?',
                    body: [
                        'Each page of the PDF becomes a separate JPG file, rendered exactly as the page looks — text, photos, tables and all.',
                        'JPG files are much smaller than PNG, so they are the best choice when you need to share or upload pages quickly.',
                    ],
                },
                {
                    title: 'When to convert PDF pages to JPG',
                    body: [
                        'Use it to share a page by email or chat, to attach a document page to a form, or to publish a page where only photos are accepted.',
                        'JPG suits pages that are mostly photos or printed text. For pages with sharp diagrams or tiny text, PNG stays crisper.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'Each PDF page is rendered in the browser with pdf.js onto a canvas at the scale you choose, then encoded as JPG at the quality you set.',
                        'The PDF Scale setting controls sharpness: higher values make crisper images and larger files. Password-protected PDFs cannot be opened. Nothing is uploaded.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting PDF to JPG free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'Will the JPG be sharp enough to read?',
                    answer: 'At the default 2× scale, text on the page is sharp on most screens. Raise the PDF Scale setting if small print looks blurry.',
                },
                {
                    question: 'Can I convert a password-protected PDF?',
                    answer: 'No. Encrypted PDFs cannot be opened here. Remove the password in a PDF app first, then convert the pages.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'PDF в JPG онлайн – конвертер страниц в JPEG | ShotEasy',
            description: 'Преобразуйте PDF в JPG бесплатно в браузере. Настройте масштаб и качество JPEG и скачайте страницы в виде изображений или архива ZIP без отправки на сервер.',
            keywords: 'PDF в JPG, PDF в JPEG, конвертер PDF в JPG, сохранить PDF как фото',
            h1: 'Конвертер PDF в JPG',
            eyebrow: 'Страницы PDF в изображения',
            intro: [
                'Сохраните каждую страницу PDF как отдельный JPG.',
                'Настройте масштаб и качество JPEG.',
            ],
            sections: [
                {
                    title: 'Что значит «PDF в JPG»?',
                    body: [
                        'Каждая страница PDF становится отдельным файлом JPG, отрисованным точно так, как выглядит страница, — с текстом, фото, таблицами и всем остальным.',
                        'Файлы JPG намного меньше PNG, поэтому это лучший выбор, когда нужно быстро поделиться страницами или загрузить их.',
                    ],
                },
                {
                    title: 'Когда конвертировать страницы PDF в JPG',
                    body: [
                        'Используйте это, чтобы поделиться страницей по почте или в чате, приложить страницу документа к форме или опубликовать страницу там, где принимаются только фото.',
                        'JPG подходит для страниц, где в основном фото или печатный текст. Для страниц с резкими схемами или мелким текстом PNG остаётся чётче.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'Каждая страница PDF рендерится в браузере с помощью pdf.js на холст в выбранном вами масштабе, а затем кодируется в JPG с установленным вами качеством.',
                        'Настройка «Масштаб PDF» управляет резкостью: большие значения дают более чёткие изображения и большие файлы. PDF с паролем открыть нельзя. Ничего не загружается.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация PDF в JPG бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Будет ли JPG достаточно резким для чтения?',
                    answer: 'При масштабе 2× по умолчанию текст на странице резкий на большинстве экранов. Поднимите настройку «Масштаб PDF», если мелкий шрифт выглядит размытым.',
                },
                {
                    question: 'Можно ли конвертировать PDF с паролем?',
                    answer: 'Нет. Зашифрованные PDF здесь не открываются. Сначала снимите пароль в приложении для PDF, затем конвертируйте страницы.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'PDF у JPG онлайн – конвертер сторінок у JPEG | ShotEasy',
            description: 'Безкоштовно перетворіть PDF на JPG у браузері. Налаштуйте масштаб і якість JPEG та збережіть сторінки як зображення або ZIP без передавання на сервер.',
            keywords: 'PDF у JPG, PDF у JPEG, конвертер PDF у JPG, зберегти PDF як фото',
            h1: 'Конвертер PDF у JPG',
            eyebrow: 'Сторінки PDF у зображення',
            intro: [
                'Збережіть кожну сторінку PDF як окремий JPG.',
                'Налаштуйте масштаб і якість JPEG.',
            ],
            sections: [
                {
                    title: 'Що означає «PDF у JPG»?',
                    body: [
                        'Кожна сторінка PDF стає окремим файлом JPG, відмальованим точно так, як виглядає сторінка, — з текстом, фото, таблицями та всім іншим.',
                        'Файли JPG набагато менші за PNG, тому це найкращий вибір, коли потрібно швидко поділитися сторінками або завантажити їх.'
                    ]
                },
                {
                    title: 'Коли конвертувати сторінки PDF у JPG',
                    body: [
                        'Використовуйте це, щоб поділитися сторінкою поштою або в чаті, додати сторінку документа до форми або опублікувати сторінку там, де приймаються лише фото.',
                        'JPG підходить для сторінок, де здебільшого фото або друкований текст. Для сторінок із різкими схемами або дрібним текстом PNG залишається чіткішим.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'Кожна сторінка PDF рендериться в браузері за допомогою pdf.js на полотно в обраному вами масштабі, а потім кодується у JPG зі встановленою вами якістю.',
                        'Налаштування «Масштаб PDF» керує різкістю: більші значення дають чіткіші зображення і більші файли. PDF із паролем відкрити не можна. Нічого не завантажується.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація PDF у JPG безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Чи буде JPG достатньо різким для читання?',
                    answer: 'За масштабу 2× за замовчуванням текст на сторінці різкий на більшості екранів. Підніміть налаштування «Масштаб PDF», якщо дрібний шрифт виглядає розмитим.'
                },
                {
                    question: 'Чи можна конвертувати PDF із паролем?',
                    answer: 'Ні. Зашифровані PDF тут не відкриваються. Спочатку зніміть пароль у програмі для PDF, потім конвертуйте сторінки.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'pdf-to-webp': {
        en: {
            title: 'PDF to WebP Converter – Export Each Page Online | ShotEasy',
            description: 'Convert PDF to WebP images for websites and previews. Adjust scale and quality, then download a WebP per page or a ZIP of all pages. No uploads or signup.',
            keywords: 'PDF to WebP, PDF to WebP converter, convert PDF pages to WebP',
            h1: 'PDF to WebP Converter',
            eyebrow: 'PDF pages to images',
            intro: [
                'Turn each PDF page into a WebP image for the web.',
                'Choose the scale and quality before exporting.',
            ],
            sections: [
                {
                    title: 'What does PDF to WebP mean?',
                    body: [
                        'Each page of the PDF becomes a separate WebP file, rendered exactly as the page looks — text, photos, tables and all.',
                        'WebP can reduce the size of a photo-heavy page. For small text or diagrams, compare a PNG export at the same scale.',
                    ],
                },
                {
                    title: 'When to convert PDF pages to WebP',
                    body: [
                        'Use it to publish document pages on a website, to share pages in chats where file size matters, or to build a fast image gallery from a PDF.',
                        'The page is rendered on a white background. To check small text, open a sample page at the size visitors will see.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'Each PDF page is rendered in the browser with pdf.js onto a canvas at the scale you choose, then encoded to WebP at the quality you set.',
                        'The PDF Scale setting controls sharpness: higher values make crisper images and larger files. Password-protected PDFs cannot be opened. Nothing is uploaded.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting PDF to WebP free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'Is WebP smaller than JPG for PDF pages?',
                    answer: 'It depends on the page and quality setting. Export the same page as WebP and JPG at the same scale and compare file sizes and legibility.',
                },
                {
                    question: 'Can I convert a password-protected PDF?',
                    answer: 'No. Encrypted PDFs cannot be opened here. Remove the password in a PDF app first, then convert the pages.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'PDF в WebP онлайн – конвертер страниц для сайта | ShotEasy',
            description: 'Преобразуйте PDF в WebP для сайта. Задайте масштаб и качество, получите по изображению на страницу и скачайте всё в ZIP без загрузки на сервер.',
            keywords: 'PDF в WebP, конвертер PDF в WebP, страницы PDF в WebP',
            h1: 'Конвертер PDF в WebP',
            eyebrow: 'Страницы PDF в изображения',
            intro: [
                'Создайте превью каждой страницы PDF в формате WebP.',
                'Выберите масштаб и качество перед экспортом.',
            ],
            sections: [
                {
                    title: 'Что значит «PDF в WebP»?',
                    body: [
                        'Каждая страница PDF становится отдельным файлом WebP, отрисованным точно так, как выглядит страница, — с текстом, фото, таблицами и всем остальным.',
                        'WebP помогает уменьшить размер страниц с фотографиями. Для мелкого текста или схем сравните результат с PNG в том же масштабе.',
                    ],
                },
                {
                    title: 'Когда конвертировать страницы PDF в WebP',
                    body: [
                        'Используйте это, чтобы публиковать страницы документов на сайте, делиться страницами в чатах, где важен размер файла, или собрать быструю галерею изображений из PDF.',
                        'Страница сохраняется на белом фоне. Проверьте мелкий текст в том размере, в котором его увидят посетители.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'Каждая страница PDF рендерится в браузере с помощью pdf.js на холст в выбранном вами масштабе, а затем кодируется в WebP с установленным вами качеством.',
                        'Настройка «Масштаб PDF» управляет резкостью: большие значения дают более чёткие изображения и большие файлы. PDF с паролем открыть нельзя. Ничего не загружается.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация PDF в WebP бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'WebP меньше JPG для страниц PDF?',
                    answer: 'Это зависит от страницы и качества. Экспортируйте страницу в WebP и JPG в одинаковом масштабе и сравните размер файлов и читаемость текста.',
                },
                {
                    question: 'Можно ли конвертировать PDF с паролем?',
                    answer: 'Нет. Зашифрованные PDF здесь не открываются. Сначала снимите пароль в приложении для PDF, затем конвертируйте страницы.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'PDF у WebP онлайн – конвертер сторінок для сайту | ShotEasy',
            description: 'Перетворіть PDF на WebP для сайту або попереднього перегляду. Виберіть масштаб і якість та збережіть зображення сторінок у ZIP без передавання на сервер.',
            keywords: 'PDF у WebP, конвертер PDF у WebP, сторінки PDF у WebP',
            h1: 'Конвертер PDF у WebP',
            eyebrow: 'Сторінки PDF у зображення',
            intro: [
                'Зробіть зображення кожної сторінки PDF у форматі WebP.',
                'Виберіть масштаб і якість перед експортом.',
            ],
            sections: [
                {
                    title: 'Що означає «PDF у WebP»?',
                    body: [
                        'Кожна сторінка PDF стає окремим файлом WebP, відмальованим точно так, як виглядає сторінка, — з текстом, фото, таблицями та всім іншим.',
                        'WebP допомагає зменшити розмір сторінок із фото. Для дрібного тексту чи схем порівняйте результат з PNG в тому самому масштабі.'
                    ]
                },
                {
                    title: 'Коли конвертувати сторінки PDF у WebP',
                    body: [
                        'Використовуйте це, щоб публікувати сторінки документів на сайті, ділитися сторінками в чатах, де важливий розмір файлу, або зібрати швидку галерею зображень із PDF.',
                        'Сторінка зберігається на білому тлі. Перевірте дрібний текст у розмірі, в якому його побачать відвідувачі.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'Кожна сторінка PDF рендериться в браузері за допомогою pdf.js на полотно в обраному вами масштабі, а потім кодується у WebP зі встановленою вами якістю.',
                        'Налаштування «Масштаб PDF» керує різкістю: більші значення дають чіткіші зображення і більші файли. PDF із паролем відкрити не можна. Нічого не завантажується.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація PDF у WebP безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'WebP менший за JPG для сторінок PDF?',
                    answer: 'Це залежить від сторінки й налаштувань якості. Збережіть її у WebP і JPG в однаковому масштабі й порівняйте розміри файлів та читабельність тексту.'
                },
                {
                    question: 'Чи можна конвертувати PDF із паролем?',
                    answer: 'Ні. Зашифровані PDF тут не відкриваються. Спочатку зніміть пароль у програмі для PDF, потім конвертуйте сторінки.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'csv-to-xlsx': {
        en: {
            title: 'CSV to XLSX Converter – Open CSV Files in Excel | ShotEasy',
            description: 'Convert CSV to Excel online without installing Excel. Save comma-separated data as an XLSX workbook with rows and columns ready to edit in a spreadsheet app.',
            keywords: 'CSV to XLSX converter, CSV to Excel, convert CSV to XLSX',
            h1: 'CSV to XLSX Converter',
            eyebrow: 'Spreadsheets',
            intro: [
                'Choose a CSV file to create an Excel workbook.',
                'Check dates and leading zeros after opening the XLSX.',
            ],
            sections: [
                {
                    title: 'What are CSV and XLSX?',
                    body: [
                        'CSV is a text file with one row per line and values separated by commas. It is the format most apps use to export data.',
                        'XLSX is the Excel workbook format: it stores the same table with types, so numbers stay numbers and dates stay dates when Excel opens it.',
                    ],
                },
                {
                    title: 'When to convert CSV to XLSX',
                    body: [
                        'Use it when a data export, a report or a contact list arrives as CSV and you want to sort, filter or chart it in Excel or Google Sheets.',
                        'It also fixes the classic CSV problem: Excel opening a file with the wrong separator and putting a whole row into one column.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'The CSV is parsed in the browser with SheetJS: the first row becomes the column headers, and each following row becomes a spreadsheet row.',
                        'The workbook is built locally and downloaded as .xlsx. Cell values transfer; cell colours and fonts do not — this is data conversion, not a copy of a formatted sheet. Nothing is uploaded.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting CSV to XLSX free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'Will my numbers and dates stay correct?',
                    answer: 'Yes, in most cases. SheetJS detects numbers and dates while parsing, so they open in Excel as values you can calculate with — not as text.',
                },
                {
                    question: 'Will formatting like colours survive?',
                    answer: 'No. CSV has no formatting to keep, and this conversion moves the data only. If the file needs colours or fonts, add them in Excel after converting.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'CSV в Excel онлайн – конвертер CSV в XLSX | ShotEasy',
            description: 'Преобразуйте CSV в Excel прямо в браузере. Сохраните данные с разделителями-запятыми в виде строк и столбцов в файле XLSX без установки Excel.',
            keywords: 'CSV в Excel, конвертер CSV в XLSX, преобразовать CSV в таблицу',
            h1: 'Конвертер CSV в Excel (XLSX)',
            eyebrow: 'Электронные таблицы',
            intro: [
                'Выберите файл CSV, чтобы создать таблицу Excel.',
                'Проверьте даты и нули в начале кодов в готовом XLSX.',
            ],
            sections: [
                {
                    title: 'Что такое CSV и XLSX?',
                    body: [
                        'CSV — текстовый файл: одна строка на строку, значения разделены запятыми. Это формат, в котором большинство приложений выгружают данные.',
                        'XLSX — формат книги Excel: он хранит ту же таблицу с типами, поэтому числа остаются числами, а даты — датами, когда Excel открывает файл.',
                    ],
                },
                {
                    title: 'Когда конвертировать CSV в XLSX',
                    body: [
                        'Используйте это, когда выгрузка данных, отчёт или список контактов приходит как CSV, а вы хотите сортировать, фильтровать или строить диаграммы в Excel или Google Таблицах.',
                        'Это также решает классическую проблему CSV: Excel открывает файл с неверным разделителем и кладёт всю строку в один столбец.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'CSV разбирается в браузере с помощью SheetJS: первая строка становится заголовками столбцов, а каждая следующая строка — строкой таблицы.',
                        'Книга строится локально и скачивается как .xlsx. Значения ячеек переносятся; цвета и шрифты — нет: это конвертация данных, а не копия отформатированного листа. Ничего не загружается.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация CSV в XLSX бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Сохранятся ли числа и даты корректно?',
                    answer: 'В большинстве случаев да. SheetJS определяет числа и даты при разборе, поэтому в Excel они открываются как значения, с которыми можно считать, а не как текст.',
                },
                {
                    question: 'Сохранится ли форматирование, например цвета?',
                    answer: 'Нет. В CSV нет форматирования, которое можно сохранить, а конвертация переносит только данные. Если файлу нужны цвета или шрифты, добавьте их в Excel после конвертации.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'CSV в Excel онлайн – конвертер CSV у XLSX | ShotEasy',
            description: 'Перетворіть CSV на таблицю Excel у браузері. Збережіть розділені комами дані в рядках і стовпцях файлу XLSX без встановлення Excel.',
            keywords: 'CSV в Excel, конвертер CSV у XLSX, перетворити CSV на таблицю',
            h1: 'Конвертер CSV в Excel (XLSX)',
            eyebrow: 'Електронні таблиці',
            intro: [
                'Виберіть файл CSV, щоб створити таблицю Excel.',
                'Перевірте дати й початкові нулі в кодах у файлі XLSX.',
            ],
            sections: [
                {
                    title: 'Що таке CSV і XLSX?',
                    body: [
                        'CSV — текстовий файл: один рядок на рядок, значення розділені комами. Це формат, у якому більшість програм вивантажують дані.',
                        'XLSX — формат книги Excel: він зберігає ту саму таблицю з типами, тому числа залишаються числами, а дати — датами, коли Excel відкриває файл.'
                    ]
                },
                {
                    title: 'Коли конвертувати CSV у XLSX',
                    body: [
                        'Використовуйте це, коли вивантаження даних, звіт або список контактів приходить як CSV, а ви хочете сортувати, фільтрувати або будувати діаграми в Excel або Google Таблицях.',
                        'Це також розв’язує класичну проблему CSV: Excel відкриває файл із невірним роздільником і кладе весь рядок в один стовпець.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'CSV розбирається в браузері за допомогою SheetJS: перший рядок стає заголовками стовпців, а кожен наступний рядок — рядком таблиці.',
                        'Книга будується локально і завантажується як .xlsx. Значення клітинок переносяться; кольори та шрифти — ні: це конвертація даних, а не копія відформатованого аркуша. Нічого не завантажується.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація CSV у XLSX безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Чи збережуться числа та дати коректно?',
                    answer: 'У більшості випадків так. SheetJS визначає числа та дати під час розбору, тому в Excel вони відкриваються як значення, з якими можна рахувати, а не як текст.'
                },
                {
                    question: 'Чи збережеться форматування, наприклад кольори?',
                    answer: 'Ні. У CSV немає форматування, яке можна зберегти, а конвертація переносить лише дані. Якщо файлу потрібні кольори або шрифти, додайте їх в Excel після конвертації.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'xlsx-to-csv': {
        en: {
            title: 'Excel to CSV Converter – Export One or All Sheets | ShotEasy',
            description: 'Convert XLSX to CSV in your browser. Export the first worksheet or select all sheets, including hidden ones, and download separate CSV files in a ZIP.',
            keywords: 'Excel to CSV, XLSX to CSV converter, export all Excel sheets to CSV',
            h1: 'Excel to CSV Converter',
            eyebrow: 'Spreadsheets',
            intro: [
                'Export the first worksheet by default.',
                'Choose all sheets to include hidden sheets too.',
            ],
            sections: [
                {
                    title: 'What are XLSX and CSV?',
                    body: [
                        'XLSX is the Excel workbook format: typed cells, formulas, formatting and multiple sheets in one file.',
                        'CSV is the same table as plain text — one row per line, values separated by commas. It has no formatting, but every tool can read it.',
                    ],
                },
                {
                    title: 'When to convert XLSX to CSV',
                    body: [
                        'Use it to import spreadsheet data into another app, a database or a script, or to share a table with someone who does not have Excel.',
                        'CSV is also the right format for version control: a text file diffs cleanly, while a binary spreadsheet does not.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'Each worksheet is saved as a separate CSV file. Text with commas is quoted so the columns stay aligned.',
                        'For more than one sheet, download the ZIP and check its contents before sharing. The all-sheets option includes hidden sheets.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting XLSX to CSV free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'Which sheet is converted?',
                    answer: 'The first sheet is selected by default. Enable all sheets to export one CSV file per sheet, including hidden ones.',
                },
                {
                    question: 'Will formulas survive?',
                    answer: 'The converter does not recalculate formulas. Recalculate the workbook in Excel and save it before exporting so the latest values are available.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'Excel в CSV онлайн – конвертер листов XLSX | ShotEasy',
            description: 'Конвертируйте XLSX в CSV в браузере. Сохраните первый лист Excel или выберите все листы, включая скрытые, и скачайте ZIP с отдельным CSV для каждого листа.',
            keywords: 'Excel в CSV, XLSX в CSV, экспорт всех листов Excel в CSV',
            h1: 'Конвертер Excel в CSV',
            eyebrow: 'Электронные таблицы',
            intro: [
                'По умолчанию сохраняется первый лист XLSX.',
                'При экспорте всех листов в архив попадут и скрытые.',
            ],
            sections: [
                {
                    title: 'Что такое XLSX и CSV?',
                    body: [
                        'XLSX — формат книги Excel: типизированные ячейки, формулы, форматирование и несколько листов в одном файле.',
                        'CSV — та же таблица в виде простого текста: одна строка на строку, значения разделены запятыми. В нём нет форматирования, но его читает любой инструмент.',
                    ],
                },
                {
                    title: 'Когда конвертировать XLSX в CSV',
                    body: [
                        'Используйте это, чтобы импортировать данные таблицы в другое приложение, базу данных или скрипт, или поделиться таблицей с тем, у кого нет Excel.',
                        'CSV также подходит для контроля версий: текстовый файл чисто показывает различия, а бинарная таблица — нет.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'Каждый лист сохраняется в отдельном CSV. Текст с запятыми заключается в кавычки, чтобы столбцы не смещались.',
                        'Если листов несколько, скачайте ZIP и проверьте его содержимое перед отправкой. При экспорте всех листов учитываются и скрытые.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация XLSX в CSV бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Какой лист конвертируется?',
                    answer: 'По умолчанию сохраняется первый лист. Включите экспорт всех листов, чтобы получить отдельный файл CSV для каждого листа, включая скрытые.',
                },
                {
                    question: 'Сохранятся ли формулы?',
                    answer: 'Конвертер не пересчитывает формулы. Перед экспортом пересчитайте книгу в Excel и сохраните её, чтобы в файле были актуальные значения.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'Excel у CSV онлайн – конвертер аркушів XLSX | ShotEasy',
            description: 'Перетворіть XLSX на CSV у браузері. Збережіть перший аркуш Excel або виберіть усі, включно з прихованими, і завантажте ZIP з окремим CSV для кожного аркуша.',
            keywords: 'Excel у CSV, XLSX у CSV, експортувати всі аркуші Excel у CSV',
            h1: 'Конвертер Excel у CSV',
            eyebrow: 'Електронні таблиці',
            intro: [
                'Типово експортується перший аркуш XLSX.',
                'Якщо вибрати всі аркуші, архів міститиме й приховані.',
            ],
            sections: [
                {
                    title: 'Що таке XLSX і CSV?',
                    body: [
                        'XLSX — формат книги Excel: типізовані клітинки, формули, форматування і кілька аркушів в одному файлі.',
                        'CSV — та сама таблиця у вигляді простого тексту: один рядок на рядок, значення розділені комами. У ньому немає форматування, але його читає будь-який інструмент.'
                    ]
                },
                {
                    title: 'Коли конвертувати XLSX у CSV',
                    body: [
                        'Використовуйте це, щоб імпортувати дані таблиці в іншу програму, базу даних або скрипт, або поділитися таблицею з тим, у кого немає Excel.',
                        'CSV також підходить для контролю версій: текстовий файл чисто показує відмінності, а бінарна таблиця — ні.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'Кожен аркуш зберігається в окремому CSV. Текст із комами береться в лапки, щоб стовпці не зміщувалися.',
                        'Якщо аркушів кілька, завантажте ZIP і перевірте його вміст перед надсиланням. Експорт усіх аркушів охоплює й приховані.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація XLSX у CSV безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Який аркуш конвертується?',
                    answer: 'Типово зберігається перший аркуш. Виберіть усі аркуші, щоб отримати окремий файл CSV для кожного, зокрема прихованого.'
                },
                {
                    question: 'Чи збережуться формули?',
                    answer: 'Конвертер не переобчислює формули. Перед експортом переобчисліть книгу в Excel та збережіть її, щоб у файлі були актуальні значення.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'json-to-csv': {
        en: {
            title: 'JSON to CSV Converter – Turn Objects into Rows | ShotEasy',
            description: 'Convert a JSON file to CSV for Excel or Google Sheets. Each flat object becomes a row and its keys become column names. The file stays on your device.',
            keywords: 'JSON to CSV, JSON to CSV converter, JSON array to CSV',
            h1: 'JSON to CSV Converter',
            eyebrow: 'Tables and JSON',
            intro: [
                'Choose a JSON object or an array of flat objects.',
                'Move nested values into separate fields before converting.',
            ],
            sections: [
                {
                    title: 'What are JSON and CSV?',
                    body: [
                        'JSON is the standard data format of the web: a list of objects, each with named fields, often nested inside one another.',
                        'CSV is the same data flattened into a table: one row per object, one column per field. It opens in any spreadsheet app.',
                    ],
                },
                {
                    title: 'When to convert JSON to CSV',
                    body: [
                        'Use it to inspect an API response in a spreadsheet, to share structured data with non-developers, or to feed data into a tool that only accepts CSV.',
                        'It is the fastest way to turn a JSON export from an app or a database into a table you can sort and filter.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'The JSON is parsed in the browser with SheetJS: object keys become column headers, and each object becomes one CSV row.',
                        'Use strings, numbers and booleans for cell values. Nested objects and arrays can produce blank cells.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting JSON to CSV free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'What JSON shape does it expect?',
                    answer: 'A list (array) of objects with the same fields — for example, rows exported from an API or a database. A single object is converted as one row.',
                },
                {
                    question: 'What happens to nested data?',
                    answer: 'Move each nested value into a top-level field before converting. For example, put the city from an address object in a field named address_city.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'JSON в CSV онлайн – конвертер данных в таблицу | ShotEasy',
            description: 'Преобразуйте JSON в CSV для Excel или Google Таблиц. Каждый объект станет строкой, а ключи зададут названия столбцов. Данные останутся на устройстве.',
            keywords: 'JSON в CSV, конвертер JSON в CSV, массив JSON в таблицу',
            h1: 'Конвертер JSON в CSV',
            eyebrow: 'Таблицы и JSON',
            intro: [
                'Выберите файл с объектом JSON или массивом объектов.',
                'Вложенные значения заранее вынесите в отдельные поля.',
            ],
            sections: [
                {
                    title: 'Что такое JSON и CSV?',
                    body: [
                        'JSON — стандартный формат данных веба: список объектов, каждый с именованными полями, часто вложенными друг в друга.',
                        'CSV — те же данные, развёрнутые в таблицу: одна строка на объект, один столбец на поле. Он открывается в любом табличном приложении.',
                    ],
                },
                {
                    title: 'Когда конвертировать JSON в CSV',
                    body: [
                        'Используйте это, чтобы посмотреть ответ API в таблице, поделиться структурированными данными с не-разработчиками или передать данные в инструмент, который принимает только CSV.',
                        'Это самый быстрый способ превратить выгрузку JSON из приложения или базы данных в таблицу, которую можно сортировать и фильтровать.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'JSON разбирается в браузере с помощью SheetJS: ключи объектов становятся заголовками столбцов, а каждый объект — одной строкой CSV.',
                        'Используйте строки, числа и логические значения. На месте вложенных объектов и массивов могут появиться пустые ячейки.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация JSON в CSV бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Какой вид JSON ожидается?',
                    answer: 'Список (массив) объектов с одинаковыми полями — например, строки, выгруженные из API или базы данных. Один объект конвертируется как одна строка.',
                },
                {
                    question: 'Что происходит с вложенными данными?',
                    answer: 'Перенесите вложенные значения в поля верхнего уровня. Например, запишите город из объекта с адресом в поле address_city.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'JSON у CSV онлайн – конвертер даних у таблицю | ShotEasy',
            description: 'Перетворіть JSON на CSV для Excel або Google Таблиць. Кожен об’єкт стане рядком, а ключі зададуть назви стовпців. Дані залишаться на пристрої.',
            keywords: 'JSON у CSV, конвертер JSON у CSV, масив JSON у таблицю',
            h1: 'Конвертер JSON у CSV',
            eyebrow: 'Таблиці та JSON',
            intro: [
                'Виберіть файл з об’єктом JSON або масивом об’єктів.',
                'Вкладені значення заздалегідь винесіть в окремі поля.',
            ],
            sections: [
                {
                    title: 'Що таке JSON і CSV?',
                    body: [
                        'JSON — стандартний формат даних вебу: список об’єктів, кожен з іменованими полями, часто вкладеними одне в одне.',
                        'CSV — ті самі дані, розгорнуті в таблицю: один рядок на об’єкт, один стовпець на поле. Він відкривається в будь-якій табличній програмі.'
                    ]
                },
                {
                    title: 'Коли конвертувати JSON у CSV',
                    body: [
                        'Використовуйте це, щоб подивитися відповідь API в таблиці, поділитися структурованими даними з нерозробниками або передати дані в інструмент, який приймає лише CSV.',
                        'Це найшвидший спосіб перетворити вивантаження JSON із програми або бази даних на таблицю, яку можна сортувати та фільтрувати.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'JSON розбирається в браузері за допомогою SheetJS: ключі об’єктів стають заголовками стовпців, а кожен об’єкт — одним рядком CSV.',
                        'Використовуйте рядки, числа та логічні значення. На місці вкладених об’єктів і масивів можуть з’явитися порожні клітинки.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація JSON у CSV безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Який вигляд JSON очікується?',
                    answer: 'Список (масив) об’єктів з однаковими полями — наприклад, рядки, вивантажені з API або бази даних. Один об’єкт конвертується як один рядок.'
                },
                {
                    question: 'Що відбувається з вкладеними даними?',
                    answer: 'Перенесіть вкладені значення в поля верхнього рівня. Наприклад, запишіть місто з об’єкта з адресою в поле address_city.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'csv-to-json': {
        en: {
            title: 'CSV to JSON Converter – Rows to Objects | ShotEasy',
            description: 'Convert CSV rows to a JSON array in your browser. The first row supplies the field names. Save the resulting JSON file for an API, script or data import.',
            keywords: 'CSV to JSON, CSV to JSON converter, CSV to JSON array',
            h1: 'CSV to JSON Converter',
            eyebrow: 'Tables and JSON',
            intro: [
                'Use the first CSV row for field names.',
                'Each following data row becomes a JSON object.',
            ],
            sections: [
                {
                    title: 'What are CSV and JSON?',
                    body: [
                        'CSV is a text file with one row per line and values separated by commas — the format most apps use to export tables.',
                        'JSON is the standard data format of the web: a list of objects, each with named fields. APIs, databases and scripts all speak JSON.',
                    ],
                },
                {
                    title: 'When to convert CSV to JSON',
                    body: [
                        'Use it to feed spreadsheet data into a script, an API or a database, or to turn a contact list or a price table into data your code can read.',
                        'It is the standard step when a table leaves Excel and enters an application.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'The CSV is parsed in the browser with SheetJS: the first row becomes the field names, and each following row becomes one JSON object.',
                        'Numbers and dates are detected where possible, and the result is downloaded as a .json file. Nothing is uploaded.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting CSV to JSON free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'How are the JSON field names chosen?',
                    answer: 'From the first row of the CSV. Make sure the first row holds column headers — otherwise the first data row becomes the headers.',
                },
                {
                    question: 'Will numbers stay numbers?',
                    answer: 'Yes, in most cases. SheetJS detects numbers and dates while parsing, so they appear as values in the JSON, not as text.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'CSV в JSON онлайн – конвертер строк в объекты | ShotEasy',
            description: 'Преобразуйте строки CSV в массив объектов JSON в браузере. Первая строка задаёт имена полей. Скачайте JSON для API, скрипта или импорта данных.',
            keywords: 'CSV в JSON, конвертер CSV в JSON, CSV в массив JSON',
            h1: 'Конвертер CSV в JSON',
            eyebrow: 'Таблицы и JSON',
            intro: [
                'Укажите имена полей в первой строке CSV.',
                'Каждая следующая строка данных станет объектом JSON.',
            ],
            sections: [
                {
                    title: 'Что такое CSV и JSON?',
                    body: [
                        'CSV — текстовый файл: одна строка на строку, значения разделены запятыми, — формат, в котором большинство приложений выгружают таблицы.',
                        'JSON — стандартный формат данных веба: список объектов, каждый с именованными полями. API, базы данных и скрипты говорят на JSON.',
                    ],
                },
                {
                    title: 'Когда конвертировать CSV в JSON',
                    body: [
                        'Используйте это, чтобы передать данные таблицы в скрипт, API или базу данных, или превратить список контактов или прайс в данные, которые может читать ваш код.',
                        'Это стандартный шаг, когда таблица покидает Excel и попадает в приложение.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'CSV разбирается в браузере с помощью SheetJS: первая строка становится именами полей, а каждая следующая строка — одним объектом JSON.',
                        'Числа и даты определяются, где возможно, а результат скачивается как файл .json. Ничего не загружается.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация CSV в JSON бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Как выбираются имена полей JSON?',
                    answer: 'Из первой строки CSV. Убедитесь, что первая строка содержит заголовки столбцов, — иначе заголовками станет первая строка данных.',
                },
                {
                    question: 'Останутся ли числа числами?',
                    answer: 'В большинстве случаев да. SheetJS определяет числа и даты при разборе, поэтому в JSON они появляются как значения, а не как текст.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'CSV у JSON онлайн – конвертер рядків в об’єкти | ShotEasy',
            description: 'Перетворіть рядки CSV на масив об’єктів JSON у браузері. Перший рядок задає назви полів. Збережіть JSON для API, скрипту чи імпорту даних.',
            keywords: 'CSV у JSON, конвертер CSV у JSON, CSV у масив JSON',
            h1: 'Конвертер CSV у JSON',
            eyebrow: 'Таблиці та JSON',
            intro: [
                'Вкажіть назви полів у першому рядку CSV.',
                'Кожен наступний рядок даних стане об’єктом JSON.',
            ],
            sections: [
                {
                    title: 'Що таке CSV і JSON?',
                    body: [
                        'CSV — текстовий файл: один рядок на рядок, значення розділені комами, — формат, у якому більшість програм вивантажують таблиці.',
                        'JSON — стандартний формат даних вебу: список об’єктів, кожен з іменованими полями. API, бази даних і скрипти говорять JSON.'
                    ]
                },
                {
                    title: 'Коли конвертувати CSV у JSON',
                    body: [
                        'Використовуйте це, щоб передати дані таблиці в скрипт, API або базу даних, або перетворити список контактів чи прайс на дані, які може читати ваш код.',
                        'Це стандартний крок, коли таблиця покидає Excel і потрапляє в програму.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'CSV розбирається в браузері за допомогою SheetJS: перший рядок стає іменами полів, а кожен наступний рядок — одним об’єктом JSON.',
                        'Числа та дати визначаються, де можливо, а результат завантажується як файл .json. Нічого не завантажується.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація CSV у JSON безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Як вибираються імена полів JSON?',
                    answer: 'Із першого рядка CSV. Переконайтеся, що перший рядок містить заголовки стовпців, — інакше заголовками стане перший рядок даних.'
                },
                {
                    question: 'Чи залишаться числа числами?',
                    answer: 'У більшості випадків так. SheetJS визначає числа та дати під час розбору, тому в JSON вони з’являються як значення, а не як текст.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'json-to-xlsx': {
        en: {
            title: 'JSON to Excel Converter – Create an XLSX Workbook | ShotEasy',
            description: 'Convert JSON to Excel online. Turn a flat JSON object or an array of records into rows and columns in an editable XLSX workbook, directly in your browser.',
            keywords: 'JSON to Excel, JSON to XLSX, JSON array to spreadsheet',
            h1: 'JSON to Excel Converter',
            eyebrow: 'Tables and JSON',
            intro: [
                'Choose JSON records to create an XLSX workbook.',
                'Use flat objects so every value has its own column.',
            ],
            sections: [
                {
                    title: 'What are JSON and XLSX?',
                    body: [
                        'JSON is the standard data format of the web: a list of objects, each with named fields, often nested inside one another.',
                        'XLSX is the Excel workbook format: the same data as a typed table that opens in Excel or Google Sheets with numbers and dates intact.',
                    ],
                },
                {
                    title: 'When to convert JSON to XLSX',
                    body: [
                        'Use it to inspect an API response in a spreadsheet, to share structured data with non-developers, or to analyse exported data with Excel tools.',
                        'It is the fastest way to turn a JSON export into a table you can work with by hand.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'The JSON is parsed in the browser with SheetJS: object keys become column headers, each object becomes one spreadsheet row, and the workbook is built locally.',
                        'Use strings, numbers and booleans for cell values. Nested objects and arrays can produce blank cells.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting JSON to XLSX free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'What JSON shape does it expect?',
                    answer: 'A list (array) of objects with the same fields — for example, rows exported from an API or a database. A single object is converted as one row.',
                },
                {
                    question: 'What happens to nested data?',
                    answer: 'Move each nested value into a top-level field before converting. For example, put the city from an address object in a field named address_city.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'JSON в Excel онлайн – конвертер JSON в XLSX | ShotEasy',
            description: 'Создайте файл Excel из JSON прямо в браузере. Преобразуйте объект или массив записей без вложенных значений в строки и столбцы таблицы XLSX.',
            keywords: 'JSON в Excel, JSON в XLSX, массив JSON в таблицу Excel',
            h1: 'Конвертер JSON в Excel',
            eyebrow: 'Таблицы и JSON',
            intro: [
                'Выберите файл JSON для создания книги XLSX.',
                'Вынесите вложенные значения в отдельные поля.',
            ],
            sections: [
                {
                    title: 'Что такое JSON и XLSX?',
                    body: [
                        'JSON — стандартный формат данных веба: список объектов, каждый с именованными полями, часто вложенными друг в друга.',
                        'XLSX — формат книги Excel: те же данные в виде типизированной таблицы, которая открывается в Excel или Google Таблицах с сохранёнными числами и датами.',
                    ],
                },
                {
                    title: 'Когда конвертировать JSON в XLSX',
                    body: [
                        'Используйте это, чтобы посмотреть ответ API в таблице, поделиться структурированными данными с не-разработчиками или проанализировать выгруженные данные инструментами Excel.',
                        'Это самый быстрый способ превратить выгрузку JSON в таблицу, с которой можно работать вручную.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'JSON разбирается в браузере с помощью SheetJS: ключи объектов становятся заголовками столбцов, каждый объект — одной строкой таблицы, а книга строится локально.',
                        'Используйте строки, числа и логические значения. На месте вложенных объектов и массивов могут появиться пустые ячейки.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация JSON в XLSX бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Какой вид JSON ожидается?',
                    answer: 'Список (массив) объектов с одинаковыми полями — например, строки, выгруженные из API или базы данных. Один объект конвертируется как одна строка.',
                },
                {
                    question: 'Что происходит с вложенными данными?',
                    answer: 'Перенесите вложенные значения в поля верхнего уровня. Например, запишите город из объекта с адресом в поле address_city.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'JSON в Excel онлайн – конвертер JSON у XLSX | ShotEasy',
            description: 'Створіть файл Excel із JSON прямо у браузері. Перетворіть об’єкт чи масив записів без вкладених значень на рядки й стовпці таблиці XLSX.',
            keywords: 'JSON в Excel, JSON у XLSX, масив JSON у таблицю Excel',
            h1: 'Конвертер JSON в Excel',
            eyebrow: 'Таблиці та JSON',
            intro: [
                'Виберіть файл JSON для створення книги XLSX.',
                'Винесіть вкладені значення в окремі поля.',
            ],
            sections: [
                {
                    title: 'Що таке JSON і XLSX?',
                    body: [
                        'JSON — стандартний формат даних вебу: список об’єктів, кожен з іменованими полями, часто вкладеними одне в одне.',
                        'XLSX — формат книги Excel: ті самі дані у вигляді типізованої таблиці, яка відкривається в Excel або Google Таблицях зі збереженими числами та датами.'
                    ]
                },
                {
                    title: 'Коли конвертувати JSON у XLSX',
                    body: [
                        'Використовуйте це, щоб подивитися відповідь API в таблиці, поділитися структурованими даними з нерозробниками або проаналізувати вивантажені дані інструментами Excel.',
                        'Це найшвидший спосіб перетворити вивантаження JSON на таблицю, з якою можна працювати вручну.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'JSON розбирається в браузері за допомогою SheetJS: ключі об’єктів стають заголовками стовпців, кожен об’єкт — одним рядком таблиці, а книга будується локально.',
                        'Використовуйте рядки, числа та логічні значення. На місці вкладених об’єктів і масивів можуть з’явитися порожні клітинки.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація JSON у XLSX безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Який вигляд JSON очікується?',
                    answer: 'Список (масив) об’єктів з однаковими полями — наприклад, рядки, вивантажені з API або бази даних. Один об’єкт конвертується як один рядок.'
                },
                {
                    question: 'Що відбувається з вкладеними даними?',
                    answer: 'Перенесіть вкладені значення в поля верхнього рівня. Наприклад, запишіть місто з об’єкта з адресою в поле address_city.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'xlsx-to-json': {
        en: {
            title: 'Excel to JSON Converter – Export XLSX Worksheets | ShotEasy',
            description: 'Convert Excel to JSON using column headers as keys. Save the first XLSX worksheet or export all sheets, including hidden ones, as separate JSON files.',
            keywords: 'Excel to JSON, XLSX to JSON converter, Excel rows to JSON array',
            h1: 'Excel to JSON Converter',
            eyebrow: 'Tables and JSON',
            intro: [
                'Turn the first worksheet into JSON using its headers as keys.',
                'Exporting all sheets includes hidden sheets.',
            ],
            sections: [
                {
                    title: 'What are XLSX and JSON?',
                    body: [
                        'XLSX is the Excel workbook format: typed cells, formulas, formatting and multiple sheets in one file.',
                        'JSON is the standard data format of the web: a list of objects, each with named fields. APIs, databases and scripts all speak JSON.',
                    ],
                },
                {
                    title: 'When to convert XLSX to JSON',
                    body: [
                        'Use it to feed spreadsheet data into a script, an API or a database, or to turn a price table or a contact list into data your code can read.',
                        'It is the standard step when a table leaves Excel and enters an application.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'The first row on each worksheet supplies the field names. Each subsequent data row becomes one object in the JSON array.',
                        'For more than one sheet, download the ZIP and check its contents before sharing. The all-sheets option includes hidden sheets.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting XLSX to JSON free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'Which sheet is converted?',
                    answer: 'The first sheet is selected by default. Enable all sheets to export one JSON file per sheet, including hidden ones.',
                },
                {
                    question: 'Will formulas survive?',
                    answer: 'The converter does not recalculate formulas. Recalculate the workbook in Excel and save it before exporting so the latest values are available.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'Excel в JSON онлайн – конвертер таблиц XLSX | ShotEasy',
            description: 'Преобразуйте строки Excel в объекты JSON с ключами из заголовков столбцов. Экспортируйте первый лист XLSX или все листы, включая скрытые, в отдельные файлы.',
            keywords: 'Excel в JSON, XLSX в JSON, таблица Excel в массив JSON',
            h1: 'Конвертер Excel в JSON',
            eyebrow: 'Таблицы и JSON',
            intro: [
                'Заголовки столбцов первого листа станут ключами JSON.',
                'При экспорте всех листов учитываются и скрытые.',
            ],
            sections: [
                {
                    title: 'Что такое XLSX и JSON?',
                    body: [
                        'XLSX — формат книги Excel: типизированные ячейки, формулы, форматирование и несколько листов в одном файле.',
                        'JSON — стандартный формат данных веба: список объектов, каждый с именованными полями. API, базы данных и скрипты говорят на JSON.',
                    ],
                },
                {
                    title: 'Когда конвертировать XLSX в JSON',
                    body: [
                        'Используйте это, чтобы передать данные таблицы в скрипт, API или базу данных, или превратить прайс или список контактов в данные, которые может читать ваш код.',
                        'Это стандартный шаг, когда таблица покидает Excel и попадает в приложение.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'Первая строка каждого листа задаёт имена полей. Каждая следующая строка данных становится объектом в массиве JSON.',
                        'Если листов несколько, скачайте ZIP и проверьте его содержимое перед отправкой. При экспорте всех листов учитываются и скрытые.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация XLSX в JSON бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Какой лист конвертируется?',
                    answer: 'По умолчанию сохраняется первый лист. Включите экспорт всех листов, чтобы получить отдельный файл JSON для каждого листа, включая скрытые.',
                },
                {
                    question: 'Сохранятся ли формулы?',
                    answer: 'Конвертер не пересчитывает формулы. Перед экспортом пересчитайте книгу в Excel и сохраните её, чтобы в файле были актуальные значения.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'Excel у JSON онлайн – конвертер таблиць XLSX | ShotEasy',
            description: 'Перетворіть рядки Excel на об’єкти JSON з ключами із заголовків стовпців. Збережіть перший аркуш XLSX або всі, включно з прихованими, в окремі файли.',
            keywords: 'Excel у JSON, XLSX у JSON, таблиця Excel у масив JSON',
            h1: 'Конвертер Excel у JSON',
            eyebrow: 'Таблиці та JSON',
            intro: [
                'Заголовки стовпців першого аркуша стануть ключами JSON.',
                'Експорт усіх аркушів охоплює й приховані.',
            ],
            sections: [
                {
                    title: 'Що таке XLSX і JSON?',
                    body: [
                        'XLSX — формат книги Excel: типізовані клітинки, формули, форматування і кілька аркушів в одному файлі.',
                        'JSON — стандартний формат даних вебу: список об’єктів, кожен з іменованими полями. API, бази даних і скрипти говорять JSON.'
                    ]
                },
                {
                    title: 'Коли конвертувати XLSX у JSON',
                    body: [
                        'Використовуйте це, щоб передати дані таблиці в скрипт, API або базу даних, або перетворити прайс чи список контактів на дані, які може читати ваш код.',
                        'Це стандартний крок, коли таблиця покидає Excel і потрапляє в програму.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'Перший рядок кожного аркуша задає назви полів. Кожен наступний рядок даних стає об’єктом у масиві JSON.',
                        'Якщо аркушів кілька, завантажте ZIP і перевірте його вміст перед надсиланням. Експорт усіх аркушів охоплює й приховані.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація XLSX у JSON безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Який аркуш конвертується?',
                    answer: 'Типово зберігається перший аркуш. Виберіть усі аркуші, щоб отримати окремий файл JSON для кожного, зокрема прихованого.'
                },
                {
                    question: 'Чи збережуться формули?',
                    answer: 'Конвертер не переобчислює формули. Перед експортом переобчисліть книгу в Excel та збережіть її, щоб у файлі були актуальні значення.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'tsv-to-csv': {
        en: {
            title: 'TSV to CSV Converter – Change Tabs to Commas | ShotEasy',
            description: 'Convert a tab-separated TSV file to comma-separated CSV online. Values with commas are quoted to keep them in one column. All processing runs in your browser.',
            keywords: 'TSV to CSV, TSV to CSV converter, tab separated to comma separated',
            h1: 'TSV to CSV Converter',
            eyebrow: 'Spreadsheets',
            intro: [
                'Choose a tab-separated file to save as CSV.',
                'Fields containing commas stay in one column.',
            ],
            sections: [
                {
                    title: 'What are TSV and CSV?',
                    body: [
                        'TSV (tab-separated values) is a text table with one row per line and values separated by tab characters. It is common in exports from spreadsheets, databases and log tools.',
                        'CSV is the same table with commas instead of tabs — the separator almost every spreadsheet app and script expects.',
                    ],
                },
                {
                    title: 'When to convert TSV to CSV',
                    body: [
                        'Use it when an export arrives as TSV and the tool you need — Excel, Google Sheets, a database import or a script — wants CSV.',
                        'CSV is also safer to share: tabs are invisible and easy to lose in a copy-paste, while commas are explicit.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'The TSV is parsed in the browser with SheetJS and written out as CSV: one row per line, values separated by commas, with quoting where a value contains a comma.',
                        'Only the table data transfers — there is no formatting in either format. Nothing is uploaded.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting TSV to CSV free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'Will my data change?',
                    answer: 'No. The table is identical — only the separator changes from tabs to commas, and values containing commas are quoted so they stay in one column.',
                },
                {
                    question: 'What if my TSV has no header row?',
                    answer: 'The first row is treated as headers either way. If your file has no headers, add one first, or the first data row will be used as the header.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'TSV в CSV онлайн – заменить табуляцию запятыми | ShotEasy',
            description: 'Преобразуйте TSV в CSV в браузере. Табуляцию заменят запятые, а значения с запятыми будут заключены в кавычки, чтобы остаться в одном столбце.',
            keywords: 'TSV в CSV, конвертер TSV в CSV, заменить табуляцию запятыми',
            h1: 'Конвертер TSV в CSV',
            eyebrow: 'Электронные таблицы',
            intro: [
                'Выберите файл с разделителями табуляции.',
                'Значения с запятыми останутся в одном столбце.',
            ],
            sections: [
                {
                    title: 'Что такое TSV и CSV?',
                    body: [
                        'TSV (значения, разделённые табуляцией) — текстовая таблица: одна строка на строку, значения разделены символами табуляции. Он распространён в выгрузках из таблиц, баз данных и лог-инструментов.',
                        'CSV — та же таблица с запятыми вместо табуляции: разделитель, который ожидает почти любое табличное приложение и скрипт.',
                    ],
                },
                {
                    title: 'Когда конвертировать TSV в CSV',
                    body: [
                        'Используйте это, когда выгрузка приходит как TSV, а нужный вам инструмент — Excel, Google Таблицы, импорт в базу данных или скрипт — хочет CSV.',
                        'CSV также безопаснее для обмена: табуляция невидима и легко теряется при копировании, а запятые — явные.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'TSV разбирается в браузере с помощью SheetJS и записывается как CSV: одна строка на строку, значения разделены запятыми, а значения с запятыми берутся в кавычки.',
                        'Переносятся только данные таблицы — форматирования нет ни в одном из форматов. Ничего не загружается.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация TSV в CSV бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Изменятся ли мои данные?',
                    answer: 'Нет. Таблица идентична — меняется только разделитель с табуляции на запятые, а значения с запятыми берутся в кавычки, чтобы остаться в одном столбце.',
                },
                {
                    question: 'Что если в моём TSV нет строки заголовков?',
                    answer: 'Первая строка в любом случае считается заголовками. Если в вашем файле нет заголовков, сначала добавьте их, иначе заголовками станет первая строка данных.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'TSV у CSV онлайн – замінити табуляцію комами | ShotEasy',
            description: 'Перетворіть TSV на CSV у браузері. Замість табуляції будуть коми, а значення з комами потраплять у лапки, щоб залишитися в одному стовпці.',
            keywords: 'TSV у CSV, конвертер TSV у CSV, замінити табуляцію комами',
            h1: 'Конвертер TSV у CSV',
            eyebrow: 'Електронні таблиці',
            intro: [
                'Виберіть файл із роздільниками табуляції.',
                'Значення з комами залишаться в одному стовпці.',
            ],
            sections: [
                {
                    title: 'Що таке TSV і CSV?',
                    body: [
                        'TSV (значення, розділені табуляцією) — текстова таблиця: один рядок на рядок, значення розділені символами табуляції. Він поширений у вивантаженнях із таблиць, баз даних і лог-інструментів.',
                        'CSV — та сама таблиця з комами замість табуляції: роздільник, який очікує майже будь-яка таблична програма та скрипт.'
                    ]
                },
                {
                    title: 'Коли конвертувати TSV у CSV',
                    body: [
                        'Використовуйте це, коли вивантаження приходить як TSV, а потрібний вам інструмент — Excel, Google Таблиці, імпорт у базу даних або скрипт — хоче CSV.',
                        'CSV також безпечніший для обміну: табуляція невидима і легко губиться під час копіювання, а коми — явні.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'TSV розбирається в браузері за допомогою SheetJS і записується як CSV: один рядок на рядок, значення розділені комами, а значення з комами беруться в лапки.',
                        'Переносяться лише дані таблиці — форматування немає в жодному з форматів. Нічого не завантажується.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація TSV у CSV безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Чи зміняться мої дані?',
                    answer: 'Ні. Таблиця ідентична — змінюється лише роздільник з табуляції на коми, а значення з комами беруться в лапки, щоб залишитися в одному стовпці.'
                },
                {
                    question: 'Що, якщо в моєму TSV немає рядка заголовків?',
                    answer: 'Перший рядок у будь-якому разі вважається заголовками. Якщо у вашому файлі немає заголовків, спочатку додайте їх, інакше заголовками стане перший рядок даних.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'tsv-to-xlsx': {
        en: {
            title: 'TSV to Excel Converter – Save as XLSX | ShotEasy',
            description: 'Convert TSV to Excel online for free. Turn tab-separated data into XLSX columns without adjusting import settings or installing Excel.',
            keywords: 'TSV to Excel, convert TSV to Excel, TSV to XLSX converter',
            h1: 'TSV to Excel Converter',
            eyebrow: 'Spreadsheets',
            intro: [
                'Choose a TSV file to create an Excel workbook.',
                'Tabs separate the values into columns automatically.',
            ],
            sections: [
                {
                    title: 'What are TSV and XLSX?',
                    body: [
                        'TSV (tab-separated values) is a text table with one row per line and values separated by tab characters. It is common in exports from spreadsheets, databases and log tools.',
                        'XLSX is the Excel workbook format: it stores the same table with types, so numbers stay numbers and dates stay dates when Excel opens it.',
                    ],
                },
                {
                    title: 'When to convert TSV to XLSX',
                    body: [
                        'Use it when a data export, a report or a log arrives as TSV and you want to sort, filter or chart it in Excel or Google Sheets.',
                        'It also fixes the classic TSV problem: Excel opening a file with the wrong separator and putting a whole row into one column.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'The TSV is parsed in the browser with SheetJS: the first row becomes the column headers, and each following row becomes a spreadsheet row.',
                        'The workbook is built locally and downloaded as .xlsx. Cell values transfer; cell colours and fonts do not — this is data conversion, not a copy of a formatted sheet. Nothing is uploaded.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting TSV to XLSX free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'Will my numbers and dates stay correct?',
                    answer: 'Yes, in most cases. SheetJS detects numbers and dates while parsing, so they open in Excel as values you can calculate with — not as text.',
                },
                {
                    question: 'Will formatting like colours survive?',
                    answer: 'No. TSV has no formatting to keep, and this conversion moves the data only. If the file needs colours or fonts, add them in Excel after converting.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'TSV в Excel онлайн – конвертер TSV в XLSX | ShotEasy',
            description: 'Преобразуйте TSV в Excel бесплатно. Сохраните текст с табуляцией как таблицу XLSX с отдельными столбцами без настройки импорта и установки Excel.',
            keywords: 'TSV в Excel, TSV в XLSX, конвертер TSV в Excel',
            h1: 'Конвертер TSV в Excel',
            eyebrow: 'Электронные таблицы',
            intro: [
                'Выберите файл TSV для создания таблицы XLSX.',
                'Табуляция разделит значения по столбцам.',
            ],
            sections: [
                {
                    title: 'Что такое TSV и XLSX?',
                    body: [
                        'TSV (значения, разделённые табуляцией) — текстовая таблица: одна строка на строку, значения разделены символами табуляции. Он распространён в выгрузках из таблиц, баз данных и лог-инструментов.',
                        'XLSX — формат книги Excel: он хранит ту же таблицу с типами, поэтому числа остаются числами, а даты — датами, когда Excel открывает файл.',
                    ],
                },
                {
                    title: 'Когда конвертировать TSV в XLSX',
                    body: [
                        'Используйте это, когда выгрузка данных, отчёт или лог приходит как TSV, а вы хотите сортировать, фильтровать или строить диаграммы в Excel или Google Таблицах.',
                        'Это также решает классическую проблему TSV: Excel открывает файл с неверным разделителем и кладёт всю строку в один столбец.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'TSV разбирается в браузере с помощью SheetJS: первая строка становится заголовками столбцов, а каждая следующая строка — строкой таблицы.',
                        'Книга строится локально и скачивается как .xlsx. Значения ячеек переносятся; цвета и шрифты — нет: это конвертация данных, а не копия отформатированного листа. Ничего не загружается.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация TSV в XLSX бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Сохранятся ли числа и даты корректно?',
                    answer: 'В большинстве случаев да. SheetJS определяет числа и даты при разборе, поэтому в Excel они открываются как значения, с которыми можно считать, а не как текст.',
                },
                {
                    question: 'Сохранится ли форматирование, например цвета?',
                    answer: 'Нет. В TSV нет форматирования, которое можно сохранить, а конвертация переносит только данные. Если файлу нужны цвета или шрифты, добавьте их в Excel после конвертации.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'TSV в Excel онлайн – конвертер TSV у XLSX | ShotEasy',
            description: 'Перетворіть TSV на таблицю Excel безкоштовно. Збережіть текст із роздільниками табуляції у стовпцях XLSX без налаштування імпорту та встановлення Excel.',
            keywords: 'TSV в Excel, TSV у XLSX, конвертер TSV в Excel',
            h1: 'Конвертер TSV в Excel',
            eyebrow: 'Електронні таблиці',
            intro: [
                'Виберіть файл TSV для створення таблиці XLSX.',
                'Табуляція розділить значення на стовпці.',
            ],
            sections: [
                {
                    title: 'Що таке TSV і XLSX?',
                    body: [
                        'TSV (значення, розділені табуляцією) — текстова таблиця: один рядок на рядок, значення розділені символами табуляції. Він поширений у вивантаженнях із таблиць, баз даних і лог-інструментів.',
                        'XLSX — формат книги Excel: він зберігає ту саму таблицю з типами, тому числа залишаються числами, а дати — датами, коли Excel відкриває файл.'
                    ]
                },
                {
                    title: 'Коли конвертувати TSV у XLSX',
                    body: [
                        'Використовуйте це, коли вивантаження даних, звіт або лог приходить як TSV, а ви хочете сортувати, фільтрувати або будувати діаграми в Excel або Google Таблицях.',
                        'Це також розв’язує класичну проблему TSV: Excel відкриває файл із невірним роздільником і кладе весь рядок в один стовпець.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'TSV розбирається в браузері за допомогою SheetJS: перший рядок стає заголовками стовпців, а кожен наступний рядок — рядком таблиці.',
                        'Книга будується локально і завантажується як .xlsx. Значення клітинок переносяться; кольори та шрифти — ні: це конвертація даних, а не копія відформатованого аркуша. Нічого не завантажується.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація TSV у XLSX безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Чи збережуться числа та дати коректно?',
                    answer: 'У більшості випадків так. SheetJS визначає числа та дати під час розбору, тому в Excel вони відкриваються як значення, з якими можна рахувати, а не як текст.'
                },
                {
                    question: 'Чи збережеться форматування, наприклад кольори?',
                    answer: 'Ні. У TSV немає форматування, яке можна зберегти, а конвертація переносить лише дані. Якщо файлу потрібні кольори або шрифти, додайте їх в Excel після конвертації.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
    'md-to-html': {
        en: {
            title: 'Markdown to HTML Converter – Export a Web Page | ShotEasy',
            description: 'Convert a Markdown file to a complete HTML page. Keep headings, tables, links and code blocks, then open the HTML in your browser. No upload required.',
            keywords: 'Markdown to HTML, MD to HTML, Markdown file converter',
            h1: 'Markdown to HTML Converter',
            eyebrow: 'Documents for the web',
            intro: [
                'Choose a .md file and download a complete HTML page.',
                'Keep linked images alongside the HTML file.',
            ],
            sections: [
                {
                    title: 'What is Markdown?',
                    body: [
                        'Markdown is a lightweight way to write formatted text: # for headings, ** for bold, - for lists, and so on. It stays readable as plain text and renders into HTML.',
                        'It is the standard for READMEs on GitHub, for blog posts in static site generators, and for notes in many apps.',
                    ],
                },
                {
                    title: 'When to convert Markdown to HTML',
                    body: [
                        'Use it to publish a README or a doc as a web page, to preview a post before it goes live, or to paste formatted content into a CMS that accepts HTML.',
                        'It is also the quickest way to check how a Markdown file will look once rendered.',
                    ],
                },
                {
                    title: 'How the conversion works',
                    body: [
                        'The file is rendered in the browser with markdown-it: headings, lists, tables, code blocks, links and images become their HTML equivalents.',
                        'The result is a standalone HTML file you can open in any browser. Links and image paths pass through unchanged. Nothing is uploaded.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Is converting Markdown to HTML free?',
                    answer: 'Yes. You can convert files locally in your browser without an account. Large batches may require more memory than your device has.',
                },
                {
                    question: 'Do links and images survive?',
                    answer: 'Yes. Links and image references pass through into the HTML unchanged. Relative paths stay relative, so keep the images next to the HTML file.',
                },
                {
                    question: 'Can I put raw HTML in my Markdown?',
                    answer: 'Raw HTML tags appear as text. Use Markdown syntax for headings, links, lists and images that should render on the page.',
                },
            ],
            backLink: 'All converters',
        },
        ru: {
            title: 'Markdown в HTML онлайн – конвертер файлов MD | ShotEasy',
            description: 'Преобразуйте Markdown в HTML в браузере. Сохраните заголовки, таблицы, ссылки и блоки кода из файла MD на готовой HTML-странице без отправки на сервер.',
            keywords: 'Markdown в HTML, MD в HTML, конвертер Markdown',
            h1: 'Конвертер Markdown в HTML',
            eyebrow: 'Документы для веба',
            intro: [
                'Выберите файл .md и скачайте готовую HTML-страницу.',
                'Сохраните относительные пути к изображениям.',
            ],
            sections: [
                {
                    title: 'Что такое Markdown?',
                    body: [
                        'Markdown — лёгкий способ писать форматированный текст: # для заголовков, ** для жирного, - для списков и так далее. Он остаётся читаемым как простой текст и рендерится в HTML.',
                        'Это стандарт для README на GitHub, постов в блогах на статических генераторах сайтов и заметок во многих приложениях.',
                    ],
                },
                {
                    title: 'Когда конвертировать Markdown в HTML',
                    body: [
                        'Используйте это, чтобы опубликовать README или документ как веб-страницу, посмотреть пост перед публикацией или вставить форматированный контент в CMS, которая принимает HTML.',
                        'Это также самый быстрый способ проверить, как файл Markdown будет выглядеть после рендеринга.',
                    ],
                },
                {
                    title: 'Как работает конвертация',
                    body: [
                        'Файл рендерится в браузере с помощью markdown-it: заголовки, списки, таблицы, блоки кода, ссылки и изображения становятся их HTML-эквивалентами.',
                        'Результат — отдельная HTML-страница, которую можно открыть в любом браузере. Ссылки и пути к изображениям проходят без изменений. Ничего не загружается.',
                    ],
                },
            ],
            faq: [
                {
                    question: 'Конвертация Markdown в HTML бесплатна?',
                    answer: 'Да. Файлы обрабатываются в браузере без регистрации. Объём одной партии зависит от доступной памяти устройства.',
                },
                {
                    question: 'Сохранятся ли ссылки и изображения?',
                    answer: 'Да. Ссылки и ссылки на изображения переходят в HTML без изменений. Относительные пути остаются относительными, поэтому держите изображения рядом с HTML-файлом.',
                },
                {
                    question: 'Можно ли вставлять сырой HTML в Markdown?',
                    answer: 'HTML-теги отобразятся как текст. Для заголовков, ссылок, списков и изображений используйте разметку Markdown.',
                },
            ],
            backLink: 'Все конвертеры',
        },
        uk: {
            title: 'Markdown у HTML онлайн – конвертер файлів MD | ShotEasy',
            description: 'Перетворіть Markdown на HTML у браузері. Збережіть заголовки, таблиці, посилання та блоки коду з файлу MD на готовій HTML-сторінці без передавання на сервер.',
            keywords: 'Markdown у HTML, MD у HTML, конвертер Markdown',
            h1: 'Конвертер Markdown у HTML',
            eyebrow: 'Документи для вебу',
            intro: [
                'Виберіть файл .md і завантажте готову HTML-сторінку.',
                'Збережіть відносні шляхи до зображень.',
            ],
            sections: [
                {
                    title: 'Що таке Markdown?',
                    body: [
                        'Markdown — легкий спосіб писати форматований текст: # для заголовків, ** для жирного, - для списків і так далі. Він залишається читабельним як простий текст і рендериться у HTML.',
                        'Це стандарт для README на GitHub, дописів у блогах на статичних генераторах сайтів і нотаток у багатьох програмах.'
                    ]
                },
                {
                    title: 'Коли конвертувати Markdown у HTML',
                    body: [
                        'Використовуйте це, щоб опублікувати README або документ як вебсторінку, подивитися допис перед публікацією або вставити форматований вміст у CMS, яка приймає HTML.',
                        'Це також найшвидший спосіб перевірити, як файл Markdown виглядатиме після рендерингу.'
                    ]
                },
                {
                    title: 'Як працює конвертація',
                    body: [
                        'Файл рендериться в браузері за допомогою markdown-it: заголовки, списки, таблиці, блоки коду, посилання та зображення стають їхніми HTML-еквівалентами.',
                        'Результат — окрема HTML-сторінка, яку можна відкрити в будь-якому браузері. Посилання та шляхи до зображень проходять без змін. Нічого не завантажується.'
                    ]
                }
            ],
            faq: [
                {
                    question: 'Конвертація Markdown у HTML безкоштовна?',
                    answer: 'Так. Файли обробляються у браузері без реєстрації. Розмір однієї партії залежить від доступної пам’яті пристрою.'
                },
                {
                    question: 'Чи збережуться посилання та зображення?',
                    answer: 'Так. Посилання та посилання на зображення переходять у HTML без змін. Відносні шляхи залишаються відносними, тому тримайте зображення поруч із HTML-файлом.'
                },
                {
                    question: 'Чи можна вставляти сирий HTML у Markdown?',
                    answer: 'HTML-теги відобразяться як текст. Для заголовків, посилань, списків і зображень використовуйте розмітку Markdown.'
                }
            ],
            backLink: 'Усі конвертери'
        }
    },
};

export const getConvertModePage = (mode, locale) => {
    const entry = convertModePages[mode];
    if (!entry) return null;
    return entry[locale] || entry.en || null;
};
