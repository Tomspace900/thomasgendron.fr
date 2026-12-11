import type { Locale } from "@/content/i18n";

export type NoteKey =
  | "hero"
  | "about"
  | "geodoku"
  | "phaseDiversity"
  | "experience"
  | "photos"
  | "debrief"
  | "contact"
  | "footer";

export type PreviewNote = {
  id: number;
  author: string;
  file: string;
  body: string;
};

export type CleanAccent = "blue" | "cyan" | "violet" | "emerald";
export type CleanBeamLevel = "normal" | "vivid" | "max";
export type CleanContrastLevel = "normal" | "high";
export type CleanFontStyle = "sans" | "mono";

type CleanCopy = {
  hero: {
    meta: string;
    primaryCta: string;
    secondaryCta: string;
  };
  header: {
    toggleTheme: string;
  };
  about: {
    roleLabel: string;
    roleSub: string;
    locationLabel: string;
    locationValue: string;
    locationSub: string;
    availabilityLabel: string;
    availabilityValue: string;
    portfolioLabel: string;
    portfolioUnit: string;
    portfolioStack: string;
  };
  projects: {
    all: string;
    stackLabel: string;
    reset: string;
    empty: string;
  };
  experience: {
    production: string;
    education: string;
    internship: string;
    exchange: string;
  };
  photos: {
    landscape: string;
    portrait: string;
    close: string;
  };
  debrief: {
    waiting: string;
    streaming: string;
    done: string;
    tabText: string;
    tabJson: string;
  };
  contact: {
    copyLabel: string;
    copiedLabel: string;
  };
  footer: {
    status: string;
  };
  toolbar: {
    xray: string;
    notes: string;
    tint: string;
    logs: string;
    collapse: string;
    expand: string;
    xrayTitle: string;
    xrayHoverLabel: string;
    xrayHoverIdle: string;
    layerSpecs: string;
    layerTypo: string;
    layerBox: string;
    layerGuides: string;
    tintTitle: string;
    tintAccent: string;
    tintBeam: string;
    tintRadius: string;
    tintFont: string;
    tintContrast: string;
    beamLevels: Record<CleanBeamLevel, string>;
    contrastLevels: Record<CleanContrastLevel, string>;
    fontStyles: Record<CleanFontStyle, string>;
    accents: Record<CleanAccent, string>;
    logsTitle: string;
    logsEmpty: string;
    vitalsTitle: string;
    vitalsDom: string;
    vitalsCls: string;
    vitalsLcp: string;
    vitalsCommit: string;
    vitalsRuntime: string;
  };
  concierge: {
    xrayOpen: string;
    notesOpen: string;
  };
  notes: Record<NoteKey, PreviewNote>;
};

