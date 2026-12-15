// Only report a completed local operation. Files, URLs and user input stay
// with the tool. The rating UI decides whether and when to show an invite.
export function notifyToolSuccess() {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('shoteasy:tool-success'));
    }
}
