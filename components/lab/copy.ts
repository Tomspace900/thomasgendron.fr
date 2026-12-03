import type { Locale } from "@/content/i18n";

/**
 * Textes du bac à sable /lab uniquement. Volontairement hors de
 * `content/i18n` : le jour où une direction est retenue, seuls ses libellés
 * rejoindront le vrai dictionnaire.
 */
const fr = {
  lab: {
    title: "Lab · Changer d'époque",
    intro:
      "Trois prototypes jouables pour faire comprendre le concept en deux secondes : même contenu, quatre époques du web. Ouvrez-les sur votre téléphone.",
    back: "Lab",
    replay: "Rejouer l'arrivée",
    open: "Ouvrir",
    gesture: "Geste",
    bet: "Le pari",
    risk: "Le risque",
  },
  store: {
    name: "Le Store",
    tagline: "Un cordon pend de l'écran. On tire, l'époque suivante descend sur le même contenu.",
    gesture: "Tirer vers le bas (ou toucher le cordon)",
    bet: "Un objet physique que tout le monde sait manipuler, et la ligne de coupe qui traverse votre nom montre le concept sans un mot.",
    risk: "Séquentiel : trois tirages pour atteindre la dernière époque.",
    pull: "Tirez",
    pullTo: (year: string) => `Tirer le store : passer en ${year}`,
  },
  holo: {
    name: "La Carte holo",
    tagline: "Votre identité en carte de collection à quatre éditions. On l'incline, elle change d'époque comme une carte lenticulaire.",
    gesture: "Incliner le téléphone, glisser la carte, ou la survoler",
    bet: "Le gyroscope crée l'effet « attends, quoi ?! » et la carte devient l'objet qu'on a envie de montrer.",
    risk: "Sur iPhone, l'inclinaison demande une autorisation système ; le glisser reste le geste par défaut.",
    tiltHint: "Penchez votre téléphone",
    dragHint: "Glissez la carte",
    hoverHint: "Survolez la carte",
    enableTilt: "Activer l'inclinaison",
    tapToEnter: "Touchez pour entrer",
    readEdition: (year: string) => `Lire l'édition ${year}`,
    edition: "Édition",
    collect: (year: string) => `Choisir l'édition ${year}`,
  },
  fouille: {
    name: "La Fouille",
    tagline: "Le site est un sol stratifié. On gratte le présent avec une pièce et on descend jusqu'en 1997.",
    gesture: "Frotter la pièce sur l'écran (ou le doigt, à l'horizontale)",
    bet: "Le geste le plus satisfaisant du mobile (le ticket à gratter) et un mélange d'époques visible dès la première trace.",
    risk: "Plus lent pour qui veut juste lire, et le grattage cohabite avec le défilement : on gratte à l'horizontale, on défile à la verticale.",
    scratch: "Grattez",
    coinLabel: (year: string) => `Pièce de ${year} : la frotter sur l'écran pour gratter jusqu'en ${year}`,
    depth: "Strates",
    digTo: (year: string) => `Creuser jusqu'en ${year}`,
  },
};

const en: typeof fr = {
  lab: {
    title: "Lab · Switching eras",
    intro:
      "Three playable prototypes to get the concept across in two seconds: same content, four eras of the web. Open them on your phone.",
    back: "Lab",
    replay: "Replay the landing",
    open: "Open",
    gesture: "Gesture",
    bet: "The bet",
    risk: "The risk",
  },
  store: {
    name: "The Blind",
    tagline: "A pull cord hangs from the screen. Pull it and the next era rolls down over the same content.",
    gesture: "Pull down (or tap the cord)",
    bet: "A physical object everyone knows how to use, and the cut line crossing your name explains the concept without a word.",
    risk: "Sequential: three pulls to reach the last era.",
    pull: "Pull",
    pullTo: (year: string) => `Pull the blind: switch to ${year}`,
  },
  holo: {
    name: "The Holo Card",
    tagline: "Your identity as a collectible card in four editions. Tilt it and it shifts era like a lenticular print.",
    gesture: "Tilt the phone, drag the card, or hover it",
    bet: "The gyroscope triggers the 'wait, what?!' moment and the card becomes the thing people want to show around.",
    risk: "On iPhone, tilt needs a system permission; dragging stays the default gesture.",
    tiltHint: "Tilt your phone",
    dragHint: "Drag the card",
    hoverHint: "Hover the card",
    enableTilt: "Enable tilt",
    tapToEnter: "Tap to enter",
    readEdition: (year: string) => `Read the ${year} edition`,
    edition: "Edition",
    collect: (year: string) => `Pick the ${year} edition`,
  },
  fouille: {
    name: "The Dig",
    tagline: "The site is layered ground. Scratch the present with a coin and dig all the way down to 1997.",
    gesture: "Rub the coin on the screen (or your finger, sideways)",
    bet: "The most satisfying gesture on mobile (the scratch card) and a mix of eras visible from the very first stroke.",
    risk: "Slower for people who just want to read, and scratching shares the screen with scrolling: rub sideways, scroll vertically.",
    scratch: "Scratch",
    coinLabel: (year: string) => `Coin from ${year}: rub it on the screen to dig down to ${year}`,
    depth: "Layers",
    digTo: (year: string) => `Dig down to ${year}`,
  },
};

export const labCopy: Record<Locale, typeof fr> = { fr, en };

export type LabCopy = typeof fr;
