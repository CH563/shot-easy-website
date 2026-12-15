import { parse } from 'parse5';

const chromeId = 'nmppkehciohcgcehlnifgeokgioidknh';
const chromePage = 'https://chromewebstore.google.com/detail/shoteasy-light-and-easy-t/' + chromeId;
const firefoxPage = 'https://addons.mozilla.org/firefox/addon/shoteasy/';
const edgePath = '/addons/detail/kncmnbknmjfaejmkcogljhkehippifho';
const edgePage = 'https://microsoftedge.microsoft.com' + edgePath;

export const extensionStores = [
    {
        name: 'Chrome', store: 'Web store', href: 'https://chromewebstore.google.com/detail/' + chromeId,
        reviews: chromePage + '/reviews', source: chromePage + '?hl=en'
    },
    {
        name: 'Firefox', store: 'Addons', href: firefoxPage,
        reviews: firefoxPage + 'reviews/', source: 'https://addons.mozilla.org/api/v5/addons/addon/shoteasy/'
    },
    {
        name: 'Edge', store: 'Addons', href: edgePage,
        source: edgePage + '?hl=en-US'
    }
];

const attr = (node, name) => node.attrs?.find(a => a.name === name)?.value;
const skip = new Set(['script', 'style', 'template', 'noscript', 'svg']);
function content(node) {
    if (skip.has(node.tagName)) return '';
    return node.value ?? (node.childNodes ?? []).map(content).join(' ').replace(/\s+/g, ' ').trim();
}

function single(nodes, matches) {
    const found = nodes.filter(matches);
    if (found.length !== 1) throw new Error('Missing or ambiguous store field');
    return found[0];
}

function elements(root) {
    const nodes = [root];
    for (const node of nodes) {
        for (const child of node.childNodes ?? []) {
            if (child.tagName && !skip.has(child.tagName)) nodes.push(child);
        }
    }
    return nodes;
}

function chromeStats(html) {
    const nodes = elements(parse(html));
    const canonical = single(nodes, node => node.tagName === 'link' && attr(node, 'rel') === 'canonical');
    let header = single(nodes, node => node.tagName === 'h1');
    if (!attr(canonical, 'href')?.endsWith('/' + chromeId) || !/^ShotEasy\b/i.test(content(header))) {
        throw new Error('Unexpected Chrome listing');
    }
    // There are also ratings for recommended extensions below the listing.
    while (header && header.tagName !== 'section') header = header.parentNode;
    if (!header) throw new Error('Missing Chrome listing header');
    const fields = elements(header);
    const reviews = single(fields, node => node.tagName === 'a' && attr(node, 'href')?.endsWith('/' + chromeId + '/reviews'));
    const count = content(reviews).match(/^(\d+(?:,\d{3})*) ratings?$/i);
    const stars = single(fields, node => attr(node, 'aria-label')?.startsWith('Average rating '));
    const score = attr(stars, 'aria-label').match(/^Average rating (\d(?:\.\d+)?) out of 5 stars?\.?$/i);
    const users = content(header).match(/(?:^|\s)(\d+(?:,\d{3})*(?:\.\d+)?)\s*([KM]?) users?\b/i);
    if (!count || !score || !users) throw new Error('Invalid Chrome listing');
    const unit = users[2].toUpperCase();
    const number = Number(users[1].replaceAll(',', ''));
    return {
        users: unit ? Math.round(number * (unit === 'K' ? 1000 : 1_000_000)) : number,
        approximate: Boolean(unit), score: Number(score[1]), ratings: Number(count[1].replaceAll(',', ''))
    };
}

function edgeStats(html) {
    const nodes = elements(parse(html));
    const body = single(nodes, node => node.tagName === 'body');
    const title = single(nodes, node => node.tagName === 'title' && node.parentNode.tagName === 'head');
    if (attr(body, 'data-requestpath') !== edgePath || !/^ShotEasy\b/i.test(content(title))) {
        throw new Error('Unexpected Edge listing');
    }
    function metric(key) {
        const meta = single(nodes, node => node.tagName === 'meta' && attr(node, 'itemprop') === key);
        const value = attr(meta, 'content');
        if (!/^\d+(\.\d+)?$/.test(value)) throw new Error('Invalid Edge metric');
        return Number(value);
    }
    if (metric('bestRating') !== 5) throw new Error('Unknown Edge rating scale');
    return { users: metric('userInteractionCount'), score: metric('ratingValue'), ratings: metric('ratingCount') };
}

function firefoxStats(json) {
    const addon = JSON.parse(json);
    if (addon.slug !== 'shoteasy' || addon.id !== 2852980) throw new Error('Unexpected Firefox listing');
    return { users: addon.average_daily_users, score: addon.ratings.average, ratings: addon.ratings.count };
}

export function parseStoreStats(name, source) {
    const { users, score, ratings, approximate = false } = {
        Chrome: chromeStats, Firefox: firefoxStats, Edge: edgeStats
    }[name](source);
    if (!Number.isSafeInteger(users) || users < 0 || !Number.isSafeInteger(ratings) || ratings < 0 ||
        (ratings ? !Number.isFinite(score) || score < 1 || score > 5 : score !== null && score !== 0)) {
        throw new Error('Invalid extension statistics');
    }
    return { users, approximate, score: ratings ? score : null, ratings };
}

export async function fetchStoreStats({ name, source }) {
    const response = await fetch(source, {
        signal: AbortSignal.timeout(6500), redirect: 'error',
        headers: { 'Accept-Language': 'en-US,en;q=0.9' }
    });
    if (!response.ok) throw new Error('Store returned ' + response.status);
    return parseStoreStats(name, await response.text());
}
