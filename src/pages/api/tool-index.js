import { getCatalog } from '../../lib/toolCatalog';
import { CONFIG } from '../../lib/config';

export function GET({ url }) {
    const locale = url.searchParams.get('lang');
    const { entries } = getCatalog(CONFIG.locals.includes(locale) ? locale : 'en');
    return Response.json(entries.map(({ slug, href, name, keywords, summary }) =>
        ({ slug, href, name, keywords, summary })), {
        headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400' }
    });
}
