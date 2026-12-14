import pdfTools from './pdf-tools';
import pdfSplit from './pdf-split';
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

export default {
    title: '在线截图、图片编辑与格式转换工具 | ShotEasy',
    description:
        '免费在线截图和编辑照片，直接在浏览器中截图和调整图像大小并为任何照片添加滤镜。将图像转换为各种格式，如 jpg、png、jpeg 或 webp。截取特定区域或滚动截取整个页面。',
    keywords:
        'ShotEasy,截图,长页面,编辑照片,照片转换器,图像转换器,在线编辑器,在线更改图像格式,将图像转换为jpg,jpg转webp,jpg转png',
    privacy: '隐私',
    terms: '条款',
    blog: '博客',
    nav,
    pdfTools,
    pdfSplit,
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
    viewer
};
