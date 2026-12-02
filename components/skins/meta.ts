/**
 * Métadonnées des skins, importables côté client (AUCUN import de composants
 * ici - le registre des composants vit dans index.ts, côté serveur, pour que
 * seul le skin actif parte dans le bundle).
 */
/** Les libellés affichés viennent de l'i18n (`dict.skins`) - ordonnés
 *  chronologiquement (1997 → 2018 → 2024 → 2026) pour la frise d'époques. */
export const skinMeta = [
  { name: "word", label: "Word 97", year: 1997 },
  { name: "riso", label: "Graphic", year: 2018 },
  { name: "clean", label: "Vercel", year: 2024 },
  { name: "markdown", label: ".md", year: 2026 },
] as const;

export type Skin = (typeof skinMeta)[number]["name"];

export const defaultSkin: Skin = "riso";

export function isSkin(value: unknown): value is Skin {
  return typeof value === "string" && skinMeta.some((s) => s.name === value);
}
