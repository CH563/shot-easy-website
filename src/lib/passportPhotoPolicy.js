// The editor's print measurements are not a guarantee of acceptance.
// Official online applications may require the original camera file.
export const UK_ONLINE_ID = 'uk-online';
/** @type {Record<string, {url: string, en: string, ru: string}[]>} */
export const OFFICIAL_PHOTO_LINKS = {
  russia: [
    { url: 'https://mfc44.ru/services/elektronnye-uslugi/docs/MVD_Vidach_zamena_pasporta_RF.pdf#page=6', en: 'Russian MFC domestic passport guide (PDF)', ru: 'МФЦ: фото на внутренний паспорт (PDF)' },
    { url: 'https://kirkenes.mid.ru/upload/iblock/16d/16dc44081f9332682656c0f4dc9dd9a3.pdf', en: 'Russian consulate: travel passport photos (PDF)', ru: 'Консульство РФ: фото на загранпаспорт (PDF)' },
  ],
  'uk-schengen': [
    { url: 'https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/applying-schengen-visa_en', en: 'European Commission: Schengen visa', ru: 'Еврокомиссия: шенгенская виза' },
    { url: 'https://www.gov.pl/web/netherlands/c-type-schengen-visa', en: 'Polish MFA: photo dimensions (Schengen visa)', ru: 'МИД Польши: размеры фото на визу' },
  ],
  'us-passport': [
    { url: 'https://travel.state.gov/en/passports/apply/help/photos.html', en: 'US passport requirements', ru: 'Требования к паспорту США' },
    { url: 'https://travel.state.gov/en/passports/renew-replace/online/upload-digital-photo.html', en: 'US online passport renewal', ru: 'Онлайн-продление паспорта США' },
    { url: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html', en: 'US visa photo requirements', ru: 'Требования к визе США' },
  ],
  uk: [
    { url: 'https://www.gov.uk/photos-for-passports/photo-requirements', en: 'UK printed photo requirements', ru: 'Требования к печатному фото Великобритании' },
    { url: 'https://www.gov.uk/photos-for-passports', en: 'UK online photo requirements', ru: 'Требования к цифровому фото Великобритании' },
  ],
  ukraine: [
    { url: 'https://dmsu.gov.ua/poslugi/pasport-gromadyanina-ukrajni/vkleyuvannya-fotografij-do-pasporta-gromadyanina-ukrajni-pri-dosyagnenni-25-ta-45-richnogo-viku.html', en: 'Ukraine State Migration Service: passport booklet', ru: 'ГМС Украины: фото в паспорт-книжечку' },
  ],
  canada: [
    { url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-passports/photos.html', en: 'Canada passport photo requirements', ru: 'Требования к фото на паспорт Канады' },
  ],
  china: [
    { url: 'https://kh.china-embassy.gov.cn/lsfws/lingshifuwu2/lingshizhengjian1/202407/t20240718_11455858.htm', en: 'Chinese embassy: passport / travel document photos', ru: 'Посольство Китая: фото на паспорт' },
  ],
  'india-passport': [
    { url: 'https://portal1.passportindia.gov.in/AppOnlineProject/pdf/steps_to_apply_for_passport_services.pdf#page=21', en: 'Passport Seva: application instructions (PDF)', ru: 'Passport Seva: порядок подачи (PDF)' },
    { url: 'https://mportal.passportindia.gov.in/pdf/Guidelines_for_ICAO_Compliant_Photographs_for_Passport_Applications.pdf', en: 'Passport Seva: digital photo guidelines (PDF)', ru: 'Passport Seva: цифровые фото (PDF)' },
    { url: 'https://embassy6.passportindia.gov.in/AppMissionUIProject/pdf/GPSP_PhotoGraph_SOP.pdf', en: 'Passport Seva: overseas photo requirements (PDF)', ru: 'Passport Seva: требования за рубежом (PDF)' },
  ],
  japan: [
    { url: 'https://www.mofa.go.jp/mofaj/toko/passport/pass_2.html', en: 'Japan Ministry of Foreign Affairs: passport photos', ru: 'МИД Японии: фото на паспорт' },
    { url: 'https://www.mofa.go.jp/mofaj/toko/passport/ic_photo.html', en: 'Japan MFA: photo specification and examples', ru: 'МИД Японии: требования и примеры' },
  ],
  korea: [
    { url: 'https://passport.go.kr/home/kor/contents.do?menuPos=32', en: 'Korea Ministry of Foreign Affairs: passport photos', ru: 'МИД Республики Корея: фото на паспорт' },
    { url: 'https://passport.go.kr/home/kor/contents.do?menuPos=12', en: 'Korea MFA: online renewal photo file', ru: 'МИД Республики Корея: онлайн-продление' },
  ],
  australia: [
    { url: 'https://www.passports.gov.au/PhotoGuidelines', en: 'Australian Passport Office: photo guidelines', ru: 'Паспортная служба Австралии: требования' },
  ],
  turkey: [
    { url: 'https://www.nvi.gov.tr/sss-pasaport-hizmetleri', en: 'Türkiye NVI: passport photo FAQ', ru: 'NVI Турции: вопросы о фото на паспорт' },
    { url: 'https://www.nvi.gov.tr/istanbul/biyometrik-fotograf-nasil-olmalidir?v=1.0.23', en: 'Türkiye NVI: biometric photo requirements', ru: 'NVI Турции: биометрические фото' },
  ],
  brazil: [
    { url: 'https://www.gov.br/pf/pt-br/assuntos/passaporte/ajuda/duvidas_/documentacao/documentacao-fotografia-5x7-o-que-preciso', en: 'Brazil Federal Police: 5 × 7 cm photo for children', ru: 'Федеральная полиция Бразилии: детское фото 5 × 7 см' },
  ],
};
OFFICIAL_PHOTO_LINKS[UK_ONLINE_ID] = OFFICIAL_PHOTO_LINKS.uk;
OFFICIAL_PHOTO_LINKS['canada-online'] = OFFICIAL_PHOTO_LINKS.canada;

export function shouldAutoReplaceBackground(presetId) {
  return !['us-passport', 'uk', UK_ONLINE_ID, 'canada'].includes(presetId);
}

// GOV.UK states at least 600 × 750 pixels and 50 KB–10 MB.
// This only checks the supplied file's measurable properties, not its authenticity,
// colour, pose, age, or suitability for a specific application.
export function checkUkOnlinePhoto(width, height, size) {
  return {
    dimensions: width >= 600 && height >= 750,
    fileSize: size >= 50_000 && size <= 10_000_000,
  };
}
