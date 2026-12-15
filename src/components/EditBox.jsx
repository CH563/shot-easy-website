import React, { useState, useRef, useEffect } from 'react';
import FilerobotImageEditor, {
    TABS,
    TOOLS,
} from 'react-filerobot-image-editor';
import photo from '../static/photo.png';
import usePaste from '../lib/usePaste';
import { url2Blob, toDownloadFile } from '../lib/utils'
import { notifyToolSuccess } from '@lib/toolSuccess';
import { filerobotRu } from '../lib/filerobotRu';
import { bindResizeLink } from '../lib/editorResize';

// react-filerobot-image-editor 5.0.1 ships three modules (TabsNavbar,
// TabsResponsive, HistoryButtons) that reference React.createElement
// without importing React, which throws "React is not defined" at render.
// Expose React globally before the editor renders.
globalThis.React = React;

const theme = {
    palette: {
        'accent-primary': '#275deb',
        'accent-primary-hover': '#1d4ed8',
        'accent-primary-active': '#1e40af',
        'accent-stateless': '#275deb',
        'accent_0_5_opacity': 'rgba(39, 93, 235, 0.05)',
        'accent_1_2_opacity': 'rgba(39, 93, 235, 0.12)',
        'accent_1_8_opacity': 'rgba(39, 93, 235, 0.18)',
        'accent_2_8_opacity': 'rgba(39, 93, 235, 0.28)',
        'accent_4_0_opacity': 'rgba(39, 93, 235, 0.4)',
    },
};

const enPresetTranslations = {
    socialMedia: 'Social media',
    instagram: 'Instagram',
    youtube: 'YouTube',
    xSocial: 'X',
    avatar: 'Avatar',
    igSquare: 'Square post',
    igPortrait: 'Portrait post',
    igStory: 'Story / Reels',
    ytVideo: 'Video',
    ytThumbnail: 'Thumbnail',
    xPost: 'Post',
    xSquare: 'Square post',
    avatarSquare: 'Avatar 1:1',
};

const cropPresetsFolders = [
    {
        titleKey: 'socialMedia',
        groups: [
            {
                titleKey: 'instagram',
                items: [
                    { titleKey: 'igSquare', descriptionKey: '1:1', ratio: 1 },
                    { titleKey: 'igPortrait', descriptionKey: '4:5', ratio: 4 / 5 },
                    { titleKey: 'igStory', descriptionKey: '9:16', ratio: 9 / 16 },
                ],
            },
            {
                titleKey: 'youtube',
                items: [
                    { titleKey: 'ytVideo', descriptionKey: '16:9', ratio: 16 / 9 },
                    { titleKey: 'ytThumbnail', descriptionKey: '1280x720', width: 1280, height: 720 },
                ],
            },
            {
                titleKey: 'xSocial',
                items: [
                    { titleKey: 'xPost', descriptionKey: '16:9', ratio: 16 / 9 },
                    { titleKey: 'xSquare', descriptionKey: '1:1', ratio: 1 },
                ],
            },
            {
                titleKey: 'avatar',
                items: [
                    { titleKey: 'avatarSquare', descriptionKey: '1:1', ratio: 1 },
                ],
            },
        ],
    },
];

