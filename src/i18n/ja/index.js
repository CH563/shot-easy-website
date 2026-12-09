import nav from './nav';
import editor from './editor';
import beautifier from './beautifier';
import rounded from './rounded';
import remover from './remover';
import blurBackground from './blurBackground';
import compressor from './compressor';
import longImage from './longImage';
import screenshot from './screenshot';
import videoConvert from './videoConvert';
import convert from './convert';
import viewer from './viewer';
import qrCode from './qr-code-generator';

export default {
    title: 'スクリーンショットと写真編集をオンラインで無料利用 | ShotEasy',
    description:
        'オンラインで写真を無料で編集、リサイズ、フィルタリングができます。ブラウザで写真を編集、画像をjpg/png/jpeg/webpに変換、簡単に画面の一部または全体をスクリーンショットできます',
    keywords:
        'Shot Easy、easy shot、スクリーンショット、写真編集、画像変換、オンラインエディター、オンラインで画像フォーマットを変更、画像をjpgに変換、jpgをwebpに変換、jpgをpngに変換',
    privacy: 'プライバシー',
    terms: '利用規約',
    blog: 'ブログ',
    localProcessing: {
        title: 'アップロード不要、ローカル処理',
        cont1: 'ファイルはブラウザ内でローカルに処理されます。ShotEasyはこれらのツールで画像や動画をサーバーにアップロードする必要がありません。',
        cont2: 'スクリーンショット、プライベートな写真、ドキュメント、チュートリアル、商品画像、ちょっとしたメモを、より高いプライバシーで利用できます。'
    },
    nav,
    editor,
    beautifier,
    rounded,
    remover,
    blurBackground,
    compressor,
    longImage,
    screenshot,
    videoConvert,
    convert,
    viewer,
    qrCode
};
