import type { Locale } from "@/content/i18n";

export type NoteKey =
  | "hero"
  | "about"
  | "geodoku"
  | "phaseDiversity"
  | "experienceCanal"
  | "experienceMdm"
  | "photos"
  | "debrief";

export type PreviewNoteReply = {
  author: string;
  time: string;
  body: string;
};

export type PreviewNote = {
  id: number;
  author: string;
  role?: string;
  time: string;
  body: string;
  replies?: PreviewNoteReply[];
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
        author: "@claire",
        role: "Design",
        time: "il y a 2j",
        body: "Très sobre, on dirait une landing de Série A. On attend le SaaS… tu vends quoi au juste ?",
      },
      about: {
        id: 2,
        author: "@maman",
        time: "il y a 1j",
        body: "Je confirme, je joue à Geodoku tous les jours. Par contre j'attends toujours l'outil pour payer moins d'impôts que tu m'avais promis.",
        replies: [
          {
            author: "@maman",
            time: "il y a 1j",
            body: "Bisous, maman",
          },
        ],
      },
      geodoku: {
        id: 3,
        author: "@matteo",
        role: "Produit",
        time: "il y a 5h",
        body: "Une centaine de joueurs par jour, gratuit, zéro pub, c'est presque suspect en 2026.",
      },
      phaseDiversity: {
        id: 4,
        author: "@papa",
        role: "Astronome",
        time: "il y a 3j",
        body: "Merci pour l'interface, c'est quand même autre chose que mes vieux scripts dans le terminal. Ça change la vie au labo.",
      },
      experienceCanal: {
        id: 5,
        author: "@m.meyne",
        role: "IUT d'Orsay",
        time: "il y a 4j",
        body: "On est bien loin des TP de dépôt de couches minces… j'avoue que je n'aurais pas misé là-dessus à l'époque, mais bien joué !",
      },
      experienceMdm: {
        id: 6,
        author: "@julien",
        role: "MdM",
        time: "il y a 6j",
        body: "Sympa la ligne sur ton stage chez nous. Par contre t'es parti en 2023 et tu me dois toujours un café.",
      },
      photos: {
        id: 7,
        author: "@victor",
        role: "Dev",
        time: "il y a 12h",
        body: "Attends, c'est vraiment toi qui as pris ces photos ? Je pensais que tu ne lâchais jamais ton ordi.",
      },
      debrief: {
        id: 8,
        author: "@concierge",
        role: "Bot",
        time: "à l'instant",
        body: "Certifié 0 donnée stockée avant qu'on me signale à la CNIL : tout reste dans ton onglet, puis j'oublie tout.",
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
        author: "@claire",
        role: "Design",
        time: "2d ago",
        body: "Super clean, looks like a Series A landing page. Waiting for the SaaS… what are you actually selling?",
      },
      about: {
        id: 2,
        author: "@mom",
        time: "1d ago",
        body: "Can confirm, I play Geodoku every day. Still waiting on that tax-saving app you promised me though.",
        replies: [
          {
            author: "@mom",
            time: "1d ago",
            body: "Love, Mom",
          },
        ],
      },
      geodoku: {
        id: 3,
        author: "@matteo",
        role: "Product",
        time: "5h ago",
        body: "Around a hundred daily players, free, zero ads: that's almost suspicious in 2026.",
      },
      phaseDiversity: {
        id: 4,
        author: "@dad",
        role: "Astronomer",
        time: "3d ago",
        body: "Thanks for building this interface, it's a world away from my old terminal scripts. Huge upgrade at the lab.",
      },
      experienceCanal: {
        id: 5,
        author: "@m.meyne",
        role: "IUT Orsay",
        time: "4d ago",
        body: "A long way from thin-film deposition lab sessions… honestly wouldn't have bet on this back then, well played!",
      },
      experienceMdm: {
        id: 6,
        author: "@julien",
        role: "MdM",
        time: "6d ago",
        body: "Nice shoutout to your internship with us. You did leave in 2023 still owing me a coffee though.",
      },
      photos: {
        id: 7,
        author: "@victor",
        role: "Dev",
        time: "12h ago",
        body: "Wait, you actually took these photos? I thought you never left your laptop.",
      },
      debrief: {
        id: 8,
        author: "@concierge",
        role: "Bot",
        time: "just now",
        body: "Certified zero data stored before someone reports me to the GDPR watchdogs: it all stays in your tab, then I forget everything.",
      },
    },
  },
};

export const PREVIEW_NOTES_COUNT = 8;
