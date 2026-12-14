import type { Strings } from '../vendor/fizzdoc/i18n';

// Translated directories can link to tools whose full workspaces are still in English.
type PdfCopy = {
    ui: Strings;
    tools: Record<string, { name: string; summary: string }>;
};

export const pdfCatalogCopy: Record<string, PdfCopy> = {
    ru: {
        ui: {
            'ws.compression': 'Степень сжатия',
            'ws.levelLow': 'Лёгкое — высокое качество',
            'ws.levelMedium': 'Сбалансированное',
            'ws.levelHigh': 'Сильное — файл меньше',
            'ws.levelExtreme': 'Максимальное — минимум места'
        },
        tools: {
            'merge-pdf': { name: 'Объединить PDF', summary: 'Соберите несколько PDF в один файл в нужном порядке.' },
            'split-pdf': { name: 'Разделить PDF на страницы', summary: 'Извлеките выбранные страницы или разделите документ на части по несколько страниц.' },
            'compress-pdf': { name: 'Сжать PDF', summary: 'Уменьшите размер PDF и сравните результат с оригиналом.' },
            'edit-pdf': { name: 'Редактировать PDF', summary: 'Исправьте текст, добавьте надпись или закрасьте участок страницы белым.' },
            'redact-pdf': { name: 'Скрыть данные в PDF', summary: 'Закройте текст, подписи или фото чёрным цветом и удалите их из итогового файла.' },
            'reorder-pdf-pages': { name: 'Изменить порядок страниц PDF', summary: 'Расставьте страницы в нужной последовательности.' },
            'rotate-pdf': { name: 'Повернуть PDF', summary: 'Выберите страницы, поверните их и сохраните документ.' },
            'delete-pdf-pages': { name: 'Удалить страницы из PDF', summary: 'Уберите лишние страницы перед отправкой файла.' },
            'add-page-numbers-to-pdf': { name: 'Пронумеровать страницы PDF', summary: 'Добавьте номер на каждую страницу документа.' },
            'watermark-pdf': { name: 'Водяной знак на PDF', summary: 'Добавьте надпись на все страницы PDF.' },
            'ocr-pdf': { name: 'Распознать текст в PDF', summary: 'Сделайте текст скана доступным для поиска и копирования с помощью OCR.' },
            'document-scanner': { name: 'Сканер документов', summary: 'Снимите страницы на камеру или добавьте фото, выровняйте края и сохраните PDF.' },
            'pdf-to-scanned-pdf': { name: 'Сделать скан из PDF', summary: 'Преобразуйте каждую страницу в изображение и сохраните их в одном PDF.' },
            'protect-pdf': { name: 'Защитить PDF паролем', summary: 'Задайте пароль для открытия документа и зашифруйте PDF.' },
            'unlock-pdf': { name: 'Снять пароль с PDF', summary: 'Введите известный пароль и сохраните разблокированную копию.' },
            'remove-pdf-metadata': { name: 'Удалить метаданные PDF', summary: 'Удалите сведения об авторе, названии и программе создания PDF.' },
            view: { name: 'Просмотр файлов', summary: 'Откройте PDF, Word, Excel, PowerPoint, изображения и архивы в браузере.' },
            'jpg-to-pdf': { name: 'Изображения в PDF', summary: 'Соберите JPG, PNG и другие изображения в один PDF.' },
            'pdf-to-jpg': { name: 'PDF в JPG', summary: 'Сохраните каждую страницу PDF как отдельное изображение JPG.' },
            'pdf-to-png': { name: 'PDF в PNG', summary: 'Преобразуйте страницы PDF в изображения PNG без потерь.' },
            'pdf-to-word': { name: 'PDF в Word', summary: 'Перенесите текст из PDF в редактируемый документ DOCX.' },
            'pdf-to-powerpoint': { name: 'PDF в PowerPoint', summary: 'Превратите каждую страницу PDF в отдельный слайд презентации.' },
            'pdf-to-text': { name: 'PDF в текст', summary: 'Извлеките текст из документа и скачайте его в формате TXT.' },
            'pdf-to-markdown': { name: 'PDF в Markdown', summary: 'Сохраните текст, заголовки и списки в файле Markdown.' },
            'word-to-pdf': { name: 'Word в PDF', summary: 'Откройте документ DOCX и сохраните его как PDF через меню печати.' },
            'excel-to-pdf': { name: 'Excel в PDF', summary: 'Сохраните все листы книги Excel в одном PDF через меню печати.' },
            'text-to-pdf': { name: 'Текст в PDF', summary: 'Создайте PDF из текстового файла TXT.' },
            'markdown-to-pdf': { name: 'Markdown в PDF', summary: 'Сохраните документ Markdown в формате PDF с оформлением.' }
        }
    },
    uk: {
        ui: {
            'ws.compression': 'Рівень стиснення',
            'ws.levelLow': 'Легке — висока якість',
            'ws.levelMedium': 'Збалансоване',
            'ws.levelHigh': 'Сильне — менший файл',
            'ws.levelExtreme': 'Максимальне — найменший файл'
        },
        tools: {
            'merge-pdf': { name: 'Об’єднати PDF', summary: 'Об’єднайте кілька PDF в один файл у потрібному порядку.' },
            'split-pdf': { name: 'Розділити PDF на сторінки', summary: 'Витягніть вибрані сторінки або поділіть документ на частини по кілька сторінок.' },
            'compress-pdf': { name: 'Стиснути PDF', summary: 'Зменште розмір PDF і порівняйте результат з оригіналом.' },
            'edit-pdf': { name: 'Редагувати PDF', summary: 'Виправте текст, додайте напис або зафарбуйте ділянку сторінки білим.' },
            'redact-pdf': { name: 'Приховати дані в PDF', summary: 'Закрийте текст, підписи чи фото чорним кольором і видаліть їх із кінцевого файлу.' },
            'reorder-pdf-pages': { name: 'Змінити порядок сторінок PDF', summary: 'Розташуйте сторінки в потрібній послідовності.' },
            'rotate-pdf': { name: 'Повернути PDF', summary: 'Виберіть сторінки, поверніть їх і збережіть документ.' },
            'delete-pdf-pages': { name: 'Видалити сторінки з PDF', summary: 'Вилучіть зайві сторінки, перш ніж надіслати файл.' },
            'add-page-numbers-to-pdf': { name: 'Пронумерувати сторінки PDF', summary: 'Додайте номер до кожної сторінки документа.' },
            'watermark-pdf': { name: 'Водяний знак на PDF', summary: 'Додайте напис на всі сторінки PDF.' },
            'ocr-pdf': { name: 'Розпізнати текст у PDF', summary: 'Розпізнайте текст скана за допомогою OCR для пошуку та копіювання.' },
            'document-scanner': { name: 'Сканер документів', summary: 'Зніміть сторінки камерою або додайте фото, вирівняйте краї та збережіть PDF.' },
            'pdf-to-scanned-pdf': { name: 'Зробити скан із PDF', summary: 'Перетворіть кожну сторінку на зображення та збережіть їх в одному PDF.' },
            'protect-pdf': { name: 'Захистити PDF паролем', summary: 'Установіть пароль для відкриття документа й зашифруйте PDF.' },
            'unlock-pdf': { name: 'Зняти пароль із PDF', summary: 'Введіть відомий пароль і збережіть розблоковану копію.' },
            'remove-pdf-metadata': { name: 'Видалити метадані PDF', summary: 'Видаліть відомості про автора, назву й програму створення PDF.' },
            view: { name: 'Перегляд файлів', summary: 'Відкрийте PDF, Word, Excel, PowerPoint, зображення й архіви в браузері.' },
            'jpg-to-pdf': { name: 'Зображення у PDF', summary: 'Об’єднайте JPG, PNG та інші зображення в один PDF.' },
            'pdf-to-jpg': { name: 'PDF у JPG', summary: 'Збережіть кожну сторінку PDF як окреме зображення JPG.' },
            'pdf-to-png': { name: 'PDF у PNG', summary: 'Перетворіть сторінки PDF на зображення PNG без втрат.' },
            'pdf-to-word': { name: 'PDF у Word', summary: 'Перенесіть текст із PDF у документ DOCX для редагування.' },
            'pdf-to-powerpoint': { name: 'PDF у PowerPoint', summary: 'Перетворіть кожну сторінку PDF на окремий слайд презентації.' },
            'pdf-to-text': { name: 'PDF у текст', summary: 'Витягніть текст із документа та завантажте його у форматі TXT.' },
            'pdf-to-markdown': { name: 'PDF у Markdown', summary: 'Збережіть текст, заголовки та списки у файлі Markdown.' },
            'word-to-pdf': { name: 'Word у PDF', summary: 'Відкрийте документ DOCX і збережіть його у форматі PDF через меню друку.' },
            'excel-to-pdf': { name: 'Excel у PDF', summary: 'Збережіть усі аркуші книги Excel в одному PDF через меню друку.' },
            'text-to-pdf': { name: 'Текст у PDF', summary: 'Створіть PDF із текстового файлу TXT.' },
            'markdown-to-pdf': { name: 'Markdown у PDF', summary: 'Збережіть оформлений документ Markdown у форматі PDF.' }
        }
    }
};
