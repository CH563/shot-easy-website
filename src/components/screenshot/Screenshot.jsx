import React, { useState, useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { Button } from 'antd';
import { Icon } from '@components/Icons';
import { captureScreen } from '@lib/utils';
import { notifyToolSuccess } from '@lib/toolSuccess';
import UploadFile from './UploadFile';
import state from '@states/screenshot';
import { getScreenshotToolCopy, getCaptureErrorKey } from '@lib/screenshotToolCopy';

/** @param {{ copy?: ReturnType<typeof getScreenshotToolCopy> }} props */
function Screenshot({ copy = getScreenshotToolCopy() }) {
    const canCapture = typeof navigator.mediaDevices?.getDisplayMedia === 'function';
    const [ImageBox, setImageBox] = useState(null);
    const [loading, setLoading] = useState(true);
    const [capturing, setCapturing] = useState(false);
    const [error, setError] = useState('');
    useEffect(() => {
        let active = true;
        import('./ImageBox.jsx').then(result => {
            if (active) setImageBox(() => result.default);
        }).catch(() => {
            if (active) setError(copy.loadFailed);
        }).finally(() => {
            if (active) setLoading(false);
        });
        return () => { active = false; };
    }, [copy]);
    const toCapture = async () => {
        setError('');
        setCapturing(true);
        try {
            const value = await captureScreen({ throwOnError: true });
            if (value) {
                state.setImageSrc(value);
                notifyToolSuccess();
            }
        } catch (error) {
            setError(copy[getCaptureErrorKey(error)]);
        } finally {
            setCapturing(false);
        }
    }
    let component = (
        <div className="mx-auto max-w-3xl rounded-3xl border border-white bg-white/90 px-4 py-4 text-center shadow-[0_8px_36px_#2838670a] sm:px-10 sm:py-8">
            {canCapture && (
                <Button
                    className="[&_span]:align-middle"
                    style={{ width: 'min(320px, 100%)', height: 50, borderRadius: 12 }}
                    size="large"
                    type="primary"
                    icon={<Icon name="Camera" size={24} />}
                    loading={loading || capturing}
                    disabled={!ImageBox}
                    onClick={toCapture}
                >{copy.capture}</Button>
            )}
            {error && <p role="alert" className="text-red-600 text-sm mt-3 max-w-lg mx-auto">{error}</p>}
            <div className={canCapture ? "mt-2 sm:mt-4" : ""}>
                <UploadFile copy={copy} primary={!canCapture} />
            </div>
            <p className="text-slate-600 text-sm mt-3 max-w-lg mx-auto">
                {canCapture ? copy.captureHint : copy.captureUnsupported}
            </p>
        </div>
    );
    if (state.imageSrc && ImageBox) {
        component = <ImageBox copy={copy} />;
    }
    return (
        <div>
            {component}
        </div>
    )
}

export default observer(Screenshot);
