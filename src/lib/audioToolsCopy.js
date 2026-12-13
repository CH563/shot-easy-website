const en = {
  title: 'Audio Tools Online — Convert, Trim, Extract & Edit Audio | ShotEasy',
  description: 'Free online audio tools that run in your browser: convert MP3, WAV, FLAC, OGG, AAC, M4A and Opus, extract audio from video, trim, change speed or pitch, adjust volume, normalize loudness, fade, reverse and loop. No upload, no sign-up.',
  keywords: 'audio converter online, mp3 converter, extract audio from video, trim audio online, change audio speed, pitch changer, normalize audio, wav to mp3, flac to mp3, opus converter',
  badge: 'Local audio processing · No upload',
  h1: 'Audio Tools',
  tip: 'Convert, extract, trim and polish audio files locally in your browser. Your media never leaves this device.',
  cards: [
    ['🎧', 'Convert and extract', 'Turn audio into MP3, AAC, WAV, OGG, FLAC, M4A or Opus, or pull the soundtrack out of a video file.'],
    ['✂️', 'Trim and reshape', 'Cut a range, change speed, shift pitch, fade in or out, reverse the clip, or loop it for a ringtone or loop asset.'],
    ['🔒', 'Private by design', 'FFmpeg runs through WebAssembly in this tab. Files are processed on your device, not on a conversion server.'],
  ],
  introTitle: 'One audio page for everyday jobs',
  intro: 'ShotEasy Audio Tools is a focused workspace for the audio jobs people usually scatter across converters and editors. Load an audio file or a video with sound, choose an operation, set the output format, and download the result. The same page handles format conversion, soundtrack extraction, trimming, speed and pitch changes, volume and loudness fixes, fades, reverse playback, loops, and metadata cleanup.',
  techTitle: 'How it works',
  tech: [
    ['Browser FFmpeg', 'The tool loads ffmpeg.wasm on demand and runs the conversion in a Web Worker, so the page stays responsive while your file is processed locally.'],
    ['Audio-first output', 'Every operation writes an audio-only file. Video inputs are used only as a source for their soundtrack; the video track is not copied into the result.'],
    ['Format controls', 'Choose MP3, AAC, WAV, OGG, FLAC, M4A or Opus, then set bitrate, sample rate and mono/stereo when the destination needs a specific shape.'],
    ['Honest limits', 'Large files still depend on your device memory and CPU. Very long media can take time because there is no server queue doing the work for you.'],
  ],
  howTitle: 'How to process audio',
  steps: [
    ['1', 'Add a file', 'Drop an audio file, or a video whose soundtrack you want to extract or edit.'],
    ['2', 'Pick an operation', 'Convert, trim, speed, pitch, volume, normalize, fade, reverse, loop or clean metadata.'],
    ['3', 'Set the output', 'Choose format, bitrate, sample rate and channels, then adjust the operation controls.'],
    ['4', 'Download', 'Preview the result in the page and save the processed audio file.'],
  ],
  faqTitle: 'Audio tools FAQ',
  faqs: [
    ['Can I extract MP3 audio from a video?', 'Yes. Load an MP4, MOV, WebM or MKV file, keep the Convert operation, choose MP3, and process. The output contains only the audio track.'],
    ['Are my audio files uploaded?', 'No. The file is read by your browser and processed with ffmpeg.wasm on your device. ShotEasy does not send it to a conversion server.'],
    ['Which audio formats can I create?', 'You can export MP3, AAC, WAV, OGG, FLAC, M4A and Opus. Lossy formats let you choose a bitrate; WAV and FLAC are better when you want a lossless master.'],
    ['Why does the first run take longer?', 'The browser downloads and starts the FFmpeg WebAssembly core once. After that, conversions usually start faster in the same tab.'],
  ],
  tool: {
    upload: 'Click or drag audio/video here', uploadHint: 'Audio and video stay in this browser. Nothing is uploaded.',
    process: 'Process Audio', loading: 'Loading FFmpeg', load: 'Load FFmpeg', ready: 'FFmpeg ready', processing: 'Processing', download: 'Download', clear: 'Clear',
    file: 'File', size: 'Size', duration: 'Duration', trim: 'Trim', start: 'Start', end: 'End', settings: 'Settings', output: 'Output', outputEmpty: 'Process a file to preview the result.', command: 'Command preview', log: 'FFmpeg log',
    format: 'Output format', bitrate: 'Bitrate', sampleRate: 'Sample rate', channels: 'Channels', auto: 'Auto', mono: 'Mono', stereo: 'Stereo',
    speed: 'Speed', pitch: 'Pitch', semitones: 'semitones', volume: 'Volume', fadeDuration: 'Fade duration', targetLoudness: 'Target loudness', loopCount: 'Total plays',
    operations: {
      convert: ['Convert / Extract', 'Change format or pull audio from video'], speed: ['Speed', 'Change tempo without chipmunk pitch'], pitch: ['Pitch', 'Shift pitch up or down'],
      volume: ['Volume', 'Make it louder or quieter'], normalize: ['Normalize', 'Set a loudness target'], fade: ['Fade', 'Fade in and out'],
      reverse: ['Reverse', 'Play the audio backwards'], loop: ['Loop', 'Repeat the clip'], metadata: ['Metadata', 'Remove embedded metadata'],
    },
  },
};

