// Filerobot mounts its canvas only once originalSource exists. Its Resize
// panel needs that source on its very first render, including on slow devices.
export function bindResizeLink(container, openResize) {
    const view = container.ownerDocument.defaultView;
    const observer = new view.MutationObserver(whenReady);

    function whenReady() {
        if (!container.querySelector('canvas')) return;
        observer.disconnect();
        openResize();
    }

    function sync() {
        observer.disconnect();
        if (view.location.hash !== '#resize') return;
        observer.observe(container, { childList: true, subtree: true });
        whenReady();
    }

    sync();
    view.addEventListener('hashchange', sync);
    return () => {
        observer.disconnect();
        view.removeEventListener('hashchange', sync);
    };
}
