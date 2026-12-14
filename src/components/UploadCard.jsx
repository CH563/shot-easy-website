import React from 'react';
import { observer } from 'mobx-react-lite';
import { UploadDragger } from './UploadDragger';
import { Mimes } from '@lib/mimes';
import { createImage } from '@engines/transform';
import { getFilesFromEntry, getFilesFromHandle } from '@lib/utils';

export const UploadCard = observer(() => {
    const beforeUpload = async (file) => {
        createImage(file);
        return Promise.reject();
    };

    const onDrop = async (event) => {
        event.preventDefault();
        // rc-upload already handles regular files. Capture directory handles
        // synchronously while the drop event still has access to all items.
        const directories = Array.from(event.dataTransfer?.items ?? [], async item => {
            if (typeof item.getAsFileSystemHandle === 'function') {
                const handle = await item.getAsFileSystemHandle();
                return handle?.kind === 'directory' ? getFilesFromHandle(handle) : [];
            }
            const entry = item.webkitGetAsEntry?.();
            return entry?.isDirectory ? getFilesFromEntry(entry) : [];
        });
        for (const result of await Promise.allSettled(directories)) {
            if (result.status === 'fulfilled') result.value.forEach(file => createImage(file));
        }
    };

    return (
        <UploadDragger
            beforeUpload={beforeUpload}
            multiple={true}
            onDrop={onDrop}
            accept={Object.keys(Mimes).map((item) => '.' + item).join(',')}
            desc={'JPG / JPEG / PNG / WEBP / GIF / SVG / AVIF'}
        />
    );
});