const zh = {
  ...en,
  title: '在线音频工具 — 转换、裁剪、提取与编辑音频 | ShotEasy',
  description: '免费在线音频工具，全部在浏览器本地运行：转换 MP3、WAV、FLAC、OGG、AAC、M4A、Opus，从视频提取音频，裁剪，变速，变调，调整音量，响度标准化，淡入淡出，反转和循环。无需上传，无需注册。',
  keywords: '音频转换在线, mp3转换, 视频提取音频, 音频裁剪, 音频变速, 变调, 响度标准化, wav转mp3, flac转mp3, opus转换',
  badge: '本地音频处理 · 不上传', h1: '音频工具', tip: '在浏览器本地转换、提取、裁剪和润色音频文件，文件不会离开你的设备。',
  cards: [['🎧', '转换与提取', '把音频转成 MP3、AAC、WAV、OGG、FLAC、M4A 或 Opus，也可以从视频里提取音轨。'], ['✂️', '裁剪与变形', '裁剪片段、变速、变调、淡入淡出、反转，或循环成铃声/循环素材。'], ['🔒', '本地隐私', 'FFmpeg 通过 WebAssembly 在当前标签页运行，文件只在你的设备上处理。']],
  introTitle: '一个页面处理日常音频任务', intro: 'ShotEasy 音频工具把常见的音频转换、视频提取音频、裁剪、变速变调、音量与响度调整、淡入淡出、反转、循环和元数据清理放在同一个工作区。选择文件和操作，设置输出格式，下载结果即可。',
  techTitle: '工作原理', tech: [['浏览器 FFmpeg', '工具按需加载 ffmpeg.wasm，在 Web Worker 中本地处理，页面保持响应。'], ['只输出音频', '每个操作都生成纯音频文件；视频只作为音轨来源，不会把视频轨道复制到结果里。'], ['格式控制', '可选择 MP3、AAC、WAV、OGG、FLAC、M4A 或 Opus，并设置码率、采样率和声道。'], ['真实限制', '大文件仍受设备内存和 CPU 限制；没有服务器队列，长音频会需要更久。']],
  howTitle: '使用步骤', steps: [['1', '添加文件', '拖入音频文件，或带声音的视频文件。'], ['2', '选择操作', '转换、裁剪、变速、变调、音量、标准化、淡入淡出、反转、循环或清理元数据。'], ['3', '设置输出', '选择格式、码率、采样率和声道，并调整操作参数。'], ['4', '下载结果', '在页面预览后保存处理好的音频。']],
  faqTitle: '音频工具常见问题', faqs: [['能从视频提取 MP3 吗？', '可以。载入 MP4、MOV、WebM 或 MKV，保持“转换/提取”，选择 MP3 后处理，输出只包含音频。'], ['音频会被上传吗？', '不会。文件由浏览器读取，并用 ffmpeg.wasm 在你的设备上处理。'], ['可以导出哪些格式？', 'MP3、AAC、WAV、OGG、FLAC、M4A 和 Opus。有损格式可设置码率，WAV/FLAC 更适合保留无损母版。'], ['为什么第一次更慢？', '浏览器需要先下载并启动 FFmpeg WebAssembly 核心，之后同一标签页会更快。']],
  tool: { ...en.tool, upload: '点击或拖拽音频/视频到这里', uploadHint: '音频和视频只留在这个浏览器里，不会上传。', process: '处理音频', loading: '正在加载 FFmpeg', load: '加载 FFmpeg', ready: 'FFmpeg 已就绪', processing: '处理中', download: '下载', clear: '清除', file: '文件', size: '大小', duration: '时长', trim: '裁剪', start: '开始', end: '结束', settings: '设置', output: '输出', outputEmpty: '处理文件后可在这里预览结果。', command: '命令预览', log: 'FFmpeg 日志', format: '输出格式', bitrate: '码率', sampleRate: '采样率', channels: '声道', auto: '自动', mono: '单声道', stereo: '立体声', speed: '速度', pitch: '音调', semitones: '半音', volume: '音量', fadeDuration: '淡入淡出时长', targetLoudness: '目标响度', loopCount: '总播放次数', operations: { convert: ['转换 / 提取', '转换格式或从视频提取音频'], speed: ['变速', '改变速度但不变成尖嗓'], pitch: ['变调', '升高或降低音调'], volume: ['音量', '调大或调小音量'], normalize: ['标准化', '设置响度目标'], fade: ['淡入淡出', '添加淡入和淡出'], reverse: ['反转', '倒放音频'], loop: ['循环', '重复播放片段'], metadata: ['元数据', '移除内嵌元数据'] } },
};

