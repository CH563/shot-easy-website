const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

export function showGitHubStars(link: HTMLAnchorElement) {
    const label = link.querySelector<HTMLElement>('.star-count')!;
    const key = 'github-stars:' + link.pathname;
    let lastCheck = 0;
    let timer: number;

    function render(count: number) {
        if (!Number.isSafeInteger(count) || count < 0) return false;
        const exact = count.toLocaleString('en-US');
        label.textContent = compact.format(count);
        label.dataset.exact = exact;
        link.title = `ShotEasy · GitHub · ${exact} ${count === 1 ? 'star' : 'stars'}`;
        link.setAttribute('aria-label', link.title);
        return true;
    }

    // Reuse the last successful count while loading another tool.
    try {
        const saved = sessionStorage.getItem(key);
        if (saved !== null) render(Number(saved));
    } catch { /* Storage can be disabled. */ }

    async function refresh() {
        clearTimeout(timer);
        if (document.hidden) return;
        const remaining = lastCheck + 60_000 - Date.now();
        timer = window.setTimeout(refresh, remaining > 0 ? remaining : 60_000);
        if (remaining > 0) return;
        lastCheck = Date.now();
        try {
            const response = await fetch('/api/github-stars', { signal: AbortSignal.timeout(6000) });
            if (!response.ok) return;
            const { stars } = await response.json();
            if (render(stars)) sessionStorage.setItem(key, String(stars));
        } catch { /* Keep the previous count or the standalone icon. */ }
    }
    document.addEventListener('visibilitychange', refresh);
    refresh();
}
