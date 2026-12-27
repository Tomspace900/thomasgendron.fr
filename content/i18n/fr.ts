import type { Dictionary } from "./types";

export const fr = {
  meta: {
    title: "Thomas Gendron - Ingénieur full-stack",
    description:
      "Thomas Gendron - ingénieur full-stack entre Paris et Bordeaux. Un portfolio, quatre styles : Graphic, Vercel, Word 97 et .md.",
  },
  header: {
    skipToContent: "Aller au contenu",
  },
  skins: {
    word: "Word 97",
    riso: "Graphic",
    clean: "Vercel",
    markdown: ".md",
  },
  skinEras: {
    word: { year: "1997" },
    riso: { year: "2018" },
    clean: { year: "2024" },
    markdown: { year: "2026" },
  },
  system: {
    pillLabel: "Version {name}, {year}. Voir les 4 versions du site",
    pillTip: "Changer de style",
    pillCue: "Changer de style ↓",
    backToPage: "Revenir à la page",
    switcherLabel: "Les 4 versions du site",
    openCard: "Ouvrir la version {name}, {year}",
    conciergeTitle: "Concierge",
    now: "maintenant",
    closeNotification: "Fermer la notification",
    scrollTop: "Thomas Gendron, revenir en haut de la page",
  },
  word: {
    docTitle: "Microsoft Word - thomasgendron_CV_FINAL_v5(1).doc",
    menus: [
      "Fichier",
      "Édition",
      "Affichage",
      "Insertion",
      "Format",
      "Outils",
      "?",
    ],
    pageInfo: "Page 1 sur 1   Sec 1   À 2,5 cm   Li 1   Col 1",
    figure: "Figure",
    propertiesTitle: "Propriétés de",
    propertiesButton: "Propriétés…",
    tabGeneral: "Général",
    tabPreview: "Aperçu",
    tabTech: "Technique",
    noteLabel: "Note",
    stackLabel: "Stack",
    repoLabel: "Dépôt",
    urlLabel: "URL",
    okButton: "OK",
  },
  markdown: {
    fileName: "thomasgendron.md",
    raw: "Brut (.md)",
    rendered: "Rendu",
    copy: "Copier .md",
    copied: "Copié",
    showImages: "Afficher les images",
    hideImages: "Masquer les images",
    tokensLabel: "tokens",
  },
  hero: {
    hello: "Bonjour, je suis",
    tagline: "Ingénieur full-stack, entre Paris et Bordeaux.",
    scroll: "Faites défiler",
  },
  personas: {
    linkedin: { label: "LinkedIn", tagline: "Un peu plus formel" },
    github: { label: "GitHub", tagline: "Un peu plus technique" },
    instagram: { label: "Instagram", tagline: "Un peu plus personnel" },
  },
  about: {
    number: "01",
    title: "En bref",
    body: [
      "Je suis ingénieur full-stack chez Canal+ en semaine, et le reste du temps j'aime me creuser la tête pour donner vie à des idées de toutes sortes, plein de challenges où j'apprends énormément.",
      "J'ai donc un tiroir bien rempli de projets en pleine ébullition. Avec l'aide d'un bon nombre d'expressos sans sucre, quelques-uns ont fini par trouver de vrais utilisateurs, et non, ce n'est pas uniquement ma mère pour me faire plaisir !",
      "À côté de ça, il me reste encore un peu de temps pour mes premières amours : hésiter entre le documentaire ARTE sur l'épopée Cassini-Huygens et celui sur la migration des gnous au Serengeti, cuisiner un butter chicken, ou réserver un billet vers n'importe où sur ce globe où je ne suis pas encore allé.",
    ],
  },
  projects: {
    number: "02",
    title: "Mes projets",
    seeCode: "Voir le code",
    seeLive: "Voir en ligne",
    privateRepo: "Repo privé",
    close: "Fermer",
    prevImage: "Capture précédente",
    nextImage: "Capture suivante",
    zoomImage: "Voir en grand",
    captures: "captures",
    kinds: {
      public: "Public",
      pro: "Pro",
      perso: "Perso",
      scolaire: "Scolaire",
      archive: "Archivé",
    },
    showMore: "Voir plus de projets",
    showLess: "En voir moins",
    summaries: {
      geodoku:
        "Puzzle géographique quotidien en grille 3×3 : croiser des critères pour trouver neuf pays valides, généré automatiquement chaque matin.",
      "phase-diversity":
        "Outil recherche en astronomie : interface locale pour piloter un algorithme Python d'optique adaptative et reconstruire le front d'onde.",
      cooked:
        "Copilote culinaire vocal sur mobile : dicter ses courses et son frigo pour obtenir des recettes adaptées d'un repas à l'autre.",
      budgette:
        "Suivi multi-comptes sans tableur : synchro bancaire ou CSV, catégorisation automatique des dépenses et projections.",
      sesame:
        "Coffre-fort perso qui centralise achats, garanties et voyages depuis la boîte mail.",
      "revision-droit":
        "PWA mobile qui transforme un PDF de notes de cours en fiches, quiz et tuteur IA.",
      tomato:
        "Suivi d'objets perdus par QR code avec messagerie instantanée sans compte.",
      opheli:
        "Dématérialisation des ordonnances médicales entre médecin, patient, pharmacien et mutuelle.",
    },
    items: {
      geodoku:
        "Puzzle géographique quotidien : une grille de 3×3 pays à remplir en croisant des critères. Algorithmes de génération et planification des grilles autonomes côté serveur. UI/UX, référencement, monitoring, etc.",
      "phase-diversity":
        "Interface locale conçue pour des chercheurs en astrophysique autour d'un algorithme Python de diversité de phase. Import d'images FITS défocalisées, configuration du banc optique (VLT, ELT...), comparaison multi-runs côte à côte, arbre des itérations, logs du solveur en direct, etc.",
      cooked:
        "Copilote culinaire vocal sur mobile : on lui dicte ses courses, ce qu'il reste dans le frigo, et il propose des recettes adaptées en gardant la mémoire d'un repas à l'autre.",
      budgette:
        "Appli perso pour suivre tous ses comptes au même endroit : synchro bancaire ou imports CSV, catégorisation automatique des dépenses et projections.",
      tomato:
        "Suivi d'objets perdus par QR code avec messagerie instantanée sans compte. Web et mobile.",
      "revision-droit":
        "PWA mobile-first qui transforme un PDF de prises de notes de cours en une application complète de révision : fiches de cours, notions, lexique, quiz vrai/faux, mises en situation, questions ouvertes, et chatbot IA pour toute question.",
      sesame:
        "Coffre-fort personnel : détecte achats, abonnements, voyages et réservations depuis la boîte mail et centralise en dossiers. Permet de savoir quand les garanties expirent, les livraisons de colis, retrouver une réservation d'hôtel, etc.",
      opheli:
        "Dématérialisation des ordonnances médicales : accès quadri-parties (médecin, patient, pharmacien, mutuelles). Une entité numérique qui supporte les renouvellements, médicaments génériques, suivis de remboursement, etc.",
    },
    takeaways: {
      geodoku:
        "Mon premier projet perso poussé aussi loin. Une production qui tourne, autour de 100 joueurs chaque jour. J'en suis fier.",
      "phase-diversity":
        "Développé d'abord pour mon père, astronome, puis refondu et distribué en paquet pip (phase-diversity-app). L'outil tourne volontairement en local : c'est modulable pour les chercheurs, qui peuvent modifier l'algorithme cœur en direct, et surtout leurs données et images peuvent être sensibles et ne quittent jamais leur machine.",
      cooked:
        "Pensé pour être utilisé les mains dans la farine. Encore en construction avec l'envie de le rendre public plus tard : un vrai terrain de jeu autour des interfaces vocales et de la mémoire conversationnelle.",
      budgette:
        "Né d'une frustration avec les tableurs. Beaucoup appris sur l'agrégation bancaire et la modélisation de flux financiers.",
      tomato:
        "Projet d'école, le jury nous a poussés à amener le produit sur le marché, propositions à l'appui. Mais encore trop étudiant pour aller au bout de l'idée.",
      "revision-droit":
        "Vibe-codé en quelques jours pour les partiels de ma copine. Étonnamment efficace et utile pour le peu de temps passé dessus.",
      sesame:
        "Marche très bien pour une utilisation personnelle, mais le coût IA n'aurait pas été viable pour déployer à grande échelle.",
      opheli:
        "Mon plus vieux projet ici, le premier mené jusqu'au bout : vidéo de communication, données de santé. Pas destiné à la production mais très formateur.",
    },
  },
  experience: {
    number: "03",
    title: "Mon parcours",
  },
  photos: {
    number: "04",
    title: "Plus personnel",
    showMore: "Voir plus de photos",
    showLess: "En voir moins",
  },
  concierge: {
    mute: "Ne plus me déranger",
    why: "Comment je sais ça",
    offline: "réplique écrite d'avance (pas de clé API)",
    introNotes: [
      "Ce site a plusieurs visages… On remonte dans le temps ?",
      "Toujours en {year}. La version 1997 mérite au moins un coup d'œil.",
      "Même contenu, autre époque : {othersOr}, au choix.",
    ],
    skinNotes: {
      word: "Même contenu, version 1997. Il ne manque que le trombone, et je vous l'épargne.",
      riso: "Même contenu, autre costume : de l'encre partout. C'est tout le principe.",
      clean:
        "Même contenu, en version sobre. On dirait une startup qui vient de lever des fonds.",
      markdown:
        "Même contenu, en texte brut. Un contenu, quatre styles : celui-là ne triche pas.",
    },
  },
  debrief: {
    number: "05",
    title: "Le mot de la fin",
    loading: "Relecture de votre visite…",
    disclaimer:
      "Écrit à l'instant d'après votre visite. Rien n'est enregistré : tout vit dans votre onglet.",
  },
  contact: {
    number: "06",
    title: "Me contacter",
    catch:
      "Une question ? Un projet ? Un poste de CTO ? Peut-être juste une envie de dire bonjour ?",
    emailButton: "M'écrire un email",
    cvButton: "Télécharger mon CV",
    socialsLabel: "Réseaux sociaux",
    marquee: "Ouvert aux propositions",
    addContact: "Ajouter aux contacts",
    qrHint: "Scannez avec votre téléphone : ma fiche s'ouvre directement dans vos contacts.",
  },
  footer: {
    credits: "Conçu et développé par Thomas Gendron",
  },
} satisfies Dictionary;
