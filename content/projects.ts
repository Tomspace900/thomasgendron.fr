import type { Locale } from "./i18n";

/**
 * Métadonnées des projets. Les textes vivent dans les fichiers de traduction
 * (`content/i18n/<locale>.ts`, clé `projects`), typés par `ProjectSlug` -
 * ajouter un projet ici force ses textes partout.
 */
export const PROJECT_SLUGS = [
  "geodoku",
  "phase-diversity",
  "cooked",
  "budgette",
  "sesame",
  "revision-droit",
  "tomato",
  "opheli",
] as const;

export type ProjectSlug = (typeof PROJECT_SLUGS)[number];

/** Nombre de projets phares affichés en vitrine avant « Voir plus de projets ». */
export const FEATURED_PROJECTS_COUNT = 4;

export type ProjectKind = "public" | "pro" | "perso" | "scolaire" | "archive";

export type ProjectAsset = {
  src: string;
  width: number;
  height: number;
};

export type ProjectSlide = ProjectAsset & {
  /** Courte légende discrète affichée sous la capture */
  label: Record<Locale, string>;
};

export type ProjectMedia = {
  /** Vignette desktop 16:10 affichée sur la carte */
  coverDesktop: ProjectAsset;
  /** Capture mobile unique affichée sur la carte en petit écran */
  coverMobile?: ProjectAsset;
  /** Teinte de fond studio derrière les écrans verticaux */
  backdrop: string;
  /** Liste ordonnée des captures (chacune dans son format le plus pertinent) */
  slides: ProjectSlide[];
};

export type ProjectExtraLink = {
  href: string;
  label: Record<Locale, string>;
};

export type Project = {
  slug: ProjectSlug;
  name: string;
  year: string;
  kind: ProjectKind;
  tags: string[];
  media?: ProjectMedia;
  repo?: string;
  live?: string;
  extraLink?: ProjectExtraLink;
};

type SlideSpec = [
  name: string,
  format: "desktop" | "mobile",
  fr: string,
  en: string,
];

function buildSlides(
  slug: string,
  specs: SlideSpec[],
  mobileHeight = 1688,
): ProjectSlide[] {
  return specs.map(([name, format, fr, en]) => ({
    src: `/images/projects/${slug}/${name}-${format}.webp`,
    width: format === "desktop" ? 1600 : 780,
    height: format === "desktop" ? 1000 : mobileHeight,
    label: { fr, en },
  }));
}

