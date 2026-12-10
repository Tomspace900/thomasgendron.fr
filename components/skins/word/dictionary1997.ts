import type { Locale } from "@/content/i18n";

export type DictEntry = {
  /** Mot exact tel qu'il apparaît dans le portfolio */
  term: string;
  /** Suggestions 1997 (la première est utilisée par « Tout traduire en 1997 ») */
  suggestions: readonly [string, ...string[]];
  /** Courte note d'époque affichée dans le menu contextuel */
  note: string;
  /** Présent sur la page principale (hors projets secondaires / modales) */
  onMainPage?: boolean;
};

/**
 * Dictionnaire d'anachronismes 1997 calé sur le vrai contenu du portfolio.
 * Ordonné du plus long au plus court pour éviter qu'un sous-mot (« React »)
 * ne coupe une expression composée (« React Native »).
 */
export const DICT_1997: Record<Locale, readonly DictEntry[]> = {
  fr: [
    {
      term: "butter chicken",
      suggestions: ["poulet au beurre", "blanquette de volaille"],
      note: "Anglicisme culinaire inconnu en 1997.",
      onMainPage: true,
    },
    {
      term: "Open Banking",
      suggestions: ["Banque ouverte", "Chéquier postal"],
      note: "Concept bancaire futuriste.",
      onMainPage: true,
    },
    {
      term: "React Native",
      suggestions: ["Réacteur Natif", "Réactif Natif"],
      note: "Inexistant avant 2015.",
      onMainPage: true,
    },
    {
      term: "full-stack",
      suggestions: ["pile complète", "informaticien polyvalent"],
      note: "Terme apparu après 2008.",
      onMainPage: true,
    },
    {
      term: "e-commerce",
      suggestions: ["3615 Téléachat", "vente par correspondance"],
      note: "Préférer « commerce sur Minitel ».",
      onMainPage: true,
    },
    {
      term: "monitoring",
      suggestions: ["moniteur CRT", "écran cathodique"],
      note: "Anglicisme technique.",
    },
    {
      term: "Vibe-codé",
      suggestions: ["Vive le code", "Codé à l'instinct"],
      note: "Néologisme 2025 détecté.",
    },
    {
      term: "Instagram",
      suggestions: ["Kodak Instantané", "Album photo"],
      note: "Service photo inexistant en 1997.",
      onMainPage: true,
    },
    {
      term: "Supabase",
      suggestions: ["Super-base", "Soupe à base"],
      note: "Base de données non répertoriée.",
    },
    {
      term: "Budgette",
      suggestions: ["Baguette", "Livre de comptes"],
      note: "Mot absent du dictionnaire.",
      onMainPage: true,
    },
    {
      term: "React 19",
      suggestions: ["Réacteur 19", "Réaction 19"],
      note: "Version anachronique.",
    },
    {
      term: "LinkedIn",
      suggestions: ["Pages Jaunes", "Annuaire PTT"],
      note: "Réseau professionnel inconnu.",
      onMainPage: true,
    },
    {
      term: "Geodoku",
      suggestions: ["Géologue", "Atlas Larousse"],
      note: "Absent de Microsoft Encarta 97.",
      onMainPage: true,
    },
    {
      term: "PostHog",
      suggestions: ["Porc-épic", "Poste-cochon"],
      note: "Animal non reconnu.",
      onMainPage: true,
    },
    {
      term: "FastAPI",
      suggestions: ["Fast-food", "Apiculteur"],
      note: "Acronyme inconnu en 1997.",
      onMainPage: true,
    },
    {
      term: "Next.js",
      suggestions: ["Suivant.doc", "Prochain.exe"],
      note: "Extension de fichier suspecte.",
    },
    {
      term: "QR code",
      suggestions: ["code-barres", "télégramme"],
      note: "Inconnu du grand public en 1997.",
    },
    {
      term: "chatbot",
      suggestions: ["chabot (poisson)", "répondeur vocal"],
      note: "Terme de science-fiction.",
    },
    {
      term: "Cooked",
      suggestions: ["Cuit", "Cocotte-minute"],
      note: "Mot anglais non traduit.",
      onMainPage: true,
    },
    {
      term: "Convex",
      suggestions: ["Convexe", "Convoi"],
      note: "Orthographe anglaise.",
      onMainPage: true,
    },
    {
      term: "Gemini",
      suggestions: ["Gémeaux", "Programme spatial"],
      note: "Signe astrologique ?",
    },
    {
      term: "GitHub",
      suggestions: ["Disquette 3,5\"", "Gîte-au-pub"],
      note: "Site web introuvable sur Altavista.",
      onMainPage: true,
    },
    {
      term: "React",
      suggestions: ["Réacteur", "Réactif"],
      note: "Bibliothèque inexistante avant 2013.",
      onMainPage: true,
    },
    {
      term: "ARCOM",
      suggestions: ["CSA", "ORTF"],
      note: "En 1997, le régulateur s'appelle le CSA.",
      onMainPage: true,
    },
    {
      term: "UI/UX",
      suggestions: ["Minitel", "interface 3615"],
      note: "Sigle anachronique.",
    },
    {
      term: "PWA",
      suggestions: ["P.T.T.", "CD-ROM"],
      note: "Sigle inconnu de Windows 95.",
    },
  ],
  en: [
    {
      term: "butter chicken",
      suggestions: ["buttered poultry", "chicken stew"],
      note: "Unusual dish for 1997 office prose.",
      onMainPage: true,
    },
    {
      term: "Open Banking",
      suggestions: ["Open Baking", "Chequebook"],
      note: "Futuristic banking term.",
      onMainPage: true,
    },
    {
      term: "React Native",
      suggestions: ["Native Reactor", "Reactive Native"],
      note: "Did not exist before 2015.",
      onMainPage: true,
    },
    {
      term: "full-stack",
      suggestions: ["full haystack", "all-purpose"],
      note: "Term coined after 2008.",
      onMainPage: true,
    },
    {
      term: "e-commerce",
      suggestions: ["mail-order catalog", "teletext shopping"],
      note: "Try 'catalogue sales'.",
      onMainPage: true,
    },
    {
      term: "monitoring",
      suggestions: ["CRT monitor", "cathode tube"],
      note: "Hardware spelling preferred.",
    },
    {
      term: "Vibe-coded",
      suggestions: ["Vibra-coded", "Coded by intuition"],
      note: "2025 neologism detected.",
    },
    {
      term: "Instagram",
      suggestions: ["Polaroid", "Kodak Instant"],
      note: "Unknown photo service.",
      onMainPage: true,
    },
    {
      term: "Supabase",
      suggestions: ["Superbase", "Soup base"],
      note: "Database not in Office 97.",
    },
    {
      term: "Budgette",
      suggestions: ["Baguette", "Ledger book"],
      note: "Word not in dictionary.",
      onMainPage: true,
    },
    {
      term: "React 19",
      suggestions: ["Reactor 19", "Reaction 19"],
      note: "Anachronistic version.",
    },
    {
      term: "LinkedIn",
      suggestions: ["Rolodex", "Yellow Pages"],
      note: "Unknown network.",
      onMainPage: true,
    },
    {
      term: "QR codes",
      suggestions: ["barcodes", "Morse codes"],
      note: "Not widely known in 1997.",
    },
    {
      term: "Geodoku",
      suggestions: ["Geologist", "Encarta Atlas"],
      note: "Missing from Encarta 97.",
      onMainPage: true,
    },
    {
      term: "PostHog",
      suggestions: ["Post Office", "Hedgehog"],
      note: "Unrecognized mammal.",
      onMainPage: true,
    },
    {
      term: "FastAPI",
      suggestions: ["Fast Ape", "Fast-food"],
      note: "Unknown acronym in 1997.",
      onMainPage: true,
    },
    {
      term: "Next.js",
      suggestions: ["Next.doc", "Next.exe"],
      note: "Suspicious file extension.",
    },
    {
      term: "chatbot",
      suggestions: ["chatterbox", "answering machine"],
      note: "Science-fiction term.",
    },
    {
      term: "Cooked",
      suggestions: ["Crooked", "Overcooked"],
      note: "Unexpected title.",
      onMainPage: true,
    },
    {
      term: "Convex",
      suggestions: ["Convex lens", "Convoy"],
      note: "Optical term?",
      onMainPage: true,
    },
    {
      term: "Gemini",
      suggestions: ["Gemini (astrology)", "Project Gemini"],
      note: "Zodiac sign?",
    },
    {
      term: "GitHub",
      suggestions: ["3.5\" Floppy Disk", "Hubcap"],
      note: "Not indexed on AltaVista.",
      onMainPage: true,
    },
    {
      term: "React",
      suggestions: ["Reactor", "Reactive"],
      note: "Did not exist before 2013.",
      onMainPage: true,
    },
    {
      term: "UI/UX",
      suggestions: ["GUI", "Teletext menu"],
      note: "Anachronistic abbreviation.",
    },
    {
      term: "PWA",
      suggestions: ["P.D.A.", "CD-ROM"],
      note: "Unknown acronym in Windows 95.",
    },
  ],
};

