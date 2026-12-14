// Keys follow the language of the rendered HTML document (e.g. pt-BR, vi-VN).
const labels = {
    en: ['Choose image', 'Choose files', 'Choose file', 'Drop here', 'or paste'],
    zh: ['选择图片', '选择文件', '选择文件', '拖放到这里', '或粘贴'],
    pt: ['Escolher imagem', 'Escolher arquivos', 'Escolher arquivo', 'Arraste aqui', 'ou cole'],
    es: ['Elegir imagen', 'Elegir archivos', 'Elegir archivo', 'Arrastra aquí', 'o pega'],
    fr: ['Choisir une image', 'Choisir des fichiers', 'Choisir un fichier', 'Déposez ici', 'ou collez'],
    de: ['Bild auswählen', 'Dateien auswählen', 'Datei auswählen', 'Hier ablegen', 'oder einfügen'],
    ja: ['画像を選択', 'ファイルを選択', 'ファイルを選択', 'ここにドロップ', 'または貼り付け'],
    hi: ['चित्र चुनें', 'फ़ाइलें चुनें', 'फ़ाइल चुनें', 'यहाँ छोड़ें', 'या पेस्ट करें'],
    ko: ['이미지 선택', '파일 선택', '파일 선택', '여기에 드롭', '또는 붙여넣기'],
    id: ['Pilih gambar', 'Pilih berkas', 'Pilih berkas', 'Seret ke sini', 'atau tempel'],
    vi: ['Chọn ảnh', 'Chọn các tệp', 'Chọn tệp', 'Thả vào đây', 'hoặc dán'],
    uk: ['Вибрати зображення', 'Вибрати файли', 'Вибрати файл', 'Перетягніть сюди', 'або вставте'],
    ru: ['Выбрать изображение', 'Выбрать файлы', 'Выбрать файл', 'Перетащите сюда', 'или вставьте'],
};

export function uploadCopy(lang) {
    const [image, files, file, drop, paste] = labels[lang.split('-')[0]] || labels.en;
    return { image, files, file, drop, paste };
}
