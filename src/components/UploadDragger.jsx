import React from 'react';
import { Upload } from 'antd';
import { modKey, supportImg } from '../lib/utils';
import { uploadCopy } from '@lib/uploadCopy';
import { UploadAction } from './UploadAction';

export function UploadDragger({ accept, desc, kind = 'image', rootClassName = '', ...props }) {
    const copy = uploadCopy(document.documentElement.lang);
    return (
        <Upload.Dragger
            accept={accept || supportImg.join(',')}
            name="file"
            showUploadList={false}
            {...props}
            rootClassName={'file-drop ' + rootClassName}
        >
            <div className="upload-prompt">
                <UploadAction kind={kind} />
                <div className="upload-gesture">
                    <span>{copy.drop} {copy.paste}</span>
                    <span className="upload-keys"><kbd>{modKey()}</kbd> + <kbd>V</kbd></span>
                </div>
                {desc && <div className="upload-formats">{desc}</div>}
            </div>
        </Upload.Dragger>
    );
}
