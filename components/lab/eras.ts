import { skinMeta, type Skin } from "@/components/skins/meta";

/**
 * Les 4 époques du lab = les 4 skins du site, dans l'ordre chronologique
 * (1997 → 2018 → 2024 → 2026).
 */
export type Era = Skin;

export const ERAS: Era[] = skinMeta.map((s) => s.name);

export function eraAt(index: number): Era {
  const n = ERAS.length;
  return ERAS[((index % n) + n) % n];
}

export function eraIndex(era: Era): number {
  return ERAS.indexOf(era);
}

/** Couleurs signature de chaque époque (lueurs, poussières, rails). */
export const ERA_PALETTE: Record<Era, { bg: string; fg: string; accent: string; dust: string[] }> = {
  word: {
    bg: "#868a8e",
    fg: "#000000",
    accent: "#000080",
    dust: ["#c0c0c0", "#ffffff", "#000080", "#808080"],
  },
  riso: {
    bg: "#ff4fa3",
    fg: "#161412",
    accent: "#ffd500",
    dust: ["#ff4fa3", "#161412", "#ffd500", "#0078bf"],
  },
  clean: {
    bg: "#000000",
    fg: "#ededed",
    accent: "#3b82f6",
    dust: ["#000000", "#2e2e2e", "#ededed", "#3b82f6"],
  },
  markdown: {
    bg: "#faf9f6",
    fg: "#1c1b18",
    accent: "#00875a",
    dust: ["#faf9f6", "#e6e2d8", "#1c1b18", "#00875a"],
  },
};
