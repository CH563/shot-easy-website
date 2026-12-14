import en from './en/pdf-split.js';
import fr from './fr/pdf-split.js';
import ru from './ru/pdf-split.js';
import uk from './uk/pdf-split.js';
import zh from './zh-CN/pdf-split.js';

// Locales without a standalone PDF splitter dictionary share the translated
// PDF controls from the tool catalog. Only the splitter-specific copy lives here.
const pages = {
    en, fr, ru, uk, 'zh-CN': zh,
    'en-in': {
        ...en,
        title: 'Split PDF Online Free – Extract Selected Pages | ShotEasy',
        keywords: 'split PDF online free, extract selected PDF pages, split PDF by page count, PDF splitter',
        description: 'Save selected PDF pages or split a document into sets of 2, 5 or more pages. Download the files in a ZIP. Your browser processes the PDF without uploading it.',
        h1: 'Split PDF pages online',
        tip: 'Save a page range as one PDF or choose how many pages go in each file. Download the files in one ZIP without uploading your PDF.',
    },
    de: {
        title: 'PDF teilen und einzelne Seiten extrahieren | ShotEasy',
        description: 'Seiten als eigene PDF speichern oder das Dokument nach einer festen Seitenzahl aufteilen. Alle Dateien als ZIP herunterladen, direkt im Browser ohne Upload.',
        keywords: 'PDF teilen, PDF Seiten extrahieren, PDF nach Seitenzahl aufteilen, PDF trennen',
        h1: 'PDF teilen und Seiten extrahieren',
        tip: 'Seiten auswählen oder die Seitenzahl pro Datei festlegen und alle PDFs als ZIP speichern. Die Datei bleibt auf deinem Gerät.',
        extractHeading: 'Ausgewählte Seiten als PDF speichern',
        extractGuide: 'Gib 1-3, 5 ein, um die ersten drei Seiten und Seite 5 als eine neue PDF zu speichern.',
        splitHeading: 'PDF nach Seitenzahl aufteilen',
        splitGuide: 'Wähle 2 Seiten pro Datei. Bei fünf Seiten enthält das ZIP drei PDFs mit den Seiten 1–2, 3–4 und 5.',
        faqTitle: 'Häufige Fragen zum Teilen von PDFs',
        faq: [
            { question: 'Wie speichere ich jede Seite einzeln?', answer: 'Wähle 1 Seite pro Datei und lade das ZIP herunter. Jeder Dateiname enthält die Seitenzahl.' },
            { question: 'Kann ich eine geschützte PDF teilen?', answer: 'Entsperre sie zuerst mit dem richtigen Passwort. Wähle dann die entsperrte Kopie aus.' },
        ],
        ui: {
            extractTab: 'Seiten wählen', everyPageTab: 'Aufteilen', splitEveryButton: 'PDF teilen',
            addFileDesc: 'Eine PDF auswählen.', rangesHint: 'Ab Seite 1 zählen. Doppelte Seiten werden übersprungen, die Reihenfolge bleibt erhalten.',
            everyPageDesc: 'Eine PDF pro Seite im ZIP.', splitReady: 'Deine PDF ist fertig.', splitSize: 'Dateigröße',
        }
    },
    es: {
        title: 'Dividir PDF y extraer páginas online gratis | ShotEasy',
        description: 'Extrae las páginas que quieras o divide el PDF cada cierto número de páginas. Descarga los archivos en un ZIP sin subir el documento a un servidor.',
        keywords: 'dividir PDF, extraer páginas de PDF, separar PDF por páginas, dividir PDF en partes',
        h1: 'Dividir PDF y extraer páginas',
        tip: 'Guarda una selección en un PDF o elige cuántas páginas tendrá cada archivo y descarga el ZIP. El documento se procesa en tu navegador.',
        extractHeading: 'Extraer páginas en un solo PDF',
        extractGuide: 'Escribe 1-3, 5 para guardar las primeras tres páginas y la quinta en un nuevo PDF.',
        splitHeading: 'Dividir el PDF por número de páginas',
        splitGuide: 'Elige 2 páginas por archivo. Para un PDF de cinco páginas, el ZIP incluirá tres documentos con las páginas 1–2, 3–4 y 5.',
        faqTitle: 'Preguntas sobre la división de PDF',
        faq: [
            { question: '¿Cómo guardo cada página por separado?', answer: 'Elige 1 página por archivo y descarga el ZIP. El nombre de cada PDF incluye el número de página.' },
            { question: '¿Puedo dividir un PDF protegido?', answer: 'Desbloquéalo primero con la contraseña correcta y selecciona la copia desbloqueada.' },
        ],
        ui: {
            extractTab: 'Extraer', everyPageTab: 'Por grupos', splitEveryButton: 'Dividir PDF',
            addFileDesc: 'Selecciona un solo PDF.', rangesHint: 'La primera página es la 1. Se conserva el orden original y se omiten los duplicados.',
            everyPageDesc: 'El ZIP incluirá un PDF por página.', splitReady: 'Tu PDF está listo.', splitSize: 'Tamaño del archivo',
        }
    },
    'pt-br': {
        title: 'Dividir PDF e extrair páginas online grátis | ShotEasy',
        description: 'Extraia páginas do PDF ou divida o documento em partes com o número de páginas que escolher. Baixe os arquivos em um ZIP sem enviar o PDF ao servidor.',
        keywords: 'dividir PDF, extrair páginas do PDF, separar páginas de PDF, dividir PDF em partes',
        h1: 'Dividir PDF e extrair páginas',
        tip: 'Escolha as páginas de um novo PDF ou defina quantas páginas cada arquivo terá e baixe o ZIP. Tudo acontece no seu navegador.',
        extractHeading: 'Extrair páginas para um novo PDF',
        extractGuide: 'Digite 1-3, 5 para salvar as três primeiras páginas e a quinta em um único PDF.',
        splitHeading: 'Dividir o PDF por número de páginas',
        splitGuide: 'Escolha 2 páginas por arquivo. Para um documento de cinco páginas, o ZIP terá três PDFs com as páginas 1–2, 3–4 e 5.',
        faqTitle: 'Dúvidas sobre como dividir PDF',
        faq: [
            { question: 'Como salvar cada página separadamente?', answer: 'Escolha 1 página por arquivo e baixe o ZIP. O nome de cada PDF inclui o número da página.' },
            { question: 'Posso dividir um PDF protegido por senha?', answer: 'Primeiro desbloqueie o PDF com a senha correta e selecione a cópia desbloqueada.' },
        ],
        ui: {
            extractTab: 'Extrair', everyPageTab: 'Por grupos', splitEveryButton: 'Dividir PDF',
            addFileDesc: 'Selecione um PDF por vez.', rangesHint: 'A contagem começa em 1. As páginas seguem a ordem original, sem repetições.',
            everyPageDesc: 'O ZIP terá um PDF por página.', splitReady: 'Seu PDF está pronto.', splitSize: 'Tamanho do arquivo',
        }
    },
    ja: {
        title: 'PDFを分割・ページを抽出｜指定ページ数ごとに保存 | ShotEasy',
        description: 'PDFの必要なページを抽出して1つにまとめるか、指定したページ数ごとに分割してZIPで一括ダウンロード。ブラウザ内で処理するため、ファイルのアップロードは不要です。',
        keywords: 'PDF 分割, PDF ページ抽出, PDF 1ページずつ保存, PDF ページ数で分割',
        h1: 'PDFの分割とページ抽出',
        tip: '指定したページを1つのPDFに保存するか、ページ数ごとに分割してZIPで保存できます。処理はブラウザ内で完結します。',
        extractHeading: '指定したページだけを抽出',
        extractGuide: '「1-3, 5」と入力すると、最初の3ページと5ページ目が1つのPDFにまとまります。',
        splitHeading: '指定ページ数ごとに分割',
        splitGuide: '5ページのPDFを2ページずつに分割すると、1〜2ページ、3〜4ページ、5ページの3ファイルがZIPに保存されます。',
        faqTitle: 'PDF分割のよくある質問',
        faq: [
            { question: '1ページずつ保存するには？', answer: '1ファイルあたりのページ数を1にしてZIPをダウンロードします。各PDFのファイル名に元のページ番号が入ります。' },
            { question: 'パスワード付きのPDFも分割できますか？', answer: '正しいパスワードで保護を解除してから、解除したPDFを選択してください。' },
        ],
        ui: {
            extractTab: 'ページを抽出', everyPageTab: 'ページ数で分割', splitEveryButton: 'PDFを分割',
            addFileDesc: 'PDFを1つ選択してください。', rangesHint: 'ページ番号は1から始まります。重複を除き、元の順番で保存します。',
            everyPageDesc: '1ページごとに別のPDFとしてZIPに保存します。', splitReady: 'PDFを作成しました。', splitSize: 'ファイルサイズ',
        }
    },
    ko: {
        title: 'PDF 분할 및 페이지 추출 – 원하는 쪽수로 나누기 | ShotEasy',
        description: '필요한 페이지만 PDF로 추출하거나 정해진 페이지 수만큼 PDF를 나눠 ZIP으로 다운로드하세요. 파일을 서버에 올리지 않고 브라우저에서 처리합니다.',
        keywords: 'PDF 분할, PDF 페이지 추출, PDF 나누기, PDF 한 페이지씩 저장',
        h1: 'PDF 분할 및 페이지 추출',
        tip: '선택한 페이지를 PDF 하나로 저장하거나 일정한 쪽수로 나눠 ZIP으로 받으세요. 모든 작업은 브라우저에서 처리됩니다.',
        extractHeading: '선택한 페이지를 PDF 하나로 저장하기',
        extractGuide: '1-3, 5를 입력하면 1쪽부터 3쪽까지와 5쪽을 PDF 하나로 저장할 수 있습니다.',
        splitHeading: '페이지 수를 지정해 나누기',
        splitGuide: '5쪽짜리 문서에서 파일당 페이지 수를 2로 설정하면 1~2쪽, 3~4쪽, 5쪽으로 나뉜 PDF 3개를 ZIP으로 받을 수 있습니다.',
        faqTitle: 'PDF 분할 관련 자주 묻는 질문',
        faq: [
            { question: '페이지를 한 장씩 저장하려면 어떻게 하나요?', answer: '파일당 페이지 수를 1로 설정하고 ZIP을 다운로드하세요. 각 PDF의 파일 이름에 원본 페이지 번호가 표시됩니다.' },
            { question: '암호가 걸린 PDF도 나눌 수 있나요?', answer: '먼저 올바른 암호로 보호를 해제한 다음 해제된 PDF를 선택하세요.' },
        ],
        ui: {
            extractTab: '페이지 추출', everyPageTab: '쪽수로 분할', splitEveryButton: 'PDF 분할',
            addFileDesc: 'PDF를 하나 선택하세요.', rangesHint: '페이지 번호는 1부터 시작합니다. 중복은 제외하고 원래 순서대로 저장합니다.',
            everyPageDesc: '각 페이지를 별도 PDF로 만들어 ZIP으로 저장합니다.', splitReady: 'PDF가 준비되었습니다.', splitSize: '파일 크기',
        },
    },
    id: {
        title: 'Pisah PDF dan Ekstrak Halaman Online Gratis | ShotEasy',
        description: 'Ambil halaman tertentu atau pisahkan PDF tiap beberapa halaman. Unduh semua berkas dalam satu ZIP. Proses berjalan di browser tanpa unggah ke server.',
        keywords: 'pisah PDF, ekstrak halaman PDF, pisahkan PDF per halaman, potong PDF',
        h1: 'Pisah PDF dan ekstrak halaman',
        tip: 'Simpan halaman pilihan sebagai satu PDF atau tentukan jumlah halaman tiap berkas dan unduh ZIP. Dokumen tetap di perangkat Anda.',
        extractHeading: 'Ambil halaman tertentu dari PDF',
        extractGuide: 'Ketik 1-3, 5 untuk menyimpan tiga halaman pertama dan halaman kelima dalam satu PDF baru.',
        splitHeading: 'Pisah PDF berdasarkan jumlah halaman',
        splitGuide: 'Pilih 2 halaman per berkas. Dokumen lima halaman akan menjadi tiga PDF berisi halaman 1–2, 3–4, dan 5 dalam satu ZIP.',
        faqTitle: 'Pertanyaan tentang pemisahan PDF',
        faq: [
            { question: 'Bagaimana cara menyimpan tiap halaman secara terpisah?', answer: 'Pilih 1 halaman per berkas lalu unduh ZIP. Nama setiap PDF memuat nomor halaman asli.' },
            { question: 'Bisakah saya memisahkan PDF dengan kata sandi?', answer: 'Buka kunci PDF dengan kata sandi yang benar terlebih dahulu, lalu pilih salinan yang sudah tidak terkunci.' },
        ],
        ui: {
            extractTab: 'Ekstrak', everyPageTab: 'Per kelompok', splitEveryButton: 'Pisah PDF',
            addFileDesc: 'Pilih satu berkas PDF.', rangesHint: 'Nomor halaman dimulai dari 1. Urutan asli dipertahankan dan duplikat diabaikan.',
            everyPageDesc: 'Setiap halaman menjadi PDF terpisah dalam satu ZIP.', splitReady: 'PDF siap diunduh.', splitSize: 'Ukuran berkas',
        }
    },
    vn: {
        title: 'Tách PDF và trích xuất trang trực tuyến miễn phí | ShotEasy',
        description: 'Trích xuất các trang đã chọn hoặc chia PDF theo số trang mỗi tệp. Tải các tệp trong một gói ZIP. Xử lý ngay trên trình duyệt, không tải lên máy chủ.',
        keywords: 'tách PDF, trích xuất trang PDF, chia PDF theo số trang, cắt PDF',
        h1: 'Tách PDF và trích xuất trang',
        tip: 'Lưu các trang đã chọn vào một PDF hoặc chia theo số trang rồi tải về dưới dạng ZIP. Tệp luôn ở trên thiết bị của bạn.',
        extractHeading: 'Trích xuất trang thành một PDF mới',
        extractGuide: 'Nhập 1-3, 5 để lưu ba trang đầu và trang thứ năm vào cùng một PDF.',
        splitHeading: 'Tách PDF theo số trang mỗi tệp',
        splitGuide: 'Chọn 2 trang mỗi tệp. Với tài liệu năm trang, bạn sẽ nhận được tệp ZIP chứa ba PDF gồm các trang 1–2, 3–4 và 5.',
        faqTitle: 'Câu hỏi thường gặp về tách PDF',
        faq: [
            { question: 'Làm sao để lưu riêng từng trang?', answer: 'Chọn 1 trang mỗi tệp và tải ZIP về. Tên mỗi PDF có số trang tương ứng trong tài liệu gốc.' },
            { question: 'Có tách được PDF có mật khẩu không?', answer: 'Hãy mở khóa bằng đúng mật khẩu trước, sau đó chọn bản PDF đã mở khóa.' },
        ],
        ui: {
            extractTab: 'Trích trang', everyPageTab: 'Theo nhóm', splitEveryButton: 'Tách PDF',
            addFileDesc: 'Chọn một tệp PDF.', rangesHint: 'Số trang bắt đầu từ 1. Các trang giữ nguyên thứ tự và chỉ xuất hiện một lần.',
            everyPageDesc: 'Mỗi trang sẽ là một PDF riêng trong tệp ZIP.', splitReady: 'PDF đã sẵn sàng.', splitSize: 'Dung lượng tệp',
        }
    },
    hi: {
        title: 'PDF बाँटें और चुने हुए पेज अलग करें | ShotEasy',
        description: 'चुने हुए पेज एक PDF में निकालें या हर कुछ पेज की अलग PDF बनाकर ZIP डाउनलोड करें। फ़ाइल सर्वर पर अपलोड किए बिना ब्राउज़र में काम करें।',
        keywords: 'PDF बाँटें, PDF से पेज निकालें, PDF स्प्लिट करें, PDF के पेज अलग करें',
        h1: 'PDF बाँटें और पेज अलग करें',
        tip: 'चुने हुए पेज एक PDF में सेव करें या हर फ़ाइल में पेज की संख्या तय करके ZIP डाउनलोड करें। आपकी फ़ाइल डिवाइस पर ही रहती है।',
        extractHeading: 'चुने हुए पेज की नई PDF बनाएँ',
        extractGuide: 'पहले तीन पेज और पाँचवें पेज को एक PDF में सेव करने के लिए 1-3, 5 लिखें।',
        splitHeading: 'पेज की संख्या के हिसाब से PDF बाँटें',
        splitGuide: 'हर फ़ाइल के लिए 2 पेज चुनें। पाँच पेज के दस्तावेज़ से तीन PDF बनेंगी जिनमें पेज 1–2, 3–4 और 5 होंगे। सभी फ़ाइलें एक ZIP में मिलेंगी।',
        faqTitle: 'PDF बाँटने से जुड़े सवाल',
        faq: [
            { question: 'हर पेज अलग फ़ाइल में कैसे सेव करूँ?', answer: 'हर फ़ाइल के लिए 1 पेज चुनें और ZIP डाउनलोड करें। हर PDF के नाम में उसका मूल पेज नंबर होगा।' },
            { question: 'क्या पासवर्ड वाली PDF बाँट सकते हैं?', answer: 'पहले सही पासवर्ड से PDF अनलॉक करें और फिर अनलॉक की गई कॉपी चुनें।' },
        ],
        ui: {
            extractTab: 'पेज निकालें', everyPageTab: 'समूह बनाएँ', splitEveryButton: 'PDF बाँटें',
            addFileDesc: 'एक PDF चुनें।', rangesHint: 'पेज नंबर 1 से शुरू होते हैं। पेज मूल क्रम में रहते हैं और दोहराए गए नंबर एक ही बार गिने जाते हैं।',
            everyPageDesc: 'हर पेज की अलग PDF एक ZIP में मिलेगी।', splitReady: 'PDF तैयार है।', splitSize: 'फ़ाइल का आकार',
        }
    },
};

export function getPdfSplitCopy(locale = 'en') {
    return pages[locale] ?? en;
}
