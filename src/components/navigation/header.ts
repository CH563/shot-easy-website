import { protectToolViewport } from './toolViewport';

const header = document.querySelector<HTMLElement>('.tool-nav')!;
const bar = header.querySelector('nav')!;
const main = header.closest('main');
const directory = header.querySelector('details')!;
const menu = header.querySelector<HTMLElement>('.tool-menu')!;
const groups = [...menu.querySelectorAll('section')];
const search = header.querySelector<HTMLElement>('.tool-search')!;
const input = search.querySelector('input')!;
const panel = search.querySelector<HTMLElement>('.results-panel')!;
const list = search.querySelector<HTMLElement>('[role=listbox]')!;
const empty = search.querySelector<HTMLElement>('.no-results')!;
const clear = search.querySelector<HTMLButtonElement>('.clear')!;
const mobile = matchMedia('(max-width: 719px)');
const shortcuts = new Set([...header.querySelectorAll<HTMLAnchorElement>('.shortcuts a')].map(link => link.href));
const normalize = (text: string) => text.toLowerCase().normalize('NFD')
    .replace(/\p{Diacritic}/gu, '').replace(/[-_/]/g, ' ').trim();

// Search the rendered links so locale, aliases and the actual destination stay together.
const catalog = groups.map(section => {
    const heading = section.querySelector('h2')!;
    const label = heading.querySelector('span')!.textContent!;
    const tools = [...section.querySelectorAll<HTMLAnchorElement>('a[data-tool]')].map(link => ({
        link,
        primary: normalize(link.textContent + ' ' + link.pathname.split('/').at(-2)),
        terms: normalize([label, link.textContent, link.dataset.keywords, link.dataset.description].join(' ')),
        quick: shortcuts.has(link.href)
    }));
    return { label, icon: heading.querySelector('img')!, tools };
});
let results: HTMLAnchorElement[] = [];
let selected = -1;

// Load the extended index on demand. The built-in shortcuts work offline
// and are never replaced by a second result for the same URL.
let indexRequested = false;
async function loadIndex() {
    if (indexRequested) return;
    indexRequested = true;
    try {
        const response = await fetch('/api/tool-index?lang=' + header.dataset.lang);
        if (!response.ok) throw new Error('Index unavailable');
        const known = new Map(catalog.flatMap(group => group.tools.map(tool => [tool.link.href, tool] as const)));
        const tools = [];
        for (const item of await response.json()) {
            const link = document.createElement('a');
            link.href = item.href;
            const terms = normalize(item.name + ' ' + item.keywords + ' ' + item.summary);
            const original = known.get(link.href);
            if (original) {
                original.terms += ' ' + terms;
                continue;
            }
            link.textContent = item.name;
            link.dataset.description = item.summary;
            link.dataset.tool = 'library-' + item.slug;
            tools.push({ link, primary: normalize(item.name), terms, quick: false });
        }
        catalog.push({ label: header.querySelector('.library-link')!.textContent!.trim(), icon: catalog[2].icon, tools });
        if (!panel.hidden && input.value) renderResults();
    } catch { indexRequested = false; }
}

function select(index: number, scroll = false) {
    results[selected]?.setAttribute('aria-selected', 'false');
    selected = index;
    const option = results[index];
    if (!option) {
        input.removeAttribute('aria-activedescendant');
        return;
    }
    option.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', option.id);
    if (scroll) option.scrollIntoView({ block: 'nearest' });
}

function renderResults() {
    const query = normalize(input.value);
    if (query) void loadIndex();
    const words = query.split(/\s+/);
    const fragment = document.createDocumentFragment();
    results = [];
    for (const { label, icon, tools } of catalog) {
        const matches = tools.filter(tool => query ? words.every(word => tool.terms.includes(word)) : tool.quick);
        if (!matches.length) continue;
        // Match the name or route before matches in a group label or description.
        matches.sort((a, b) => Number(b.primary.includes(query)) - Number(a.primary.includes(query)));
        const group = document.createElement('div');
        group.setAttribute('role', 'group');
        group.setAttribute('aria-label', label);
        const title = document.createElement('div');
        title.className = 'result-heading';
        title.setAttribute('aria-hidden', 'true');
        title.append(icon.cloneNode(), label);
        group.append(title);
        for (const { link } of matches) {
            const option = document.createElement('a');
            option.href = link.pathname + link.search + link.hash;
            option.dataset.googleVignette = 'false';
            option.id = 'result-' + link.dataset.tool;
            option.tabIndex = -1;
            option.setAttribute('role', 'option');
            option.setAttribute('aria-selected', 'false');
            const description = document.createElement('small');
            description.textContent = link.dataset.description!;
            option.append(link.textContent!, description);
            group.append(option);
            results.push(option);
        }
        fragment.append(group);
    }
    list.replaceChildren(fragment);
    empty.hidden = results.length > 0;
    clear.hidden = !input.value;
    panel.scrollTop = 0;
    select(mobile.matches || !results.length ? -1 : 0);
}