const ru = {
  ...en,
  title: 'Аудио инструменты онлайн — конвертер, обрезка и извлечение звука | ShotEasy',
  description: 'Бесплатные аудио инструменты в браузере: конвертируйте MP3, WAV, FLAC, OGG, AAC, M4A и Opus, извлекайте звук из видео, обрезайте, меняйте скорость и высоту тона, громкость и нормализацию. Без загрузки на сервер и без регистрации.',
  keywords: 'конвертер аудио онлайн, mp3 конвертер, извлечь звук из видео, обрезать аудио, изменить скорость аудио, изменить высоту тона, нормализация громкости, wav в mp3, flac в mp3',
  badge: 'Локальная обработка аудио · Без загрузки', h1: 'Аудио инструменты', tip: 'Конвертируйте, извлекайте, обрезайте и улучшайте аудио локально в браузере. Файлы не покидают ваше устройство.',
  cards: [['🎧', 'Конвертация и извлечение', 'Сохраняйте MP3, AAC, WAV, OGG, FLAC, M4A или Opus и извлекайте звуковую дорожку из видео.'], ['✂️', 'Обрезка и эффекты', 'Обрезайте фрагмент, меняйте скорость и тон, добавляйте затухание, разворачивайте или зацикливайте звук.'], ['🔒', 'Приватно по умолчанию', 'FFmpeg работает через WebAssembly в этой вкладке. Файлы обрабатываются на вашем устройстве.']],
  introTitle: 'Одна страница для повседневных аудио задач', intro: 'ShotEasy Audio Tools объединяет конвертацию форматов, извлечение звука из видео, обрезку, изменение скорости и тона, громкости и нормализации, затухание, реверс, цикл и очистку метаданных. Выберите файл и операцию, настройте выходной формат и скачайте результат.',
  techTitle: 'Как это работает', tech: [['FFmpeg в браузере', 'Инструмент загружает ffmpeg.wasm по требованию и обрабатывает файл локально в Web Worker.'], ['Только аудио на выходе', 'Каждая операция создаёт аудиофайл. Видео используется только как источник звуковой дорожки.'], ['Контроль формата', 'Выбирайте MP3, AAC, WAV, OGG, FLAC, M4A или Opus, а также битрейт, частоту дискретизации и каналы.'], ['Честные ограничения', 'Большие файлы зависят от памяти и процессора вашего устройства, потому что серверной очереди нет.']],
  howTitle: 'Как обработать аудио', steps: [['1', 'Добавьте файл', 'Перетащите аудиофайл или видео со звуком.'], ['2', 'Выберите операцию', 'Конвертация, обрезка, скорость, тон, громкость, нормализация, затухание, реверс, цикл или метаданные.'], ['3', 'Настройте выход', 'Выберите формат, битрейт, частоту и каналы, затем параметры операции.'], ['4', 'Скачайте результат', 'Прослушайте результат на странице и сохраните файл.']],
  faqTitle: 'Вопросы об аудио инструментах', faqs: [['Можно ли извлечь MP3 из видео?', 'Да. Загрузите MP4, MOV, WebM или MKV, оставьте операцию конвертации, выберите MP3 и обработайте файл.'], ['Файлы загружаются на сервер?', 'Нет. Браузер читает файл и обрабатывает его через ffmpeg.wasm на вашем устройстве.'], ['Какие форматы можно создать?', 'MP3, AAC, WAV, OGG, FLAC, M4A и Opus. Для форматов с потерями можно выбрать битрейт.'], ['Почему первый запуск дольше?', 'Браузер один раз скачивает и запускает ядро FFmpeg WebAssembly; затем в той же вкладке работа начинается быстрее.']],
  tool: { ...en.tool, upload: 'Нажмите или перетащите аудио/видео сюда', uploadHint: 'Аудио и видео остаются в этом браузере. Ничего не загружается.', process: 'Обработать аудио', loading: 'Загрузка FFmpeg', load: 'Загрузить FFmpeg', ready: 'FFmpeg готов', processing: 'Обработка', download: 'Скачать', clear: 'Очистить', file: 'Файл', size: 'Размер', duration: 'Длительность', trim: 'Обрезка', start: 'Начало', end: 'Конец', settings: 'Настройки', output: 'Результат', outputEmpty: 'Обработайте файл, чтобы увидеть результат.', command: 'Предпросмотр команды', log: 'Журнал FFmpeg', format: 'Формат выхода', bitrate: 'Битрейт', sampleRate: 'Частота дискретизации', channels: 'Каналы', auto: 'Авто', mono: 'Моно', stereo: 'Стерео', speed: 'Скорость', pitch: 'Высота тона', semitones: 'полутонов', volume: 'Громкость', fadeDuration: 'Длительность затухания', targetLoudness: 'Целевая громкость', loopCount: 'Всего повторов', operations: { convert: ['Конвертация / извлечение', 'Сменить формат или извлечь звук из видео'], speed: ['Скорость', 'Изменить темп без искажения тона'], pitch: ['Тон', 'Поднять или опустить высоту тона'], volume: ['Громкость', 'Сделать громче или тише'], normalize: ['Нормализация', 'Задать целевую громкость'], fade: ['Затухание', 'Плавное начало и конец'], reverse: ['Реверс', 'Воспроизвести наоборот'], loop: ['Цикл', 'Повторить фрагмент'], metadata: ['Метаданные', 'Удалить встроенные метаданные'] } },
};

