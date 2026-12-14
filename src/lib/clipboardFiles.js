// A paste event may expose the same files twice. Prefer FileList, then fall
// back to DataTransferItem in browsers that only populate items.
export function clipboardFiles(event, accept) {
    const { target, clipboardData } = event;
    if (!clipboardData || event.defaultPrevented || target?.isContentEditable ||
        target?.closest?.('input, textarea, select, [role="textbox"], [role="combobox"]')) return [];

    const files = Array.from(clipboardData.files || []);
    if (!files.length) {
        for (const item of clipboardData.items || []) {
            if (item.kind !== 'file') continue;
            const file = item.getAsFile();
            if (file) files.push(file);
        }
    }
    return files.filter(accept);
}
