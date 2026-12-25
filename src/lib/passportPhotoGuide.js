// Official dimension references are separate from the editor's print layouts.
// Each record is a concrete application context, not a universal country rule.
export const PHOTO_GUIDE_CARDS = [
  {
    id: 'russia', code: 'RU', size: '35 × 45',
    en: { title: 'Russia', context: 'Domestic passport', head: 'Face oval: 70–80% of photo; leave about 5 mm above head', background: 'Plain white', note: 'Travel passports use separate consular instructions; the framing can differ.' },
    ru: { title: 'Россия', context: 'Внутренний паспорт', head: 'Овал лица: 70–80% фото; сверху около 5 мм', background: 'Однотонный белый', note: 'Для загранпаспорта действуют отдельные консульские требования; пропорции могут отличаться.' },
  },
  {
    id: 'uk-schengen', code: 'EU', size: '35 × 45',
    en: { title: 'Schengen area', context: 'Short-stay visa (type C)', head: 'Face: 70–80% of photo', background: 'Plain light; white for the linked Polish visa rules', note: 'Check the rules of the consulate handling your application.' },
    ru: { title: 'Шенгенская зона', context: 'Краткосрочная виза (тип C)', head: 'Лицо: 70–80% фото', background: 'Однотонный светлый; белый по правилам визы Польши', note: 'Уточните требования консульства, в которое подаёте заявление.' },
  },
  {
    id: 'us-passport', code: 'US', size: '2 × 2', unit: 'in',
    en: { title: 'United States', context: 'Passport / visa · printed photo', extra: '≈ 51 × 51 mm', head: '25–35 mm (1–1⅜ in)', background: 'Real white or off-white', note: 'Do not alter the photo or replace its background. Online passport renewal and visa uploads have separate requirements.', caution: true },
    ru: { title: 'США', context: 'Паспорт / виза · печатное фото', extra: '≈ 51 × 51 мм', head: '25–35 мм (1–1⅜ дюйма)', background: 'Настоящий белый или почти белый', note: 'Не обрабатывайте фото и не заменяйте фон. Для онлайн-продления паспорта и загрузки фото на визу есть отдельные правила.', caution: true },
  },
  {
    id: 'uk', code: 'UK', size: '35 × 45',
    en: { title: 'United Kingdom', context: 'Passport · paper application', head: '29–34 mm', background: 'Plain cream or light grey', note: 'Provide two matching, unaltered photos printed to a professional standard; do not cut down a larger photo.', caution: true },
    ru: { title: 'Великобритания', context: 'Паспорт · бумажная подача', head: '29–34 мм', background: 'Однотонный кремовый или светло-серый', note: 'Два одинаковых необработанных фото профессионального качества печати; не вырезайте их из более крупного снимка.', caution: true },
  },
  {
    id: 'uk-online', code: 'UK', size: '≥ 600 × 750', unit: 'px',
    en: { title: 'United Kingdom', context: 'Passport · online application', extra: '50 KB–10 MB', head: 'Include head, shoulders and upper body', background: 'Plain light-coloured', note: 'Use the original photo without computer edits. Do not crop a self-taken photo; the application crops it. The tool checks dimensions and file size only.', caution: true },
    ru: { title: 'Великобритания', context: 'Паспорт · онлайн-подача', extra: '50 КБ–10 МБ', head: 'В кадре голова, плечи и верхняя часть туловища', background: 'Однотонный светлый', note: 'Используйте исходный снимок без обработки. Самостоятельно сделанное фото не обрезайте: это выполнит система подачи. Инструмент проверяет только размеры и объём файла.', caution: true },
  },
  {
    id: 'ukraine', code: 'UA', size: '35 × 45',
    en: { title: 'Ukraine', context: '1994-format passport booklet', head: 'Photo must reflect current age', note: 'Two photos to update the booklet at age 25 or 45. This is not the general rule for new ID cards or travel passports.' },
    ru: { title: 'Украина', context: 'Паспорт-книжечка образца 1994 г.', head: 'Фото должно соответствовать текущему возрасту', note: 'Два фото для вклеивания в 25 или 45 лет. Это не общие требования для новых ID-карт или загранпаспортов.' },
  },
  {
    id: 'canada', code: 'CA', size: '50 × 70',
    en: { title: 'Canada', context: 'Passport · paper application', head: '31–36 mm', background: 'Plain white or light-coloured', note: 'Use two unaltered photos taken by a commercial photographer and professionally printed.', caution: true },
    ru: { title: 'Канада', context: 'Паспорт · бумажная подача', head: '31–36 мм', background: 'Однотонный белый или светлый', note: 'Два необработанных фото от профессионального фотографа с профессиональной печатью.', caution: true },
  },
  {
    id: 'canada-online', code: 'CA', size: '≥ 1200 × 1800', unit: 'px', referenceOnly: true,
    en: { title: 'Canada', context: 'Passport · online renewal only', extra: 'Max. 3000 × 4500 px · JPEG, 200 KB–5 MB', head: '45–50% of photo height (portrait 2:3)', background: 'Plain white or light-coloured', note: 'Use the unchanged camera file from a commercial photographer and supply photographer details. This is not the print preset.', caution: true },
    ru: { title: 'Канада', context: 'Паспорт · только онлайн-продление', extra: 'Макс. 3000 × 4500 пикс. · JPEG, 200 КБ–5 МБ', head: '45–50% высоты фото (вертикальный кадр 2:3)', background: 'Однотонный белый или светлый', note: 'Нужен исходный файл от профессионального фотографа и его данные. Это не шаблон для печати.', caution: true },
  },
  {
    id: 'china', code: 'CN', size: '33 × 48',
    en: { title: 'China', context: 'Passport / travel document', head: '28–33 mm; 3–5 mm above head', background: 'White', note: 'Use a recent, unaltered photo. Confirm the requirements of your consulate or passport office.', caution: true },
    ru: { title: 'Китай', context: 'Паспорт / проездной документ', head: '28–33 мм; 3–5 мм над головой', background: 'Белый', note: 'Используйте недавнее необработанное фото. Уточните требования вашего консульства или паспортной службы.', caution: true },
  },
  {
    id: 'india-passport', code: 'IN', size: '35 × 45',
    en: { title: 'India', context: 'Passport · printed photo for children under 4', head: 'Follow Passport Seva framing rules', background: 'White', note: 'This size applies to the specified domestic child application. Separate official guidelines specify 630 × 810 px for digital photos and 2 × 2 in for overseas applications; check your application route.' },
    ru: { title: 'Индия', context: 'Паспорт · печатное фото для детей до 4 лет', head: 'По правилам кадрирования Passport Seva', background: 'Белый', note: 'Этот размер относится к указанной детской заявке в Индии. Отдельные правила предусматривают 630 × 810 пикс. для цифровых фото и 2 × 2 дюйма для заявок за рубежом; проверьте способ подачи.' },
  },
  {
    id: 'japan', code: 'JP', size: '35 × 45',
    en: { title: 'Japan', context: 'Passport · printed photo', head: '34 ± 2 mm', background: 'Plain, white recommended', note: 'Check the Ministry of Foreign Affairs examples for framing and photo quality.' },
    ru: { title: 'Япония', context: 'Паспорт · печатное фото', head: '34 ± 2 мм', background: 'Однотонный, рекомендуется белый', note: 'Сверьте кадрирование и качество с примерами МИД Японии.' },
  },
  {
    id: 'korea', code: 'KR', size: '35 × 45',
    en: { title: 'South Korea', context: 'Passport · printed photo', head: '32–36 mm', background: 'White', note: 'Online renewal recommends 413 × 531 px. Digitally altered photos, including replaced backgrounds, are not accepted.', caution: true },
    ru: { title: 'Южная Корея', context: 'Паспорт · печатное фото', head: '32–36 мм', background: 'Белый', note: 'Для онлайн-продления рекомендуется 413 × 531 пикс. Обработанные фото, в том числе с заменённым фоном, не принимаются.', caution: true },
  },
  {
    id: 'australia', code: 'AU', size: '35–40 × 45–50',
    en: { title: 'Australia', context: 'Passport · printed photo', head: '32–36 mm', background: 'White or light grey', note: 'The 35 × 45 mm editor preset is within the accepted range. Use an unedited, dye-sublimation print on glossy photo paper; the Passport Office recommends photo providers.', caution: true },
    ru: { title: 'Австралия', context: 'Паспорт · печатное фото', head: '32–36 мм', background: 'Белый или светло-серый', note: 'Шаблон 35 × 45 мм входит в допустимый диапазон. Нужен необработанный снимок с сублимационной печатью на глянцевой фотобумаге; паспортная служба рекомендует фотоателье.', caution: true },
  },
  {
    id: 'turkey', code: 'TR', size: '50 × 60',
    en: { title: 'Türkiye', context: 'Passport · biometric photo', head: 'Full face visible, looking straight ahead', background: 'Plain white', note: 'Do not trim the print to 35 × 45 mm. Use the official biometric photo examples.' },
    ru: { title: 'Турция', context: 'Паспорт · биометрическое фото', head: 'Лицо полностью видно, взгляд прямо', background: 'Однотонный белый', note: 'Не обрезайте фото до 35 × 45 мм. Сверьтесь с официальными примерами биометрических фото.' },
  },
  {
    id: 'brazil', code: 'BR', size: '50 × 70',
    en: { title: 'Brazil', context: 'Passport · children under 5 (domestic application)', head: 'Recent, recognisable face, unobstructed', background: 'White', note: 'For applicants aged 5 or older, the Federal Police take the photograph at the appointment. Check separate rules for consular applications.' },
    ru: { title: 'Бразилия', context: 'Паспорт · дети до 5 лет (подача внутри страны)', head: 'Недавний снимок, лицо открыто и узнаваемо', background: 'Белый', note: 'Заявителей от 5 лет фотографируют на приёме в Федеральной полиции. Для консульских заявок уточните отдельные правила.' },
  },
];
