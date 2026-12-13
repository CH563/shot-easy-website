// The publisher script can reserve padding on the body for an anchor. The
// collapse handle extends beyond the creative and needs its own touch gap.
export function toolInsets(padding: number, anchor: number) {
    const edge = Math.ceil(Math.max(padding, anchor ? anchor + 26 : 0));
    return edge > 0 ? edge + 14 : 0;
}

// The floating ad may start completely outside the viewport. During its
// slide use the final CSS position, then return to the visible bounds.
export function floatingInsets(y: number, height: number, viewport: number) {
    const end = y + height;
    return {
        top: y < 48 && end > 0 ? end : 0,
        bottom: end > viewport - 48 && y < viewport ? viewport - y : 0,
    };
}

export function protectToolViewport(main: HTMLElement) {
    main.classList.add('tool-page');
    const body = document.body;
    let frame = 0;
    const anchorSize = new ResizeObserver(schedule);
    const anchors = new Set<Element>();
    const sliding = new WeakSet<Element>();
    function schedule() {
        if (!frame) frame = requestAnimationFrame(measure);
    }

    function measure() {
        frame = 0;
        const style = getComputedStyle(body);
        const padTop = parseFloat(style.paddingTop);
        const padBottom = parseFloat(style.paddingBottom);
        let top = 0;
        let bottom = 0;
        for (const el of anchors) {
            if (!el.isConnected) {
                anchorSize.unobserve(el);
                anchors.delete(el);
            }
        }
        // Only inspect fixed siblings, never the in-flow ads inside the page.
        for (const el of [...document.documentElement.children, ...body.children]) {
            if (el === body || el === main) continue;
            const anchor = el.matches('ins.adsbygoogle');
            const css = getComputedStyle(el);
            if (!anchor && (css.position !== 'fixed' || !el.querySelector('.google-anno-skip'))) continue;
            // An anchor may be inserted empty and expand after its iframe loads.
            if (!anchors.has(el)) {
                anchors.add(el);
                anchorSize.observe(el);
            }
            if (css.position !== 'fixed' || css.visibility === 'hidden') continue;
            const rect = el.getBoundingClientRect();
            if (!rect.height || !rect.width || rect.height > innerHeight / 2) continue;
            if (anchor) {
                if (rect.top <= 1 && rect.bottom > 0) top = Math.max(top, rect.bottom);
                if (rect.bottom >= innerHeight - 1 && rect.top < innerHeight) bottom = Math.max(bottom, innerHeight - rect.top);
            } else {
                const y = sliding.has(el) ? parseFloat(css.top) : rect.top;
                const space = floatingInsets(Number.isFinite(y) ? y : rect.top, rect.height, innerHeight);
                top = Math.max(top, space.top);
                bottom = Math.max(bottom, space.bottom);
            }
        }
        const above = toolInsets(padTop, top);
        const below = toolInsets(padBottom, bottom);
        const wasDocked = main.classList.contains('tool-scroll');
        const docked = above + below > 0;
        const offset = wasDocked ? main.scrollTop : window.scrollY;
        document.documentElement.style.setProperty('--tool-top', above + 'px');
        document.documentElement.style.setProperty('--tool-bottom', below + 'px');
        main.style.setProperty('--tool-offset', Math.max(0, above - padTop) + 'px');
        main.classList.toggle('tool-scroll', docked);
        if (docked !== wasDocked) {
            if (docked) main.scrollTop = offset;
            else window.scrollTo(0, offset);
        }
    }

    const observer = new MutationObserver(schedule);
    observer.observe(document.documentElement, { childList: true });
    observer.observe(body, { childList: true, attributes: true, attributeFilter: ['style'] });
    function onTransition(event: TransitionEvent) {
        const el = event.target;
        if (!(el instanceof Element) || (el.parentElement !== document.documentElement && el.parentElement !== body)) return;
        if (event.propertyName === 'transform') {
            if (event.type === 'transitionrun') sliding.add(el);
            else sliding.delete(el);
        }
        schedule();
    }
    document.addEventListener('transitionrun', onTransition);
    document.addEventListener('transitionend', onTransition);
    document.addEventListener('transitioncancel', onTransition);
    window.addEventListener('resize', schedule);
    window.addEventListener('pageshow', schedule);
    measure();

    // Once a file is chosen near the bottom edge, bring its tool's actions
    // into view. Leave an already visible workspace where the user put it.
    function reveal(event: Event) {
        const target = event.target;
        if (!(target instanceof Element)) return;
        if (event.type === 'change' && !target.matches('input[type=file]')) return;
        const island = target.closest('astro-island');
        if (!island) return;
        requestAnimationFrame(() => {
            const start = [...island.children].find(el => el.getBoundingClientRect().height > 0);
            if (!start) return;
            const { top, height } = main.getBoundingClientRect();
            const y = start.getBoundingClientRect().top;
            if (y > Math.max(top, 0) + Math.min(innerHeight, height) * .45) {
                start.scrollIntoView({ block: 'start' });
            }
        });
    }
    main.addEventListener('change', reveal, true);
    main.addEventListener('drop', reveal, true);
}
