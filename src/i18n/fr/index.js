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
import pdfTools from './pdf-tools';
import pdfSplit from './pdf-split';
import qrCode from './qr-code-generator';
import qrScanner from './qr-scanner';

export default {
    title: 'Éditeur photo et outil de capture en ligne gratuit | ShotEasy',
    description:
        "Éditez des photos en ligne gratuitement, redimensionnez et appliquez des filtres à n'importe quelle photo, éditez des photos dans le navigateur, convertissez des images en jpg/png/jpeg/webp, capturez facilement des zones ou des pages entières",
    keywords:
        "Shot Easy, easy shot, capture d'écran, éditer photo, convertisseur de photos, convertisseur d'images, éditeur en ligne, changer le format d'image en ligne, convertir une image en jpg, jpg en webp, jpg en png",
    privacy: 'Confidentialité',
    terms: 'Conditions',
    blog: 'Blog',
    localProcessing: {
        title: 'Sans envoi, traitement local',
        cont1: 'Vos fichiers sont traités localement dans votre navigateur. ShotEasy n’a pas besoin d’envoyer vos images ou vidéos sur un serveur pour ces outils.',
        cont2: 'Utilisez-le pour vos captures d’écran, photos privées, documents, tutoriels, images de produits et notes rapides, avec une meilleure confidentialité.'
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
    pdfTools,
    pdfSplit,
    qrCode,
    qrScanner
};