export const cleanCopy: Record<Locale, CleanCopy> = {
  fr: {
    hero: {
      meta: "Full-Stack Engineer · Paris & Bordeaux · Canal+",
      primaryCta: "Découvrir mes projets",
      secondaryCta: "Me contacter",
    },
    header: {
      toggleTheme: "Basculer entre le thème clair et sombre",
    },
    about: {
      roleLabel: "Poste actuel",
      roleSub: "Ingénieur full-stack",
      locationLabel: "Localisation",
      locationValue: "Bordeaux",
      locationSub: "France",
      availabilityLabel: "Disponibilité",
      availabilityValue: "Ouvert",
      portfolioLabel: "Portfolio",
      portfolioUnit: "projets",
      portfolioStack: "TypeScript · React · Python",
    },
    projects: {
      all: "Tous",
      stackLabel: "Stack :",
      reset: "Réinitialiser",
      empty: "Aucun projet ne combine ces critères.",
    },
    experience: {
      production: "PRODUCTION",
      education: "FORMATION",
      internship: "STAGE",
      exchange: "ÉCHANGE",
    },
    photos: {
      landscape: "PAYSAGE",
      portrait: "PORTRAIT",
      close: "Fermer la photo",
    },
    debrief: {
      waiting: "en attente de lecture…",
      streaming: "streaming…",
      done: "200 OK · stream terminé",
      tabText: "Texte",
      tabJson: "JSON",
    },
    contact: {
      copyLabel: "Copier l'adresse email",
      copiedLabel: "Copié",
    },
    footer: {
      status: "All systems operational · cdg1",
    },
    toolbar: {
      xray: "X-Ray",
      notes: "Notes",
      tint: "Teinte",
      logs: "Logs",
      collapse: "Replier la barre d'outils",
      expand: "Ouvrir la barre d'outils Vercel",
      xrayTitle: "Mode X-Ray Blueprint",
      xrayHoverLabel: "Bloc inspecté",
      xrayHoverIdle: "survolez un bloc",
      layerSpecs: "Specs & cotes px",
      layerTypo: "Anatomie typo",
      layerBox: "Box-model padding",
      layerGuides: "Règle & axes curseur",
      tintTitle: "Teinte & Style",
      tintAccent: "Couleur d'accent",
      tintBeam: "Intensité du faisceau",
      tintRadius: "Coins",
      tintFont: "Typographie",
      tintContrast: "Contraste",
      beamLevels: {
        normal: "Normal",
        vivid: "Vif",
        max: "Abusé",
      },
      contrastLevels: {
        normal: "Normal",
        high: "Élevé",
      },
      fontStyles: {
        sans: "Sans",
        mono: "Mono",
      },
      accents: {
        blue: "Bleu",
        cyan: "Cyan",
        violet: "Violet",
        emerald: "Émeraude",
      },
      logsTitle: "Edge Runtime Logs",
      logsEmpty: "En attente d'événements…",
      vitalsTitle: "Speed Insights",
      vitalsDom: "DOM Ready",
      vitalsCls: "CLS",
      vitalsLcp: "LCP",
      vitalsCommit: "Commit",
      vitalsRuntime: "Next 16.2 · React 19",
    },
    concierge: {
      xrayOpen: "Vous inspectez les coutures. Ça se tient.",
      notesOpen: "Mode coulisses activé. Quelques notes en marge de la PR.",
    },
    notes: {
      hero: {
        id: 1,
        author: "Thomas · PR #10",
        file: "Hero.tsx",
        body: "Faisceau conique bleu-cyan en sombre, prisme léger en clair via light-dark(). Zéro image, 100 % CSS, pensé pour rester lisible même en miniature dans le multitâche.",
      },
      about: {
        id: 2,
        author: "Thomas · Design",
        file: "About.tsx",
        body: "Les 4 cartes Bento résument l'essentiel (poste, localisation, dispo, stack) avec le même spotlight curseur 1px que les projets. Le reste de la bio est garanti sans jargon LinkedIn.",
      },
      geodoku: {
        id: 3,
        author: "Thomas · Produit",
        file: "projects.ts",
        body: "Geodoku tourne autour de 100 joueurs quotidiens, zéro pub, avec une grille générée chaque matin par un cron Convex. Le premier side-project sorti du tiroir.",
      },
      phaseDiversity: {
        id: 4,
        author: "Thomas · Optique",
        file: "phase-diversity",
        body: "Conçu pour mon père astronome : une interface web réactive autour d'un algorithme Python de reconstruction de front d'onde.",
      },
      experience: {
        id: 5,
        author: "Thomas · Motion",
        file: "Experience.tsx",
        body: "Le rail vertical suit l'avancement du scroll dans la section Parcours. De la physique à l'IUT d'Orsay jusqu'au broadcast live chez Canal+.",
      },
      photos: {
        id: 6,
        author: "Thomas · Galerie",
        file: "Photos.tsx",
        body: "Grille CSS dense qui cale automatiquement les paysages sur 2 colonnes et les portraits sur 1 colonne, avec lightbox <dialog> native au clic.",
      },
      debrief: {
        id: 7,
        author: "Concierge · Edge",
        file: "Debrief.tsx",
        body: "Rien n'est stocké en base : le debrief est généré à la découverte de la section depuis les signaux de ton onglet, puis révélé mot à mot. L'onglet JSON montre le payload brut.",
      },
      contact: {
        id: 8,
        author: "Thomas · UX",
        file: "Contact.tsx",
        body: "Le bouton Ajouter aux contacts génère un QR code SVG côté serveur vers une vraie vCard (/contact.vcf), encadré en blanc même en mode sombre pour rester scannable.",
      },
      footer: {
        id: 9,
        author: "Thomas · Architecture",
        file: "globals.css",
        body: "Un même contenu, 4 skins servis au niveau serveur via cookie. Ici, toute la palette repose sur light-dark() et data-color-scheme sans flash au chargement.",
      },
    },
  },
  en: {
    hero: {
      meta: "Full-Stack Engineer · Paris & Bordeaux · Canal+",
      primaryCta: "Explore projects",
      secondaryCta: "Get in touch",
    },
    header: {
      toggleTheme: "Toggle light and dark theme",
    },
    about: {
      roleLabel: "Current role",
      roleSub: "Full-stack engineer",
      locationLabel: "Location",
      locationValue: "Bordeaux",
      locationSub: "France",
      availabilityLabel: "Availability",
      availabilityValue: "Open",
      portfolioLabel: "Portfolio",
      portfolioUnit: "projects",
      portfolioStack: "TypeScript · React · Python",
    },
    projects: {
      all: "All",
      stackLabel: "Stack:",
      reset: "Reset",
      empty: "No projects match this combination.",
    },
    experience: {
      production: "PRODUCTION",
      education: "EDUCATION",
      internship: "INTERNSHIP",
      exchange: "EXCHANGE",
    },
    photos: {
      landscape: "LANDSCAPE",
      portrait: "PORTRAIT",
      close: "Close photo",
    },
    debrief: {
      waiting: "waiting for viewport…",
      streaming: "streaming…",
      done: "200 OK · stream complete",
      tabText: "Text",
      tabJson: "JSON",
    },
    contact: {
      copyLabel: "Copy email address",
      copiedLabel: "Copied",
    },
    footer: {
      status: "All systems operational · cdg1",
    },
    toolbar: {
      xray: "X-Ray",
      notes: "Notes",
      tint: "Tint",
      logs: "Logs",
      collapse: "Collapse toolbar",
      expand: "Expand Vercel toolbar",
      xrayTitle: "X-Ray Blueprint Mode",
      xrayHoverLabel: "Inspected block",
      xrayHoverIdle: "hover any block",
      layerSpecs: "Specs & px guides",
      layerTypo: "Type anatomy",
      layerBox: "Box-model padding",
      layerGuides: "Ruler & cursor axes",
      tintTitle: "Tint & Style",
      tintAccent: "Accent color",
      tintBeam: "Beam intensity",
      tintRadius: "Corners",
      tintFont: "Typography",
      tintContrast: "Contrast",
      beamLevels: {
        normal: "Normal",
        vivid: "Vivid",
        max: "Overdrive",
      },
      contrastLevels: {
        normal: "Normal",
        high: "High",
      },
      fontStyles: {
        sans: "Sans",
        mono: "Mono",
      },
      accents: {
        blue: "Blue",
        cyan: "Cyan",
        violet: "Violet",
        emerald: "Emerald",
      },
      logsTitle: "Edge Runtime Logs",
      logsEmpty: "Waiting for events…",
      vitalsTitle: "Speed Insights",
      vitalsDom: "DOM Ready",
      vitalsCls: "CLS",
      vitalsLcp: "LCP",
      vitalsCommit: "Commit",
      vitalsRuntime: "Next 16.2 · React 19",
    },
    concierge: {
      xrayOpen: "Inspecting the seams. Fair enough.",
      notesOpen: "Director's notes enabled. A few margin comments from the PR.",
    },
    notes: {
      hero: {
        id: 1,
        author: "Thomas · PR #10",
        file: "Hero.tsx",
        body: "Conic blue-cyan beam in dark mode, airy prism in light mode via light-dark(). Zero images, pure CSS, designed to stay legible even scaled down in the multitasking switcher.",
      },
      about: {
        id: 2,
        author: "Thomas · Design",
        file: "About.tsx",
        body: "The 4 Bento cards sum up the essentials (role, location, availability, stack) with the same 1px cursor spotlight as Projects. Bio guaranteed free of corporate buzzwords.",
      },
      geodoku: {
        id: 3,
        author: "Thomas · Product",
        file: "projects.ts",
        body: "Geodoku runs with ~100 daily players, zero ads, and a daily grid generated every morning by a Convex cron. The first side project to escape the drawer.",
      },
      phaseDiversity: {
        id: 4,
        author: "Thomas · Optics",
        file: "phase-diversity",
        body: "Built for my father, an astronomer: a responsive web workstation wrapping a Python wavefront reconstruction algorithm.",
      },
      experience: {
        id: 5,
        author: "Thomas · Motion",
        file: "Experience.tsx",
        body: "The vertical rail fills in sync with scroll progress through the Experience section. From physics metrology at IUT Orsay to live broadcast apps at Canal+.",
      },
      photos: {
        id: 6,
        author: "Thomas · Gallery",
        file: "Photos.tsx",
        body: "CSS dense grid automatically spanning landscape shots across 2 columns and portraits across 1, with a native <dialog> lightbox on click.",
      },
      debrief: {
        id: 7,
        author: "Concierge · Edge",
        file: "Debrief.tsx",
        body: "Nothing is saved to a database: the closing note is generated when you reach this section from your tab signals, then streamed token by token. Toggle JSON to inspect the raw payload.",
      },
      contact: {
        id: 8,
        author: "Thomas · UX",
        file: "Contact.tsx",
        body: "Add to Contacts renders a server-generated SVG QR code pointing to a real vCard (/contact.vcf), framed in white even in dark mode so cameras always scan it cleanly.",
      },
      footer: {
        id: 9,
        author: "Thomas · Architecture",
        file: "globals.css",
        body: "One content source, 4 server-rendered skins via cookie. Here, the whole palette runs on light-dark() and data-color-scheme with zero flash on load.",
      },
    },
  },
};

export const PREVIEW_NOTES_COUNT = 9;