// Measure the bar, not a header that may also contain a full-width banner.
function fitPanels() {
    const active = directory.open ? menu : panel.hidden ? null : panel;
    if (!active) {
        bar.style.removeProperty('--panel-space');
        bar.style.removeProperty('--panel-limit');
        return;
    }
    const view = window.visualViewport;
    const inset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tool-bottom')) || 0;
    const bottom = Math.min(view ? view.offsetTop + view.height : window.innerHeight,
        window.innerHeight - inset,
        main?.getBoundingClientRect().bottom ?? Infinity);
    const limit = Math.max(80, Math.floor(bottom - bar.getBoundingClientRect().bottom - 26));
    bar.style.setProperty('--panel-limit', limit + 'px');
    bar.style.setProperty('--panel-space', (active.offsetHeight + 28) + 'px');
}

function openSearch() {
    if (panel.hidden) {
        directory.open = false;
        header.classList.add('searching');
        input.setAttribute('aria-expanded', 'true');
        search.querySelector('kbd')!.textContent = 'Esc';
        panel.hidden = false;
        renderResults();
        fitPanels();
    }
    if (document.activeElement !== input) input.focus();
}

function closePanels(restoreFocus = false) {
    const wasDirectory = directory.open;
    directory.open = false;
    if (!panel.hidden) {
        panel.hidden = true;
        input.setAttribute('aria-expanded', 'false');
        input.removeAttribute('aria-activedescendant');
        input.value = '';
        input.blur();
        search.querySelector('kbd')!.textContent = '/';
        header.classList.remove('searching');
    }
    fitPanels();
    if (restoreFocus) {
        if (!wasDirectory && mobile.matches) header.querySelector<HTMLButtonElement>('nav > .search-trigger')!.focus();
        else header.querySelector('summary')!.focus();
    }
}

header.classList.add('enhanced');
if (main && main.querySelector('astro-island, .local-tools') && !main.querySelector('.photo-workspace')) {
    protectToolViewport(main);
}
const panelSizes = new ResizeObserver(fitPanels);
for (const element of [menu, panel, bar]) panelSizes.observe(element);
if (main) panelSizes.observe(main);
directory.addEventListener('toggle', () => {
    if (directory.open) {
        bar.scrollIntoView({ block: 'nearest' });
        menu.scrollTop = 0;
    }
    fitPanels();
});
const toggles = menu.querySelectorAll<HTMLButtonElement>('.group-toggle');
for (const toggle of toggles) {
    toggle.addEventListener('click', () => {
        const expand = toggle.getAttribute('aria-expanded') !== 'true';
        for (const button of toggles) button.setAttribute('aria-expanded', String(button === toggle && expand));
        // Keep focus in the menu, without scrolling the entire tool behind it.
        bar.scrollIntoView({ block: 'nearest' });
        const bounds = menu.getBoundingClientRect();
        const row = toggle.getBoundingClientRect();
        if (row.top < bounds.top) menu.scrollTop -= bounds.top - row.top;
        if (row.bottom > bounds.bottom) menu.scrollTop += row.bottom - bounds.bottom;
        if (expand) {
            const group = toggle.closest('section')!.getBoundingClientRect();
            if (group.height <= bounds.height && group.bottom > bounds.bottom) menu.scrollTop += group.bottom - bounds.bottom;
        }
    });
}
for (const trigger of header.querySelectorAll('.search-trigger')) trigger.addEventListener('click', openSearch);
input.addEventListener('focus', openSearch);
input.addEventListener('input', renderResults);
clear.addEventListener('click', () => {
    input.value = '';
    renderResults();
    input.focus();
});
search.querySelector('.cancel')!.addEventListener('click', () => closePanels(true));
list.addEventListener('pointermove', event => {
    const link = (event.target as Element).closest('a');
    if (link && event.pointerType !== 'touch' && link !== results[selected]) select(results.indexOf(link));
});
input.addEventListener('keydown', event => {
    if (event.isComposing || !results.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const next = event.key === 'ArrowDown' ? selected + 1 : selected < 0 ? -1 : selected - 1;
        select((next + results.length) % results.length, true);
    } else if (event.key === 'Enter') {
        event.preventDefault();
        (results[selected] ?? results[0]).click();
    }
});

function dismissOutside(event: Event) {
    const target = event.target as Node;
    if ((directory.open && !directory.contains(target)) || (!panel.hidden && !search.contains(target))) closePanels();
}
document.addEventListener('pointerdown', dismissOutside);
document.addEventListener('focusin', dismissOutside);
document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing) return;
    if (event.key === 'Escape' && (directory.open || !panel.hidden)) {
        event.preventDefault();
        closePanels(true);
    }
    if (event.key !== '/' || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    if (event.target instanceof HTMLElement && (event.target.isContentEditable ||
        event.target.closest('input, textarea, select, [role="textbox"], [role="dialog"], dialog'))) return;
    event.preventDefault();
    bar.scrollIntoView({ block: 'nearest' });
    openSearch();
});
mobile.addEventListener('change', () => closePanels());
window.visualViewport?.addEventListener('resize', fitPanels);
window.visualViewport?.addEventListener('scroll', fitPanels);
window.addEventListener('pageshow', event => { if (event.persisted) closePanels(); });

export {};