export const GRAMMAR_1997: Record<
  Locale,
  { fragment: string; note: string; suggestion: string }
> = {
  fr: {
    fragment: "Une question\u00A0? Un projet\u00A0? Un poste de CTO\u00A0?",
    note: "Grammaire : Phrase sans verbe.",
    suggestion:
      "Avez-vous une question, un projet ou un poste de directeur informatique\u00A0?",
  },
  en: {
    fragment: "A question? A project? A CTO role?",
    note: "Grammar: Fragment (consider revising).",
    suggestion:
      "Do you have a question, a project, or a systems administrator role?",
  },
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const REGEX_CACHE = new Map<Locale, RegExp>();
const ENTRY_MAP_CACHE = new Map<Locale, Map<string, DictEntry>>();

export function getEntryMap(locale: Locale): Map<string, DictEntry> {
  let map = ENTRY_MAP_CACHE.get(locale);
  if (!map) {
    map = new Map(DICT_1997[locale].map((e) => [e.term.toLowerCase(), e]));
    ENTRY_MAP_CACHE.set(locale, map);
  }
  return map;
}

export function getDictRegex(locale: Locale): RegExp {
  let rx = REGEX_CACHE.get(locale);
  if (!rx) {
    const pattern = DICT_1997[locale].map((e) => escapeRegex(e.term)).join("|");
    // Limites souples pour inclure tirets, slashs et points (Next.js, UI/UX, full-stack)
    rx = new RegExp(`(?<![A-Za-zÀ-ÿ0-9])(${pattern})(?![A-Za-zÀ-ÿ0-9])`, "gi");
    REGEX_CACHE.set(locale, rx);
  }
  return rx;
}

/** Retourne le mappage complet { clé -> 1ère suggestion 1997 } pour F7 « Tout traduire ». */
export function buildAll1997Replacements(locale: Locale): Record<string, string> {
  const out: Record<string, string> = {};
  for (const entry of DICT_1997[locale]) {
    out[entry.term.toLowerCase()] = entry.suggestions[0];
  }
  return out;
}

/** Compte les anachronismes de la page principale encore non résolus ni ignorés. */
export function countRemainingMainAnachronisms(
  locale: Locale,
  replacements: Record<string, string>,
  ignored: readonly string[],
): number {
  let count = 0;
  for (const entry of DICT_1997[locale]) {
    if (!entry.onMainPage) continue;
    const key = entry.term.toLowerCase();
    if (!replacements[key] && !ignored.includes(key)) count++;
  }
  return count;
}

/** Préserve la majuscule initiale si le mot original commençait par une majuscule. */
export function matchCase(original: string, replacement: string): string {
  if (!original || !replacement) return replacement;
  const first = original[0];
  if (first === first.toUpperCase() && first !== first.toLowerCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1);
  }
  return replacement;
}
