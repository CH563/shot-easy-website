export default {
    title: 'Diviser un PDF en ligne et extraire des pages | ShotEasy',
    description: 'Extrayez des pages dans un PDF ou découpez le document par lots de pages. Téléchargez les fichiers dans un ZIP, sans envoyer le PDF sur un serveur.',
    keywords: 'diviser un PDF, extraire des pages PDF, séparer les pages PDF, découper un PDF par lots',
    h1: 'Diviser un PDF et extraire des pages',
    tip: 'Extrayez les pages voulues ou choisissez le nombre de pages par fichier et téléchargez le ZIP. Le document reste sur votre appareil.',
    extractHeading: 'Extraire les pages de votre choix',
    extractGuide: 'Saisissez 1-3, 5 puis cliquez sur « Extraire les pages ». Le nouveau PDF contiendra les trois premières pages et la cinquième.',
    splitHeading: 'Découper un PDF par lots de pages',
    splitGuide: 'Dans « Par lots », choisissez 2 pages par fichier. Pour un document de cinq pages, vous obtiendrez trois PDF avec les pages 1–2, 3–4 et 5. Téléchargez le tout dans un ZIP.',
    faqTitle: 'Questions sur le découpage des PDF',
    faq: [
        {
            question: 'Comment obtenir un PDF par page ?',
            answer: 'Dans « Par lots », gardez la valeur 1. Chaque fichier du ZIP porte le numéro de la page correspondante.'
        },
        {
            question: 'Dans quel ordre les pages sont-elles extraites ?',
            answer: 'Les pages gardent leur ordre initial et les doublons sont ignorés. Si vous saisissez 5, 2, 5, vous obtiendrez les pages 2 et 5.'
        },
        {
            question: 'Puis-je diviser un PDF protégé par mot de passe ?',
            answer: 'Déverrouillez le document avec le bon mot de passe, puis sélectionnez la copie déverrouillée.'
        },
        {
            question: 'Mon fichier est-il envoyé sur un serveur ?',
            answer: 'Non. Le navigateur traite le PDF sur votre appareil. Les deux modes sont gratuits et accessibles sans inscription.'
        },
    ],
    ui: {
        extractTab: 'Extraire',
        everyPageTab: 'Par lots',
        addFileDesc: 'Choisissez un seul PDF à diviser.',
        rangesLabel: 'Pages à extraire',
        rangesPlaceholder: '1-3, 5, 8-10',
        rangesHint: 'La numérotation commence à 1. Les pages gardent leur ordre initial et les doublons sont ignorés.',
        extractButton: 'Extraire les pages',
        extracting: 'Extraction en cours…',
        splitEveryButton: 'Diviser le PDF',
        splitting: 'Division en cours…',
        everyPageDesc: 'Chaque page est enregistrée dans un fichier PDF distinct au sein du ZIP.',
        downloadSplit: 'Télécharger le PDF',
        downloadZip: 'Télécharger le ZIP',
        clearFile: 'Retirer le fichier',
        pages: 'pages',
        splitSize: 'Taille du fichier divisé',
        splitReady: 'Votre PDF divisé est prêt.',
        errorNotPdf: 'Seuls les fichiers PDF sont acceptés. Ajoutez un fichier .pdf.',
        errorEncrypted: 'Ce PDF est chiffré ou protégé par mot de passe et ne peut pas être ouvert ici.',
        errorLoad: 'Ce fichier n’a pas pu être lu comme un PDF. Vérifiez le fichier et réessayez.',
        errorNoFile: 'Ajoutez d’abord un fichier PDF.',
        errorEmptyRanges: 'Indiquez les pages à extraire, par exemple 1-3, 5.',
        errorInvalidRanges: 'Vérifiez les numéros de page. Utilisez des nombres et des plages comme 1-3, 5, 8-10.',
        errorOutOfRange: 'Un des numéros de page dépasse la fin de ce PDF.',
        errorSplit: 'La division a échoué. Réessayez avec un autre fichier.'
    }
}
