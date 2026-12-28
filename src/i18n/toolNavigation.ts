// Keep header labels separate from the existing short labels used by the footer.
type NavigationCopy = {
    all: string; search: string; cancel: string; clear: string; empty: string;
    navigate: string; open: string; close: string;
    groups: Record<'images' | 'screenshots' | 'files' | 'media' | 'cards' | 'qr', string>;
    quick: Record<'editor' | 'screenshot' | 'compressor' | 'convert', string>;
    names?: Record<string, string>;
    descriptions?: Record<string, string>;
};

const en: NavigationCopy = {
    all: 'All tools', search: 'Search tools', cancel: 'Cancel', clear: 'Clear search', empty: 'No tools found',
    navigate: 'Navigate', open: 'Open', close: 'Close',
    groups: { images: 'Images', screenshots: 'Screenshots', files: 'Files & PDF', media: 'Video & audio', cards: 'Cards & collages', qr: 'QR codes' },
    quick: { editor: 'Photo editor', screenshot: 'Screenshot', compressor: 'Compress', convert: 'Convert' },
    names: {
        editor: 'Photo editor', compressor: 'Image compressor', remover: 'Remove background',
        blurBackground: 'Blur background', rounded: 'Round corners',
        screenshot: 'Take a screenshot', beautifier: 'Screenshot beautifier', longImage: 'Long image composer', cameraEffects: 'Camera effects',
        convert: 'File converter', viewer: 'File viewer', pdfTools: 'Merge & compress PDF', pdfSplit: 'Split PDF', ocr: 'Extract text (OCR)',
        videoEditor: 'Video editor', videoConvert: 'Video converter', svgToMp4: 'SVG to MP4', audioTools: 'Audio tools', speechToText: 'Speech to text',
        photoDump: 'Photo dump', birthdayCard: 'Birthday card', invitationCard: 'Invitation card', christmasCard: 'Christmas card',
        qrCode: 'Generate QR code', qrScanner: 'Scan QR code'
    },
    descriptions: {
        editor: 'Crop, resize and edit photos', compressor: 'Reduce image file size', remover: 'Cut out a subject from a photo',
        blurBackground: 'Keep the subject in focus', rounded: 'Add rounded corners to a photo',
        screenshot: 'Capture a screen, window or tab', beautifier: 'Add frames, shadows and backgrounds',
        longImage: 'Stitch multiple images together', cameraEffects: 'Apply live webcam effects',
        pdfTools: 'Combine files or reduce their size', pdfSplit: 'Save selected pages as a new PDF',
        ocr: 'Read text from scanned PDFs', convert: 'Convert images to or from PDF', viewer: 'Open a PDF in your browser',
        videoEditor: 'Trim and edit videos', videoConvert: 'Change a video’s file format', svgToMp4: 'Export an SVG as a video',
        audioTools: 'Convert or extract audio', speechToText: 'Transcribe speech and recordings', photoDump: 'Arrange photos in a collage', birthdayCard: 'Create a birthday greeting',
        invitationCard: 'Design an event invitation', christmasCard: 'Create a holiday greeting',
        qrCode: 'Turn a link or text into a QR code', qrScanner: 'Read a QR code from an image or camera'
    }
};

