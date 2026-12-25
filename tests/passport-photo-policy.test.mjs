import test from 'node:test';
import assert from 'node:assert/strict';
import { UK_ONLINE_ID, OFFICIAL_PHOTO_LINKS, shouldAutoReplaceBackground, checkUkOnlinePhoto } from '../src/lib/passportPhotoPolicy.js';
import { ID_PRESETS, sheetLayout } from '../src/vendor/fizzdoc/engine/id-photo.ts';

test('US, Canada and UK presets keep the original background by default; others preserve automatic editing', () => {
  for (const id of ['us-passport', 'canada', 'uk', UK_ONLINE_ID]) assert.equal(shouldAutoReplaceBackground(id), false, id);
  for (const {id} of ID_PRESETS.filter(p => !['us-passport', 'canada', 'uk'].includes(p.id))) {
    assert.equal(shouldAutoReplaceBackground(id), true, id);
  }
});

test('UK print dimensions stay 35×45 mm at 300 DPI; online requirements do not weaken print layout', () => {
  const uk = ID_PRESETS.find(p => p.id === 'uk');
  assert.deepEqual([uk.widthMm, uk.heightMm, uk.widthPx, uk.heightPx], [35, 45, 413, 531]);
  assert.ok(sheetLayout(uk, 'a4').cells.every(([, , w, h]) => w === 413 && h === 531));
  assert.deepEqual(checkUkOnlinePhoto(413, 531, 80_000), { dimensions: false, fileSize: true });
  assert.deepEqual(checkUkOnlinePhoto(600, 750, 50_000), { dimensions: true, fileSize: true });
  assert.deepEqual(checkUkOnlinePhoto(599, 750, 10_000_000), { dimensions: false, fileSize: true });
  assert.deepEqual(checkUkOnlinePhoto(600, 749, 49_999), { dimensions: false, fileSize: false });
  assert.deepEqual(checkUkOnlinePhoto(600, 750, 10_000_001), { dimensions: true, fileSize: false });
});

test('official passport and visa URLs are present with labels for both languages', () => {
  for (const id of ['us-passport', 'canada', 'uk', UK_ONLINE_ID]) {
    const links = OFFICIAL_PHOTO_LINKS[id];
    assert.ok(links.length);
    for (const link of links) {
      assert.match(link.url, /^https:\/\/(travel\.state\.gov|www\.gov\.uk|www\.canada\.ca)\//);
      assert.ok(link.en && link.ru);
    }
  }
  assert.equal(OFFICIAL_PHOTO_LINKS['us-passport'].length, 3);
});

test('every guide card has an issuing-authority source, localized content and a matching preset if printable', async () => {
  const { PHOTO_GUIDE_CARDS } = await import('../src/lib/passportPhotoGuide.js');
  const ids = PHOTO_GUIDE_CARDS.map(card => card.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(new Set(ids), new Set([...ID_PRESETS.map(p => p.id), UK_ONLINE_ID, 'canada-online']));
  for (const card of PHOTO_GUIDE_CARDS) {
    assert.ok(card.size && card.en.title && card.ru.title && card.en.context && card.ru.context && card.en.note && card.ru.note, card.id);
    assert.ok(OFFICIAL_PHOTO_LINKS[card.id]?.length, card.id);
    for (const link of OFFICIAL_PHOTO_LINKS[card.id]) {
      assert.equal(new URL(link.url).protocol, 'https:');
      assert.ok(link.en && link.ru, card.id);
    }
    const preset = ID_PRESETS.find(p => p.id === card.id);
    if (preset && !['us-passport', 'australia'].includes(card.id)) {
      assert.equal(card.size, `${preset.widthMm} × ${preset.heightMm}`, card.id);
    }
  }
  assert.equal(PHOTO_GUIDE_CARDS.find(card => card.id === 'canada-online').referenceOnly, true);
});
