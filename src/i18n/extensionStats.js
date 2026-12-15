import { LANGUAGES_CODE } from '../lib/config.js';

const english = {
    users: { one: '{n} user', other: '{n} users' },
    daily: { one: '{n} daily user', other: '{n} daily users' },
    ratings: { one: '{n} rating', other: '{n} ratings' },
};

const labels = {
    en: english,
    'en-in': english,
    'pt-br': {
        users: { one: '{n} usuário', other: '{n} usuários' },
        daily: { one: '{n} usuário/dia', other: '{n} usuários/dia' },
        ratings: { one: '{n} avaliação', other: '{n} avaliações' },
    },
    es: {
        users: { one: '{n} usuario', other: '{n} usuarios' },
        daily: { one: '{n} usuario diario', other: '{n} usuarios diarios' },
        ratings: { one: '{n} valoración', other: '{n} valoraciones' },
    },
    fr: {
        users: { one: '{n} utilisateur', other: '{n} utilisateurs' },
        daily: { one: '{n} utilisateur/jour', other: '{n} utilisateurs/jour' },
        ratings: { one: '{n} note', other: '{n} notes' },
    },
    de: {
        users: '{n} Nutzer',
        daily: '{n} Nutzer pro Tag',
        ratings: { one: '{n} Bewertung', other: '{n} Bewertungen' },
    },
    ja: { users: 'ユーザー {n} 人', daily: '1日平均 {n} 人', ratings: '評価 {n} 件' },
    hi: { users: '{n} उपयोगकर्ता', daily: '{n} उपयोगकर्ता प्रतिदिन', ratings: '{n} रेटिंग' },
    ko: { users: '사용자 {n}명', daily: '일평균 {n}명', ratings: '평가 {n}개' },
    id: { users: '{n} pengguna', daily: '{n} pengguna/hari', ratings: '{n} penilaian' },
    vn: { users: '{n} người dùng', daily: '{n} người dùng/ngày', ratings: '{n} lượt đánh giá' },
    uk: {
        users: { one: '{n} користувач', few: '{n} користувачі', many: '{n} користувачів' },
        daily: { one: '{n} користувач на день', few: '{n} користувачі на день', many: '{n} користувачів на день' },
        ratings: { one: '{n} оцінка', few: '{n} оцінки', many: '{n} оцінок' },
    },
    ru: {
        users: { one: '{n} пользователь', few: '{n} пользователя', many: '{n} пользователей' },
        daily: { one: '{n} пользователь в день', few: '{n} пользователя в день', many: '{n} пользователей в день' },
        ratings: { one: '{n} оценка', few: '{n} оценки', many: '{n} оценок' },
    },
    'zh-CN': { users: '{n} 位用户', daily: '日均 {n} 位用户', ratings: '{n} 次评分' },
};

export function formatExtensionStats(locale, name, { users, score, ratings, approximate }) {
    const lang = LANGUAGES_CODE[locale] ?? LANGUAGES_CODE.en;
    const copy = labels[locale] ?? english;
    const numbers = new Intl.NumberFormat(lang);
    const plurals = new Intl.PluralRules(lang);
    const countLabel = (forms, value, prefix = '') => {
        const label = typeof forms === 'string' ? forms : forms[plurals.select(value)] ?? forms.other;
        return label.replace('{n}', prefix + numbers.format(value));
    };
    return {
        score: score == null ? '' : score.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
        users: countLabel(name === 'Firefox' ? copy.daily : copy.users, users, approximate ? '≈' : ''),
        ratings: countLabel(copy.ratings, ratings),
    };
}