export const navigationCopy: Record<string, NavigationCopy> = {
    en, 'en-in': en,
    'zh-CN': {
        all: '全部工具', search: '搜索工具', cancel: '取消', clear: '清空搜索', empty: '未找到相关工具',
        navigate: '选择', open: '打开', close: '关闭',
        groups: { images: '图片处理', screenshots: '截图', files: '文件与 PDF', media: '视频与音频', cards: '卡片与拼贴', qr: '二维码' },
        quick: { editor: '图片编辑', screenshot: '截图', compressor: '压缩', convert: '格式转换' },
        names: {
            editor: '图片编辑', compressor: '图片压缩', remover: '移除背景', blurBackground: '背景虚化', rounded: '图片圆角',
            screenshot: '屏幕截图', beautifier: '截图美化', longImage: '拼接长图', cameraEffects: '相机特效',
            convert: '文件格式转换', viewer: '文件预览', pdfTools: '合并与压缩 PDF', pdfSplit: '拆分 PDF', ocr: '文字识别 (OCR)',
            videoEditor: '视频编辑', videoConvert: '视频格式转换', svgToMp4: 'SVG 转 MP4', audioTools: '音频工具', speechToText: '语音转文字',
            photoDump: '照片拼贴', birthdayCard: '生日贺卡', invitationCard: '邀请函', christmasCard: '圣诞贺卡',
            qrCode: '生成二维码', qrScanner: '扫描二维码'
        },
        descriptions: {
            editor: '裁剪、缩放和编辑照片', compressor: '减小图片文件大小', remover: '一键抠图，去除照片背景',
            blurBackground: '突出主体，模糊背景', rounded: '调整照片的圆角大小', screenshot: '截取屏幕、窗口或标签页',
            beautifier: '为截图添加背景、边框和阴影', longImage: '将多张图片拼成长图', cameraEffects: '为摄像头添加实时特效',
            pdfTools: '合并多个文件或减小文件大小', pdfSplit: '将选中页面另存为 PDF', ocr: '从图片或扫描件中提取文字',
            convert: '转换图片、PDF 和表格等文件', viewer: '在浏览器中打开 PDF 和办公文档',
            videoEditor: '剪辑和编辑视频', videoConvert: '更改视频格式', svgToMp4: '将 SVG 导出为视频', audioTools: '转换或提取音频', speechToText: '录音和语音转成文字',
            photoDump: '拼贴多张照片', birthdayCard: '制作生日祝福卡', invitationCard: '设计活动邀请函', christmasCard: '制作节日贺卡',
            qrCode: '将链接或文字转成二维码', qrScanner: '通过摄像头或图片识别二维码'
        }
    },
    'pt-br': {
        all: 'Ferramentas', search: 'Buscar ferramentas', cancel: 'Cancelar', clear: 'Limpar', empty: 'Nenhum resultado',
        navigate: 'Navegar', open: 'Abrir', close: 'Fechar',
        groups: { images: 'Imagens', screenshots: 'Capturas', files: 'Arquivos e PDF', media: 'Vídeo e áudio', cards: 'Cartões e colagens', qr: 'Códigos QR' },
        quick: { editor: 'Editor', screenshot: 'Captura', compressor: 'Comprimir', convert: 'Converter' }
    },
    es: {
        all: 'Herramientas', search: 'Buscar herramientas', cancel: 'Cancelar', clear: 'Borrar', empty: 'Sin resultados',
        navigate: 'Navegar', open: 'Abrir', close: 'Cerrar',
        groups: { images: 'Imágenes', screenshots: 'Capturas', files: 'Archivos y PDF', media: 'Vídeo y audio', cards: 'Tarjetas y collages', qr: 'Códigos QR' },
        quick: { editor: 'Editor', screenshot: 'Captura', compressor: 'Comprimir', convert: 'Convertir' }
    },
    fr: {
        all: 'Tous les outils', search: 'Rechercher un outil', cancel: 'Annuler', clear: 'Effacer', empty: 'Aucun résultat',
        navigate: 'Parcourir', open: 'Ouvrir', close: 'Fermer',
        groups: { images: 'Images', screenshots: 'Captures', files: 'Fichiers et PDF', media: 'Vidéo et audio', cards: 'Cartes et collages', qr: 'Codes QR' },
        quick: { editor: 'Éditeur', screenshot: 'Capture', compressor: 'Compresser', convert: 'Convertir' }
    },
    de: {
        all: 'Alle Tools', search: 'Tools suchen', cancel: 'Abbrechen', clear: 'Löschen', empty: 'Keine Treffer',
        navigate: 'Auswahl', open: 'Öffnen', close: 'Schließen',
        groups: { images: 'Bilder', screenshots: 'Screenshots', files: 'Dateien & PDF', media: 'Video & Audio', cards: 'Karten & Collagen', qr: 'QR-Codes' },
        quick: { editor: 'Fotoeditor', screenshot: 'Screenshot', compressor: 'Komprimieren', convert: 'Konvertieren' }
    },
    ja: {
        all: '全ツール', search: 'ツールを検索', cancel: 'キャンセル', clear: 'クリア', empty: '該当するツールがありません',
        navigate: '選択', open: '開く', close: '閉じる',
        groups: { images: '画像', screenshots: 'スクリーンショット', files: 'ファイルと PDF', media: '動画と音声', cards: 'カードとコラージュ', qr: 'QR コード' },
        quick: { editor: '画像編集', screenshot: '画面撮影', compressor: '圧縮', convert: '変換' }
    },
    hi: {
        all: 'सभी टूल', search: 'टूल खोजें', cancel: 'रद्द करें', clear: 'साफ़ करें', empty: 'कोई टूल नहीं मिला',
        navigate: 'चुनें', open: 'खोलें', close: 'बंद करें',
        groups: { images: 'फ़ोटो', screenshots: 'स्क्रीनशॉट', files: 'फ़ाइल और PDF', media: 'वीडियो और ऑडियो', cards: 'कार्ड और कोलाज', qr: 'QR कोड' },
        quick: { editor: 'फ़ोटो एडिटर', screenshot: 'स्क्रीनशॉट', compressor: 'कंप्रेस', convert: 'कन्वर्ट' }
    },
    ko: {
        all: '모든 도구', search: '도구 검색', cancel: '취소', clear: '지우기', empty: '검색 결과 없음',
        navigate: '이동', open: '열기', close: '닫기',
        groups: { images: '이미지', screenshots: '스크린샷', files: '파일 및 PDF', media: '동영상 및 오디오', cards: '카드 및 콜라주', qr: 'QR 코드' },
        quick: { editor: '사진 편집', screenshot: '스크린샷', compressor: '압축', convert: '변환' }
    },
    id: {
        all: 'Semua alat', search: 'Cari alat', cancel: 'Batal', clear: 'Hapus', empty: 'Alat tidak ditemukan',
        navigate: 'Pilih', open: 'Buka', close: 'Tutup',
        groups: { images: 'Gambar', screenshots: 'Tangkapan layar', files: 'File & PDF', media: 'Video & audio', cards: 'Kartu & kolase', qr: 'Kode QR' },
        quick: { editor: 'Editor foto', screenshot: 'Screenshot', compressor: 'Kompres', convert: 'Konversi' }
    },
    vn: {
        all: 'Mọi công cụ', search: 'Tìm công cụ', cancel: 'Hủy', clear: 'Xóa', empty: 'Không tìm thấy công cụ',
        navigate: 'Chọn', open: 'Mở', close: 'Đóng',
        groups: { images: 'Hình ảnh', screenshots: 'Ảnh màn hình', files: 'Tệp và PDF', media: 'Video và âm thanh', cards: 'Thiệp và ảnh ghép', qr: 'Mã QR' },
        quick: { editor: 'Sửa ảnh', screenshot: 'Chụp màn hình', compressor: 'Nén', convert: 'Chuyển đổi' }
    },
    uk: {
        all: 'Усі засоби', search: 'Пошук засобів', cancel: 'Скасувати', clear: 'Очистити', empty: 'Нічого не знайдено',
        navigate: 'Вибір', open: 'Відкрити', close: 'Закрити',
        groups: { images: 'Зображення', screenshots: 'Скриншоти', files: 'Файли та PDF', media: 'Відео та аудіо', cards: 'Листівки та колажі', qr: 'QR-коди' },
        quick: { editor: 'Редактор', screenshot: 'Скриншот', compressor: 'Стиснути', convert: 'Конвертувати' }
    },
    ru: {
        all: 'Инструменты', search: 'Поиск инструментов', cancel: 'Отмена', clear: 'Очистить', empty: 'Ничего не найдено',
        navigate: 'Выбор', open: 'Открыть', close: 'Закрыть',
        groups: { images: 'Изображения', screenshots: 'Скриншоты', files: 'Файлы и PDF', media: 'Видео и аудио', cards: 'Открытки и коллажи', qr: 'QR-коды' },
        quick: { editor: 'Редактор', screenshot: 'Скриншот', compressor: 'Сжать', convert: 'Конвертер' }
    }
};