export default function App({ selectPhoto, pasteImage, locale }) {
    const editor = useRef(null);
    const updateEditor = useRef(null);
    const fileInput = useRef(null);
    const [photoUrl, setPhotoUrl] = useState(photo.src);
    const [photoName, setPhotoName] = useState('neom-s6g6ZSxM3kQ-unsplash');
    const [copyStatus, setCopyStatus] = useState('');
    // Filerobot applies `translations` in an effect after first render, and
    // some toolbar labels (Rotate / Flip X / Flip Y) are memoized from that
    // first English render. Remount once shortly after mount so every label
    // picks up the activated translations.
    const [editorKey, setEditorKey] = useState(0);
    useEffect(() => {
        const timer = setTimeout(() => setEditorKey(1), 150);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => bindResizeLink(editor.current, () => {
        updateEditor.current?.({ tabId: TABS.RESIZE, toolId: TOOLS.RESIZE, selectionsIds: [] });
    }), [editorKey, photoUrl]);

    useEffect(() => () => {
        if (photoUrl.startsWith('blob:')) URL.revokeObjectURL(photoUrl);
    }, [photoUrl]);

    const isRu = locale === 'ru';
    const copyLabel = isRu ? 'Копировать в буфер обмена' : 'Copy to clipboard';
    const copiedLabel = isRu ? 'Изображение скопировано в буфер обмена' : 'Image copied to clipboard';
    const copyFailedLabel = isRu ? 'Не удалось скопировать изображение' : 'Could not copy the image';

    async function onSaveToClipboard(imageInfo) {
        try {
            const blob = await url2Blob(imageInfo.imageBase64);
            await navigator.clipboard.write([
                new ClipboardItem({
                    [imageInfo.mimeType]: blob,
                }),
            ]);
            setCopyStatus(copiedLabel);
            notifyToolSuccess();
        } catch (error) {
            setCopyStatus(copyFailedLabel);
        }
        setTimeout(() => setCopyStatus(''), 4000);
    }

    const loadPhoto = (file) => {
        setPhotoName(file.name);
        setPhotoUrl(window.URL.createObjectURL(file));
    };
    usePaste(loadPhoto);

    const handleSelect = () => {
        fileInput.current?.click();
    }
    const onSelectChange = (event) => {
        const file = event.target.files?.[0];
        if (file) loadPhoto(file);
        event.target.value = '';
    }
    return (
        <>
            <div className="mb-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
                <button type="button" className="inline-flex py-3 items-center gap-2 rounded-xl bg-[#275deb] px-6 text-base font-semibold text-white shadow-sm hover:bg-blue-700" onClick={handleSelect}>
                    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
                    </svg>
                    {selectPhoto}
                </button>
                <input ref={fileInput} type="file" id="file" hidden accept="image/jpeg,image/webp,image/png,image/gif,image/bmp,image/heic,image/heif" onChange={onSelectChange} />
                <span className="text-sm text-slate-600">{pasteImage}</span>
                {copyStatus && <span role="status" className="text-sm font-medium text-blue-700">{copyStatus}</span>}
            </div>
            <div ref={editor} className="rounded-md shadow-lg" style={{ height: 'var(--editor-height, 600px)' }}>
                <FilerobotImageEditor
                    key={editorKey + photoUrl}
                    updateStateFnRef={updateEditor}
                    source={photoUrl}
                    defaultSavedImageName={photoName}
                    onSave={(editedImageObject, designState) => {
                        const url = editedImageObject.imageBase64;
                        const { fullName: fileName } = editedImageObject;
                        toDownloadFile(url, fileName);
                    }}
                    moreSaveOptions={[
                        {
                            label: copyLabel,
                            icon: (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <rect x="9" y="9" width="13" height="13" rx="2" />
                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                </svg>
                            ),
                            onClick: (triggerSaveModal, triggerSave) => {
                                triggerSave(onSaveToClipboard);
                            },
                        },
                    ]}
                    theme={theme}
                    annotationsCommon={{
                        fill: '#ff0000',
                    }}
                    Text={{ text: 'Shot Easy' }}
                    Rotate={{ angle: 90, componentType: 'slider' }}
                    Crop={{
                        presetsItems: [
                            {
                                titleKey: 'classicTv',
                                descriptionKey: '4:3',
                                ratio: 4 / 3,
                            },
                            {
                                titleKey: 'cinemascope',
                                descriptionKey: '21:9',
                                ratio: 21 / 9,
                            },
                        ],
                        presetsFolders: cropPresetsFolders,
                    }}
                    tabsIds={[TABS.ADJUST, TABS.ANNOTATE, TABS.WATERMARK, TABS.FILTERS, TABS.FINETUNE, TABS.RESIZE]}
                    defaultTabId={TABS.ADJUST}
                    defaultToolId={TOOLS.CROP}
                    useBackendTranslations={false}
                    language={isRu ? 'ru' : 'en'}
                    translations={isRu ? filerobotRu : enPresetTranslations}
                    avoidChangesNotSavedAlertOnLeave={true}
                />
            </div>
        </>
    );
}