export const projects: Project[] = [
  {
    slug: "geodoku",
    name: "Geodoku",
    year: "2026",
    kind: "public",
    tags: ["React", "Convex", "PostHog"],
    media: {
      coverDesktop: {
        src: "/images/projects/geodoku/cover-desktop.webp",
        width: 1600,
        height: 1000,
      },
      coverMobile: {
        src: "/images/projects/geodoku/01-cover-mobile.webp",
        width: 780,
        height: 1688,
      },
      backdrop: "#f3f1ed",
      // 9 mobile / 4 desktop (~70 % mobile) : jeu & OTP mobile, stats & back-office desktop
      slides: buildSlides("geodoku", [
        ["01-cover", "mobile", "Grille du jour en cours", "Daily grid in progress"],
        ["02-recherche", "mobile", "Recherche floue de pays", "Fuzzy country search"],
        ["03-resultat", "mobile", "Score et partage", "Score & share"],
        ["05-solutions", "mobile", "Grille des solutions", "Solutions grid"],
        ["10-calque-erreurs", "mobile", "Carte thermique des erreurs", "Error heatmap layer"],
        ["04-comparaison", "mobile", "Distribution des scores", "Daily score distribution"],
        ["06-statistiques", "desktop", "Statistiques personnelles", "Personal statistics"],
        ["07-entrainement", "mobile", "Mode entraînement", "Practice mode"],
        ["08-dark-grille", "desktop", "Mode sombre, grille", "Dark mode, grid"],
        ["09-dark-stats", "mobile", "Mode sombre, statistiques", "Dark mode, stats"],
        ["11-connexion-otp", "mobile", "Connexion sans mot de passe (OTP)", "Passwordless sign-in (OTP)"],
        ["12-admin-planification", "desktop", "Back-office : planification & télémétrie", "Admin: scheduling & telemetry"],
        ["13-admin-sante", "desktop", "Back-office : santé du jeu", "Admin: game health"],
      ]),
    },
    repo: "https://github.com/Tomspace900/geodoku",
    live: "https://geodoku.app",
  },
  {
    slug: "phase-diversity",
    name: "Phase Diversity",
    year: "2025",
    kind: "pro",
    tags: ["React", "Python", "FastAPI"],
    media: {
      coverDesktop: {
        src: "/images/projects/phase-diversity/cover-desktop.webp",
        width: 1600,
        height: 1000,
      },
      backdrop: "#0b0e17",
      // 100 % desktop : outil scientifique de poste de travail
      slides: buildSlides("phase-diversity", [
        ["01-cover", "desktop", "Cartographie de phase & runs", "Phase maps & run history"],
        ["02-zernike-spectrum", "desktop", "Spectre modal de Zernike", "Zernike modal spectrum"],
        ["03-images-comparison", "desktop", "PSF observées, modèle et résidus", "Observed PSF, model & residuals"],
        ["04-setup-optics", "desktop", "Configuration optique & pupille ELT", "Optics setup & ELT pupil"],
        ["05-upload-fits", "desktop", "Import et inspection de cubes FITS", "FITS cube import & inspection"],
        ["06-sessions", "desktop", "Sessions multi-instruments", "Multi-instrument sessions"],
      ]),
    },
    repo: "https://github.com/Tomspace900/phase-diversity-monorepo",
    extraLink: {
      href: "https://github.com/ricogendron/phase-diversity",
      label: {
        fr: "Algorithme initial",
        en: "Original algorithm",
      },
    },
  },
  {
    slug: "cooked",
    name: "Cooked",
    year: "2026",
    kind: "perso",
    tags: ["React Native", "Convex", "STT / TTS"],
    media: {
      coverDesktop: {
        src: "/images/projects/cooked/cover-desktop.webp",
        width: 1600,
        height: 1000,
      },
      coverMobile: {
        src: "/images/projects/cooked/01-cover-mobile.webp",
        width: 780,
        height: 1741,
      },
      backdrop: "#140f0c",
      // 100 % mobile natif
      slides: buildSlides(
        "cooked",
        [
          ["01-cover", "mobile", "Proposition du soir", "Evening suggestion"],
          ["03-frigo", "mobile", "Le frigo vivant", "Living fridge"],
          ["05-cuisine-minuteur", "mobile", "Cuisine pas-à-pas & minuteur", "Step-by-step cooking & timer"],
          ["02-plat-midi", "mobile", "Lumière circadienne de midi", "Midday circadian light"],
          ["04-magasin", "mobile", "Liste de courses par rayon", "Grocery list by aisle"],
          ["06-ia-reflexion", "mobile", "Copilote IA en réflexion", "AI copilot thinking"],
          ["07-ia-reponse", "mobile", "Réponse contextuelle de l'agent IA", "Contextual AI agent response"],
        ],
        1741,
      ),
    },
    repo: "https://github.com/Tomspace900/cooked",
  },
  {
    slug: "budgette",
    name: "Budgette",
    year: "2026",
    kind: "perso",
    tags: ["React", "Convex", "Open Banking"],
    media: {
      coverDesktop: {
        src: "/images/projects/budgette/cover-desktop.webp",
        width: 1600,
        height: 1000,
      },
      coverMobile: {
        src: "/images/projects/budgette/01-cover-mobile.webp",
        width: 780,
        height: 1688,
      },
      backdrop: "#09090b",
      // ~50/50 : dashboards & graphes desktop, copilote IA / opérations / réglages mobile
      slides: buildSlides("budgette", [
        ["01-cover", "desktop", "Aperçu mensuel & rythme", "Monthly overview & pace"],
        ["09-copilote-ia", "mobile", "Copilote IA intégré", "Built-in AI copilot"],
        ["02-flux-depenses", "desktop", "Flux Sankey & catégories", "Sankey cashflow & categories"],
        ["10-classement-ia", "mobile", "Classement automatique par IA", "AI auto-categorisation"],
        ["11-sync-bancaire", "desktop", "Synchronisation bancaire Open Banking", "Open Banking sync"],
        ["03-tendances", "desktop", "Réel vs prévu sur 6 mois", "Actual vs planned (6 months)"],
        ["04-operations", "mobile", "Historique multi-comptes", "Multi-account transactions"],
        ["05-epargne", "mobile", "Patrimoine & matelas d'urgence", "Savings & emergency fund"],
        ["06-projection", "desktop", "Projection long terme", "Long-term projection"],
        ["07-reglages-budget", "mobile", "Configuration du budget", "Budget settings"],
        ["08-cover-light", "desktop", "Mode clair", "Light mode"],
      ]),
    },
  },
  {
    slug: "sesame",
    name: "Sésame",
    year: "2026",
    kind: "archive",
    tags: ["React 19", "Supabase", "Gemini"],
    repo: "https://github.com/Tomspace900/sesame",
  },
  {
    slug: "revision-droit",
    name: "Révisions",
    year: "2026",
    kind: "perso",
    tags: ["React 19", "PWA", "Gemini"],
  },
  {
    slug: "tomato",
    name: "Tomato",
    year: "2023",
    kind: "scolaire",
    tags: ["Next.js", "Supabase", "React Native"],
    repo: "https://github.com/victorbillaud/tomato",
    live: "https://tomato-snowy.vercel.app",
  },
  {
    slug: "opheli",
    name: "Opheli",
    year: "2022",
    kind: "archive",
    tags: ["React", "Express", "Mailing"],
    repo: "https://github.com/Tomspace900/opheli",
  },
];

export const featuredProjects = projects.slice(0, FEATURED_PROJECTS_COUNT);
export const secondaryProjects = projects.slice(FEATURED_PROJECTS_COUNT);
