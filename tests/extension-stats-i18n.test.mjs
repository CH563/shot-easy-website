import assert from 'node:assert/strict';
import test from 'node:test';
import { CONFIG, LANGUAGES_CODE } from '../src/lib/config.js';
import { formatExtensionStats } from '../src/i18n/extensionStats.js';

const sample = { users: 2000, score: 4.75, ratings: 5, approximate: true };

test('the approximate marker applies only to users, and only Firefox reports daily users', () => {
    assert.deepEqual(formatExtensionStats('en', 'Chrome', sample), {
        users: '≈2,000 users', ratings: '5 ratings', score: '4.8',
    });
    const firefox = { users: 354, score: 5, ratings: 1, approximate: false };
    assert.deepEqual(formatExtensionStats('en', 'Firefox', firefox), {
        users: '354 daily users', ratings: '1 rating', score: '5.0',
    });
    assert.deepEqual(formatExtensionStats('zh-CN', 'Firefox', firefox), {
        users: '日均 354 位用户', ratings: '1 次评分', score: '5.0',
    });
    assert.deepEqual(formatExtensionStats('en', 'Edge', { users: 1, ratings: 0, score: null }), {
        users: '1 user', ratings: '0 ratings', score: '',
    });
});

test('counts use local grouping, decimal separators and plural forms', () => {
    assert.deepEqual(formatExtensionStats('de', 'Chrome', sample), {
        users: '≈2.000 Nutzer', ratings: '5 Bewertungen', score: '4,8',
    });
    assert.deepEqual(formatExtensionStats('vn', 'Firefox', sample), {
        users: '≈2.000 người dùng/ngày', ratings: '5 lượt đánh giá', score: '4,8',
    });
    assert.equal(formatExtensionStats('en-in', 'Edge', { ...sample, users: 1234567 }).users, '≈12,34,567 users');
    const ratings = locale => [1, 2, 5, 11, 21].map(n => formatExtensionStats(locale, 'Edge', { ...sample, ratings: n }).ratings);
    assert.deepEqual(ratings('uk'), ['1 оцінка', '2 оцінки', '5 оцінок', '11 оцінок', '21 оцінка']);
    assert.deepEqual(ratings('ru'), ['1 оценка', '2 оценки', '5 оценок', '11 оценок', '21 оценка']);
});

test('every locale has distinct daily labels and keeps missing scores blank', () => {
    for (const locale of CONFIG.locals) {
        const number = new Intl.NumberFormat(LANGUAGES_CODE[locale]);
        const store = formatExtensionStats(locale, 'Chrome', sample);
        assert.ok(store.users.includes('≈' + number.format(sample.users)), locale);
        assert.ok(store.ratings.includes(number.format(sample.ratings)), locale);
        assert.equal(store.score, number.format(4.8), locale);
        assert.deepEqual(formatExtensionStats(locale, 'Edge', sample), store);
        assert.notEqual(formatExtensionStats(locale, 'Firefox', sample).users, store.users);
        if (!locale.startsWith('en')) assert.doesNotMatch(store.users, / users?$/);
        for (const n of [0, 1, 2, 5, 21, 1_000_000]) {
            const result = formatExtensionStats(locale, 'Firefox', { users: n, score: null, ratings: n, approximate: false });
            assert.equal(result.score, '');
            for (const label of [result.users, result.ratings]) {
                assert.ok(label.includes(number.format(n)), locale);
                assert.doesNotMatch(label, /≈|undefined|\{n\}/);
            }
        }
    }
});
