const header = document.querySelector<HTMLElement>('.tool-nav')!;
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
            option.href = link.pathname;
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

// A phone keyboard can cover the results without changing the layout viewport.
function fitSearch() {
    if (panel.hidden) return;
    const viewport = window.visualViewport;
    if (mobile.matches && viewport) {
        const bottom = viewport.offsetTop + viewport.height;
        panel.style.maxHeight = Math.max(80, bottom - header.getBoundingClientRect().bottom - 24) + 'px';
    }
}

function openSearch() {
    if (panel.hidden) {
        directory.open = false;
        header.classList.add('searching');
        input.setAttribute('aria-expanded', 'true');
        search.querySelector('kbd')!.textContent = 'Esc';
        panel.hidden = false;
        renderResults();
        fitSearch();
    }
    if (document.activeElement !== input) input.focus();
}

function closePanels(restoreFocus = false) {
    const wasDirectory = directory.open;
    directory.open = false;
    if (!panel.hidden) {
        panel.hidden = true;
        panel.style.maxHeight = '';
        input.setAttribute('aria-expanded', 'false');
        input.removeAttribute('aria-activedescendant');
        input.value = '';
        input.blur();
        search.querySelector('kbd')!.textContent = '/';
        header.classList.remove('searching');
    }
    if (restoreFocus) {
        if (!wasDirectory && mobile.matches) header.querySelector<HTMLButtonElement>('nav > .search-trigger')!.focus();
        else header.querySelector('summary')!.focus();
    }
}

header.classList.add('enhanced');
directory.addEventListener('toggle', () => {
    if (directory.open) {
        header.scrollIntoView({ block: 'nearest' });
        menu.scrollTop = 0;
    }
});
const toggles = menu.querySelectorAll<HTMLButtonElement>('.group-toggle');
for (const toggle of toggles) {
    toggle.addEventListener('click', () => {
        const expand = toggle.getAttribute('aria-expanded') !== 'true';
        for (const button of toggles) button.setAttribute('aria-expanded', String(button === toggle && expand));
        toggle.scrollIntoView({ block: 'nearest' });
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
    header.scrollIntoView({ block: 'nearest' });
    openSearch();
});
mobile.addEventListener('change', () => closePanels());
window.visualViewport?.addEventListener('resize', fitSearch);
window.visualViewport?.addEventListener('scroll', fitSearch);
window.addEventListener('pageshow', event => { if (event.persisted) closePanels(); });

export {};
