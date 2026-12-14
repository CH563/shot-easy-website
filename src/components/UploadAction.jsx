import React from 'react';
import { uploadCopy } from '@lib/uploadCopy';
import './upload.css';

// The surrounding Dragger, label or native button owns activation. One
// visible call to action, one keyboard stop, one file chooser.
export function UploadAction({ kind = 'file' }) {
    const copy = uploadCopy(document.documentElement.lang);
    return (
        <span className="upload-action">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
            </svg>
            {copy[kind]}
        </span>
    );
}
