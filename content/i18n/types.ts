import type { ProjectKind, ProjectSlug } from "../projects";
import type { Skin } from "../../components/skins/meta";

/**
 * Source de vérité des clés de traduction.
 * Ajouter une langue = créer `<locale>.ts` qui `satisfies Dictionary`
 * puis l'enregistrer dans `index.ts`.
 */
export type Dictionary = {
  meta: {
    title: string;
    description: string;
  };
  header: {
    skipToContent: string;
  };
  /** Libellés des positions du toggle de skin */
  skins: Record<Skin, string>;
  /** Métadonnées chronologiques des 4 époques (pilule, multitâche) */
  skinEras: Record<Skin, { year: string; subtitle: string }>;
  /** Le « pourquoi quatre interfaces » - l'unique encart du hero */
  manifesto: {
    punch: string;
    body: string;
  };
  /** Couche système neutre : pilule, multitâche, notification */
  system: {
    /** `{name}` et `{year}` remplacés à l'affichage */
    pillLabel: string;
    backToPage: string;
    switcherLabel: string;
    openCard: string;
    conciergeTitle: string;
    now: string;
    closeNotification: string;
    scrollTop: string;
  };
  /** Chrome du skin word (pastiche Word 97) */
  word: {
    docTitle: string;
    menus: string[];
    pageInfo: string;
    clippy: string;
    figure: string;
    switching: string;
    propertiesTitle: string;
    propertiesButton: string;
    tabGeneral: string;
    tabPreview: string;
    tabTech: string;
    noteLabel: string;
    stackLabel: string;
    repoLabel: string;
    urlLabel: string;
    okButton: string;
  };
  /** Chrome du skin markdown (lecteur .md épuré) */
  markdown: {
    fileName: string;
    raw: string;
    rendered: string;
    copy: string;
    copied: string;
    showImages: string;
    hideImages: string;
    tokensLabel: string;
  };
  hero: {
    hello: string;
    tagline: string;
    scroll: string;
  };
  personas: {
    linkedin: { label: string; tagline: string };
    github: { label: string; tagline: string };
    instagram: { label: string; tagline: string };
  };
  about: {
    number: string;
    title: string;
    /** Un paragraphe par entrée */
    body: string[];
  };
  experience: {
    number: string;
    title: string;
  };
  projects: {
    number: string;
    title: string;
    seeCode: string;
    seeLive: string;
    privateRepo: string;
    close: string;
    prevImage: string;
    nextImage: string;
    zoomImage: string;
    captures: string;
    kinds: Record<ProjectKind, string>;
    /** Dépli des projets secondaires sous les 4 phares */
    showMore: string;
    showLess: string;
    /** Accroche courte (1 phrase) affichée sur la carte et les lignes compactes */
    summaries: Record<ProjectSlug, string>;
    /** Description complète dans la fiche détail */
    items: Record<ProjectSlug, string>;
    /** Ce qu'il a appris ou prouvé - la voix perso, pas la fiche produit */
    takeaways: Record<ProjectSlug, string>;
  };
  photos: {
    number: string;
    title: string;
    showMore: string;
    showLess: string;
  };
  /** Le concierge : une seule voix, une présentation par thème */
  concierge: {
    mute: string;
    why: string;
    whyTitle: string;
    offline: string;
  };
  /** Le mot de la fin, écrit d'après la visite réelle */
  debrief: {
    number: string;
    title: string;
    loading: string;
    disclaimer: string;
  };
  contact: {
    number: string;
    title: string;
    catch: string;
    emailButton: string;
    cvButton: string;
    socialsLabel: string;
    marquee: string;
    addContact: string;
    qrHint: string;
  };
  footer: {
    credits: string;
  };
};