const uk = {
  ...en,
  title: 'Аудіо інструменти онлайн — конвертер, обрізка та витяг звуку | ShotEasy',
  description: 'Безкоштовні аудіо інструменти у браузері: конвертуйте MP3, WAV, FLAC, OGG, AAC, M4A та Opus, витягайте звук із відео, обрізайте, змінюйте швидкість і висоту тону, гучність і нормалізацію. Без завантаження на сервер і без реєстрації.',
  keywords: 'конвертер аудіо онлайн, mp3 конвертер, витягти звук з відео, обрізати аудіо, змінити швидкість аудіо, змінити висоту тону, нормалізація гучності, wav в mp3',
  badge: 'Локальна обробка аудіо · Без завантаження', h1: 'Аудіо інструменти', tip: 'Конвертуйте, витягайте, обрізайте та покращуйте аудіо локально у браузері. Файли не залишають ваш пристрій.',
  cards: [['🎧', 'Конвертація та витяг', 'Зберігайте MP3, AAC, WAV, OGG, FLAC, M4A або Opus і витягайте звукову доріжку з відео.'], ['✂️', 'Обрізка та ефекти', 'Обрізайте фрагмент, змінюйте швидкість і тон, додавайте згасання, розвертайте або зациклюйте звук.'], ['🔒', 'Приватно за замовчуванням', 'FFmpeg працює через WebAssembly у цій вкладці. Файли обробляються на вашому пристрої.']],
  introTitle: 'Одна сторінка для повсякденних аудіо задач', intro: 'ShotEasy Audio Tools об’єднує конвертацію форматів, витяг звуку з відео, обрізку, зміну швидкості й тону, гучності та нормалізації, згасання, реверс, цикл і очищення метаданих. Виберіть файл та операцію, налаштуйте формат і завантажте результат.',
  techTitle: 'Як це працює', tech: [['FFmpeg у браузері', 'Інструмент завантажує ffmpeg.wasm за потреби й обробляє файл локально у Web Worker.'], ['Лише аудіо на виході', 'Кожна операція створює аудіофайл. Відео використовується тільки як джерело звукової доріжки.'], ['Контроль формату', 'Вибирайте MP3, AAC, WAV, OGG, FLAC, M4A або Opus, а також бітрейт, частоту дискретизації та канали.'], ['Чесні обмеження', 'Великі файли залежать від пам’яті та процесора вашого пристрою, бо серверної черги немає.']],
  howTitle: 'Як обробити аудіо', steps: [['1', 'Додайте файл', 'Перетягніть аудіофайл або відео зі звуком.'], ['2', 'Виберіть операцію', 'Конвертація, обрізка, швидкість, тон, гучність, нормалізація, згасання, реверс, цикл або метадані.'], ['3', 'Налаштуйте вихід', 'Виберіть формат, бітрейт, частоту та канали, потім параметри операції.'], ['4', 'Завантажте результат', 'Прослухайте результат на сторінці й збережіть файл.']],
  faqTitle: 'Питання про аудіо інструменти', faqs: [['Чи можна витягти MP3 з відео?', 'Так. Завантажте MP4, MOV, WebM або MKV, залиште операцію конвертації, виберіть MP3 і обробіть файл.'], ['Файли завантажуються на сервер?', 'Ні. Браузер читає файл і обробляє його через ffmpeg.wasm на вашому пристрої.'], ['Які формати можна створити?', 'MP3, AAC, WAV, OGG, FLAC, M4A та Opus. Для форматів із втратами можна вибрати бітрейт.'], ['Чому перший запуск довший?', 'Браузер один раз завантажує й запускає ядро FFmpeg WebAssembly; далі у тій самій вкладці робота починається швидше.']],
  tool: { ...en.tool, upload: 'Натисніть або перетягніть аудіо/відео сюди', uploadHint: 'Аудіо та відео залишаються у цьому браузері. Нічого не завантажується.', process: 'Обробити аудіо', loading: 'Завантаження FFmpeg', load: 'Завантажити FFmpeg', ready: 'FFmpeg готовий', processing: 'Обробка', download: 'Завантажити', clear: 'Очистити', file: 'Файл', size: 'Розмір', duration: 'Тривалість', trim: 'Обрізка', start: 'Початок', end: 'Кінець', settings: 'Налаштування', output: 'Результат', outputEmpty: 'Обробіть файл, щоб побачити результат.', command: 'Попередній перегляд команди', log: 'Журнал FFmpeg', format: 'Формат виходу', bitrate: 'Бітрейт', sampleRate: 'Частота дискретизації', channels: 'Канали', auto: 'Авто', mono: 'Моно', stereo: 'Стерео', speed: 'Швидкість', pitch: 'Висота тону', semitones: 'півтонів', volume: 'Гучність', fadeDuration: 'Тривалість згасання', targetLoudness: 'Цільова гучність', loopCount: 'Усього повторів', operations: { convert: ['Конвертація / витяг', 'Змінити формат або витягти звук із відео'], speed: ['Швидкість', 'Змінити темп без спотворення тону'], pitch: ['Тон', 'Підняти або опустити висоту тону'], volume: ['Гучність', 'Зробити гучніше або тихіше'], normalize: ['Нормалізація', 'Задати цільову гучність'], fade: ['Згасання', 'Плавний початок і кінець'], reverse: ['Реверс', 'Відтворити навпаки'], loop: ['Цикл', 'Повторити фрагмент'], metadata: ['Метадані', 'Видалити вбудовані метадані'] } },
};

