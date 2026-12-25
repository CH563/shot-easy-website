// The editor's print measurements are not a guarantee of acceptance.
// Official online applications may require the original camera file.
export const UK_ONLINE_ID = 'uk-online';
/** @type {Record<string, {url: string, en: string, ru: string}[]>} */
export const OFFICIAL_PHOTO_LINKS = {
  'us-passport': [
    { url: 'https://travel.state.gov/en/passports/apply/help/photos.html', en: 'US passport requirements', ru: 'Требования к паспорту США' },
    { url: 'https://travel.state.gov/en/passports/renew-replace/online/upload-digital-photo.html', en: 'US online passport renewal', ru: 'Онлайн-продление паспорта США' },
    { url: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html', en: 'US visa photo requirements', ru: 'Требования к визе США' },
  ],
  uk: [
    { url: 'https://www.gov.uk/photos-for-passports/photo-requirements', en: 'UK printed photo requirements', ru: 'Требования к печатному фото Великобритании' },
    { url: 'https://www.gov.uk/photos-for-passports', en: 'UK online photo requirements', ru: 'Требования к цифровому фото Великобритании' },
  ],
  canada: [
    { url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-passports/photos.html', en: 'Canada passport photo requirements', ru: 'Требования к фото на паспорт Канады' },
  ],
};
OFFICIAL_PHOTO_LINKS[UK_ONLINE_ID] = OFFICIAL_PHOTO_LINKS.uk;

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
