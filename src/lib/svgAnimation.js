// Pure helpers for the SVG-to-MP4/GIF tool: sanitize user SVG text and
// build a "frozen at time t" copy of it for frame capture. No DOM needed,
// so these run (and are tested) in Node as well as the browser.

// Strip anything that could execute or fetch: scripts, foreignObject,
// event handlers, javascript: URLs and external references. Embedded
// data:image resources are kept. The result is rendered as an <img>,
// where SVG scripts and external loads are blocked by the browser anyway;
// this is defense in depth for the serialized frames.
export function sanitizeSvg(input) {
    let svg = String(input || '');
    svg = svg.replace(/<\?xml[\s\S]*?\?>/gi, '');
    svg = svg.replace(/<!DOCTYPE[\s\S]*?>/gi, '');
    svg = svg.replace(/<script[\s\S]*?<\/script\s*>/gi, '');
    svg = svg.replace(/<script[^>]*\/?>/gi, '');
    svg = svg.replace(/<foreignObject[\s\S]*?<\/foreignObject\s*>/gi, '');
    svg = svg.replace(/<(iframe|object|embed|link|base|meta)[^>]*\/?>/gi, '');
    // Event handler attributes: onload=, onclick=, ...
    svg = svg.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    // href/src/xlink:href pointing outside the file (keep #fragments and data:image)
    svg = svg.replace(/\s(?:xlink:href|href|src)\s*=\s*("([^"]*)"|'([^']*)')/gi, (match, _q, dq, sq) => {
        const value = (dq ?? sq ?? '').trim();
        if (value.startsWith('#') || /^data:image\//i.test(value)) return match;
        return '';
    });
    // CSS url(...) external references in style blocks/attributes
    svg = svg.replace(/url\(\s*(['"]?)(?!#|data:image\/)[^)]*\)/gi, 'none');
    svg = svg.replace(/@import[^;]+;/gi, '');
    return svg.trim();
}

export function isSvgText(input) {
    return /<svg[\s>]/i.test(String(input || ''));
}

// Shift a simple SMIL begin value ("0s", "1.5s", "500ms", absent) by -t
// seconds so the animation renders as it would at time t.
export function shiftedBegin(begin, t) {
    if (!begin) return `${-t}s`;
    const m = String(begin).trim().match(/^(-?[\d.]+)(ms|s)?$/);
    if (!m) return begin; // event-based begins are left alone
    const seconds = m[2] === 'ms' ? parseFloat(m[1]) / 1000 : parseFloat(m[1]);
    return `${seconds - t}s`;
}

// Return a copy of the SVG frozen at time t (seconds), sized w x h.
// CSS animations: negative delay + paused. SMIL: begin shifted by -t.
export function frameSvg(svg, t, width, height) {
    let out = String(svg);
    const freeze = `<style>*{animation-delay:${-t}s !important;animation-play-state:paused !important;}</style>`;
    out = out.replace(/(<svg[^>]*>)/i, `$1${freeze}`);
    out = out.replace(/<(animate|animateTransform|animateMotion|animateColor|set)\b([^>]*)>/gi, (match, tag, attrs) => {
        if (/\bbegin\s*=/.test(attrs)) {
            const next = attrs.replace(/\bbegin\s*=\s*("([^"]*)"|'([^']*)')/i,
                (_m, _q, dq, sq) => `begin="${shiftedBegin(dq ?? sq, t)}"`);
            return `<${tag}${next}>`;
        }
        return `<${tag} begin="${shiftedBegin(null, t)}"${attrs}>`;
    });
    // Force raster size on the root element.
    out = out.replace(/<svg\b([^>]*)>/i, (_m, attrs) => {
        const clean = attrs.replace(/\s(?:width|height)\s*=\s*("[^"]*"|'[^']*')/gi, '');
        return `<svg${clean} width="${width}" height="${height}">`;
    });
    return out;
}

export function svgDimensions(svg) {
    const text = String(svg || '');
    const viewBox = text.match(/viewBox\s*=\s*["']\s*[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
    if (viewBox) return { width: parseFloat(viewBox[1]), height: parseFloat(viewBox[2]) };
    const w = text.match(/<svg[^>]*\swidth\s*=\s*["']([\d.]+)/i);
    const h = text.match(/<svg[^>]*\sheight\s*=\s*["']([\d.]+)/i);
    if (w && h) return { width: parseFloat(w[1]), height: parseFloat(h[1]) };
    return { width: 800, height: 600 };
}

export const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
<style>
  .spin { transform-origin: 200px 200px; animation: spin 3s linear infinite; }
  .pulse { transform-origin: 200px 200px; animation: pulse 1.5s ease-in-out infinite alternate; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes pulse { from { transform: scale(0.85); } to { transform: scale(1.1); } }
</style>
<rect width="400" height="400" fill="#0f172a"/>
<g class="spin">
  <circle cx="200" cy="70" r="26" fill="#f59e0b"/>
  <circle cx="330" cy="200" r="26" fill="#38bdf8"/>
  <circle cx="200" cy="330" r="26" fill="#f472b6"/>
  <circle cx="70" cy="200" r="26" fill="#34d399"/>
</g>
<circle class="pulse" cx="200" cy="200" r="52" fill="#ffffff"/>
<text x="200" y="212" font-family="sans-serif" font-size="34" font-weight="bold" text-anchor="middle" fill="#0f172a">SVG</text>
</svg>`;
