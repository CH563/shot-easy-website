import { useEffect } from 'react';
import { clipboardFiles } from './clipboardFiles';

const isImage = file => file.type.startsWith('image/');

// Listen only while the tool is active. Ordinary text paste, unsupported
// files and editable controls retain the browser's default behavior.
export function useFilePaste(onFiles, accept = isImage) {
    useEffect(() => {
        if (!onFiles) return;
        const handle = event => {
            const files = clipboardFiles(event, accept);
            if (!files.length) return;
            event.preventDefault();
            onFiles(files);
        };
        document.addEventListener('paste', handle);
        return () => document.removeEventListener('paste', handle);
    }, [onFiles, accept]);
}

export default function usePaste(onFile, accept = isImage) {
    useFilePaste(onFile && (files => onFile(files[0])), accept);
}