const fr = {
  ...en,
  title: 'Outils audio en ligne — convertir, découper et extraire le son | ShotEasy',
  description: 'Outils audio gratuits dans le navigateur : convertissez MP3, WAV, FLAC, OGG, AAC, M4A et Opus, extrayez le son d’une vidéo, découpez, changez la vitesse ou la hauteur, ajustez le volume et normalisez. Sans envoi sur un serveur, sans inscription.',
  keywords: 'convertisseur audio en ligne, convertir mp3, extraire audio vidéo, découper audio, changer vitesse audio, changer hauteur, normaliser audio, wav en mp3',
  badge: 'Traitement audio local · Sans envoi', h1: 'Outils audio', tip: 'Convertissez, extrayez, découpez et améliorez vos fichiers audio localement dans le navigateur. Vos médias restent sur votre appareil.',
  cards: [['🎧', 'Convertir et extraire', 'Exportez en MP3, AAC, WAV, OGG, FLAC, M4A ou Opus, ou récupérez la bande-son d’une vidéo.'], ['✂️', 'Découper et transformer', 'Coupez un passage, changez la vitesse ou la hauteur, ajoutez des fondus, inversez ou bouclez le son.'], ['🔒', 'Privé par conception', 'FFmpeg fonctionne via WebAssembly dans cet onglet. Les fichiers sont traités sur votre appareil.']],
  introTitle: 'Une page audio pour les tâches courantes', intro: 'ShotEasy Audio Tools regroupe la conversion de formats, l’extraction audio depuis une vidéo, la découpe, les changements de vitesse et de hauteur, le volume et la normalisation, les fondus, la lecture inversée, les boucles et le nettoyage des métadonnées. Choisissez un fichier et une opération, réglez le format de sortie, puis téléchargez le résultat.',
  techTitle: 'Comment ça marche', tech: [['FFmpeg dans le navigateur', 'L’outil charge ffmpeg.wasm à la demande et traite le fichier localement dans un Web Worker.'], ['Sortie audio uniquement', 'Chaque opération produit un fichier audio. Une vidéo ne sert que de source pour sa piste sonore.'], ['Contrôles de format', 'Choisissez MP3, AAC, WAV, OGG, FLAC, M4A ou Opus, puis le débit, la fréquence d’échantillonnage et les canaux.'], ['Limites honnêtes', 'Les gros fichiers dépendent de la mémoire et du processeur de votre appareil, car aucune file serveur ne fait le travail.']],
  howTitle: 'Comment traiter un audio', steps: [['1', 'Ajoutez un fichier', 'Déposez un fichier audio ou une vidéo avec du son.'], ['2', 'Choisissez une opération', 'Conversion, découpe, vitesse, hauteur, volume, normalisation, fondu, inversion, boucle ou métadonnées.'], ['3', 'Réglez la sortie', 'Choisissez le format, le débit, la fréquence et les canaux, puis les paramètres de l’opération.'], ['4', 'Téléchargez', 'Écoutez le résultat dans la page et enregistrez le fichier traité.']],
  faqTitle: 'FAQ des outils audio', faqs: [['Puis-je extraire un MP3 depuis une vidéo ?', 'Oui. Chargez un MP4, MOV, WebM ou MKV, gardez l’opération de conversion, choisissez MP3 et lancez le traitement.'], ['Mes fichiers sont-ils envoyés ?', 'Non. Le navigateur lit le fichier et le traite avec ffmpeg.wasm sur votre appareil.'], ['Quels formats puis-je créer ?', 'MP3, AAC, WAV, OGG, FLAC, M4A et Opus. Les formats avec perte permettent de choisir un débit.'], ['Pourquoi le premier lancement est-il plus long ?', 'Le navigateur télécharge et démarre une fois le cœur FFmpeg WebAssembly ; ensuite, le même onglet démarre plus vite.']],
  tool: { ...en.tool, upload: 'Cliquez ou déposez un audio/une vidéo ici', uploadHint: 'L’audio et la vidéo restent dans ce navigateur. Rien n’est envoyé.', process: 'Traiter l’audio', loading: 'Chargement de FFmpeg', load: 'Charger FFmpeg', ready: 'FFmpeg prêt', processing: 'Traitement', download: 'Télécharger', clear: 'Effacer', file: 'Fichier', size: 'Taille', duration: 'Durée', trim: 'Découpe', start: 'Début', end: 'Fin', settings: 'Réglages', output: 'Résultat', outputEmpty: 'Traitez un fichier pour prévisualiser le résultat.', command: 'Aperçu de la commande', log: 'Journal FFmpeg', format: 'Format de sortie', bitrate: 'Débit', sampleRate: 'Fréquence d’échantillonnage', channels: 'Canaux', auto: 'Auto', mono: 'Mono', stereo: 'Stéréo', speed: 'Vitesse', pitch: 'Hauteur', semitones: 'demi-tons', volume: 'Volume', fadeDuration: 'Durée du fondu', targetLoudness: 'Volume cible', loopCount: 'Lectures totales', operations: { convert: ['Convertir / Extraire', 'Changer de format ou extraire le son d’une vidéo'], speed: ['Vitesse', 'Changer le tempo sans voix aiguë'], pitch: ['Hauteur', 'Monter ou descendre la hauteur'], volume: ['Volume', 'Rendre plus fort ou plus faible'], normalize: ['Normaliser', 'Définir un niveau cible'], fade: ['Fondu', 'Fondu d’entrée et de sortie'], reverse: ['Inverser', 'Lire l’audio à l’envers'], loop: ['Boucle', 'Répéter le passage'], metadata: ['Métadonnées', 'Supprimer les métadonnées intégrées'] } },
};

