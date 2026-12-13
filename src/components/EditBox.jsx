import React, { useState, useRef } from 'react';
import FilerobotImageEditor, {
    TABS,
    TOOLS,
} from 'react-filerobot-image-editor';
import photo from '../static/photo.png';
import usePaste from '../lib/usePaste';
import { url2Blob, toDownloadFile } from '../lib/utils'

async function onSaveToClipboard(imageInfo) {
    const blob = await url2Blob(imageInfo.imageBase64);
    navigator.clipboard.write([
        new ClipboardItem({
            [imageInfo.mimeType]: blob,
        }),
        ]).catch((error) => {
            console.error(error);
        });
}

export default function App({ selectPhoto, pasteImage }) {
    const resize = window.location.hash === '#resize';
    const fileInput = useRef(null);
    const [isReader, setIsReader] = useState(true);
    const [photoUrl, setPhotoUrl] = useState(photo.src);
    const [photoName, setPhotoName] = useState('neom-s6g6ZSxM3kQ-unsplash');

    usePaste((file) => {
        setPhotoUrl(window.URL.createObjectURL(file));
    })

    const handleSelect = () => {
        fileInput.current?.click();
    }
    const onSelectChange = (files) => {
        if (files.target?.files?.length) {
            setIsReader(false);
            const file = files.target.files[0];
            setPhotoName(file.name);
            setPhotoUrl(window.URL.createObjectURL(file));
            setTimeout(() => {
                setIsReader(true);
            }, 50);
        }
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
            </div>
            <div className="rounded-md shadow-lg" style={{ height: 'var(--editor-height, 600px)' }}>
                {isReader && <FilerobotImageEditor
                    source={photoUrl}
                    defaultSavedImageName={photoName}
                    onSave={(editedImageObject, designState) => {
                        const url = editedImageObject.imageBase64;
                        const { fullName: fileName } = editedImageObject;
                        toDownloadFile(url, fileName);
                    }}
                    theme={{}}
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
                                // icon: CropClassicTv, // optional, CropClassicTv is a React Function component. Possible (React Function component, string or HTML Element)
                            },
                            {
                                titleKey: 'cinemascope',
                                descriptionKey: '21:9',
                                ratio: 21 / 9,
                                // icon: CropCinemaScope, // optional, CropCinemaScope is a React Function component.  Possible (React Function component, string or HTML Element)
                            },
                        ],
                        // presetsFolders: [
                        //     {
                        //         titleKey: 'socialMedia', // will be translated into Social Media as backend contains this translation key
                        //         // icon: Social, // optional, Social is a React Function component. Possible (React Function component, string or HTML Element)
                        //         groups: [
                        //             {
                        //                 titleKey: 'facebook',
                        //                 items: [
                        //                     {
                        //                         titleKey: 'profile',
                        //                         width: 180,
                        //                         height: 180,
                        //                         descriptionKey: 'fbProfileSize',
                        //                     },
                        //                     {
                        //                         titleKey: 'coverPhoto',
                        //                         width: 820,
                        //                         height: 312,
                        //                         descriptionKey:'fbCoverPhotoSize',
                        //                     },
                        //                 ],
                        //             },
                        //         ],
                        //     },
                        // ],
                    }}
                    tabsIds={[TABS.ADJUST, TABS.ANNOTATE, TABS.WATERMARK, TABS.FILTERS, TABS.FINETUNE, TABS.RESIZE]} // or {['Adjust', 'Annotate', 'Watermark']}
                    defaultTabId={resize ? TABS.RESIZE : TABS.ADJUST}
                    defaultToolId={resize ? TOOLS.RESIZE : TOOLS.CROP}
                    useBackendTranslations={false}
                    avoidChangesNotSavedAlertOnLeave={true}
                />}
            </div>
        </>
    );
}