const de = {
  ...en,
  title: 'Audio-Tools online – Audio konvertieren, trimmen & extrahieren | ShotEasy',
  description: 'Kostenlose Online-Audio-Tools im Browser: MP3, WAV, FLAC, OGG, AAC, M4A und Opus konvertieren, Audio aus Videos extrahieren, trimmen, Tempo oder Tonhöhe ändern, Lautstärke anpassen, normalisieren, ein-/ausblenden, rückwärts abspielen und loopen. Kein Upload, keine Anmeldung.',
  keywords: 'audio converter online, mp3 converter, audio aus video extrahieren, audio trimmen online, audio geschwindigkeit ändern, tonhöhe ändern, audio normalisieren, wav zu mp3, flac zu mp3, opus converter',
  badge: 'Lokale Audioverarbeitung · Kein Upload',
  h1: 'Audio-Tools',
  tip: 'Audio-Dateien lokal im Browser konvertieren, extrahieren, trimmen und bearbeiten. Deine Medien verlassen dieses Gerät nicht.'
};

const ko = {
  title: '온라인 오디오 편집기 | MP3 변환, 자르기, 동영상 음원 추출 | ShotEasy',
  description: '동영상에서 소리를 추출해 MP3로 저장하거나 원하는 구간만 잘라 보세요. 브라우저에서 재생 속도와 음량을 조절하고 결과를 미리 들을 수 있습니다.',
  keywords: '오디오 편집, 동영상 음원 추출, MP3 변환, 음악 자르기',
  badge: '브라우저에서 처리 · 파일 업로드 없음',
  h1: '오디오 편집 및 음원 추출',
  tip: '오디오나 동영상을 선택하세요. 파일은 이 기기에서 처리됩니다.',
  cards: [
    ['🎧', '동영상에서 소리 추출', '강의 영상에서 음성만 추출해 MP3나 M4A로 저장하세요.'],
    ['✂️', '필요한 구간만 편집', '시작과 끝을 지정하거나 페이드 효과를 넣어 자연스럽게 마무리하세요.'],
    ['🔒', '내 기기에서 작업', '브라우저에서 FFmpeg를 실행하므로 원본 파일을 서버에 보낼 필요가 없습니다.'],
  ],
  introTitle: '오디오 편집을 시작하는 방법',
  intro: '녹음에서 긴 침묵을 잘라 내려면 미리 듣기로 시간을 확인한 뒤 시작과 끝을 입력하세요. 영상의 소리 전체를 저장하려면 구간 설정을 그대로 두고 변환을 선택하세요.',
  techTitle: '출력 설정 알아보기',
  tech: [
    ['처음 실행할 때', '첫 작업을 시작할 때 브라우저가 FFmpeg를 불러옵니다.'],
    ['오디오 전용 출력', '동영상을 열어도 결과 파일에는 오디오만 포함됩니다.'],
    ['음질과 용량', 'MP3 비트 전송률을 낮추면 파일은 작아지지만 음질이 떨어질 수 있습니다.'],
    ['긴 녹음 처리', '브라우저 메모리가 부족하면 다른 탭을 닫거나 짧은 구간부터 시도하세요.'],
  ],
  howTitle: '파일을 편집하고 저장하려면',
  steps: [
    ['1', '파일 선택', '오디오 또는 동영상 파일을 추가하세요.'],
    ['2', '작업 선택', '변환, 속도 조절, 음량 변경 등 원하는 작업을 선택하세요.'],
    ['3', '출력 설정', '저장할 형식을 고르고 필요한 경우 구간과 음질을 설정하세요.'],
    ['4', '결과 확인', '처리가 끝나면 미리 듣고 파일을 다운로드하세요.'],
  ],
  faqTitle: '자주 묻는 질문',
  faqs: [
    ['MP4를 MP3로 바꾸려면 어떻게 하나요?', 'MP4 파일을 열고 변환 및 추출을 선택한 뒤 출력 형식을 MP3로 설정하세요.'],
    ['파일이 서버에 저장되나요?', '아니요. 브라우저에서 파일을 읽고 변환합니다.'],
    ['어떤 출력 형식을 지원하나요?', 'MP3, AAC, WAV, FLAC, OGG, M4A, Opus로 저장할 수 있습니다.'],
    ['작업이 끝난 뒤 원본이 바뀌나요?', '아니요. 결과를 새 파일로 다운로드할 수 있습니다.'],
  ],
  tool: {
    upload: '오디오나 동영상을 선택하거나 여기로 끌어 놓으세요', uploadHint: '파일은 이 브라우저에서 처리됩니다.',
    process: '오디오 처리', loading: 'FFmpeg 불러오는 중', load: 'FFmpeg 불러오기', ready: 'FFmpeg 준비 완료', processing: '처리 중', download: '다운로드', clear: '지우기',
    file: '파일', size: '크기', duration: '길이', trim: '구간 자르기', start: '시작', end: '끝', settings: '설정', output: '결과', outputEmpty: '처리가 끝나면 결과를 미리 들을 수 있습니다.', command: '명령어 미리 보기', log: 'FFmpeg 로그',
    format: '출력 형식', bitrate: '비트 전송률', sampleRate: '샘플링 주파수', channels: '채널', auto: '자동', mono: '모노', stereo: '스테레오',
    speed: '속도', pitch: '음높이', semitones: '반음', volume: '음량', fadeDuration: '페이드 길이', targetLoudness: '목표 음량', loopCount: '총 재생 횟수',
    operations: {
      convert: ['변환 및 추출', '형식을 바꾸거나 영상에서 소리만 추출합니다.'], speed: ['속도', '음높이를 유지하며 속도를 조절합니다.'], pitch: ['음높이', '음을 높이거나 낮춥니다.'],
      volume: ['음량', '소리를 키우거나 줄입니다.'], normalize: ['음량 정규화', '목표 음량에 맞춥니다.'], fade: ['페이드', '소리가 서서히 커지고 작아집니다.'],
      reverse: ['역재생', '소리를 거꾸로 재생합니다.'], loop: ['반복', '선택한 구간을 반복합니다.'], metadata: ['메타데이터', '파일에 포함된 메타데이터를 지웁니다.'],
    },
  },
};

const copies = { en, 'zh-CN': zh, ru, uk, fr, de, ko };
export function getAudioToolsCopy(locale) {
  return copies[locale] || en;
}
