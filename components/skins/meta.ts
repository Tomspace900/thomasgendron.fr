/**
 * Métadonnées des skins, importables côté client (AUCUN import de composants
 * ici - le registre des composants vit dans index.ts, côté serveur, pour que
 * seul le skin actif parte dans le bundle).
 */
/** Les libellés affichés viennent de l'i18n (`dict.skins`) - ordonnés
 *  chronologiquement (1997 → 2018 → 2024 → 2026) pour la pilule et le multitâche. */
export const skinMeta = [
  { name: "word", label: "Word 97", year: 1997, tint: "#1d2c8f" },
  { name: "riso", label: "Graphic", year: 2018, tint: "#b3256f" },
  { name: "clean", label: "Vercel", year: 2024, tint: "#141a26" },
  { name: "markdown", label: ".md", year: 2026, tint: "#1d5a44" },
] as const;

export type Skin = (typeof skinMeta)[number]["name"];

export const defaultSkin: Skin = "riso";

export function isSkin(value: unknown): value is Skin {
  return typeof value === "string" && skinMeta.some((s) => s.name === value);
}

/**
 * Teinte système de chaque époque : fond du multitâche et couleur de la barre
 * du navigateur (`theme-color`), identiques dans les 4 skins.
 */
export function tintOf(skin: Skin): string {
  return skinMeta.find((s) => s.name === skin)?.tint ?? skinMeta[1].tint;
}

export function indexOfSkin(skin: Skin): number {
  return Math.max(
    0,
    skinMeta.findIndex((s) => s.name === skin),
  );
}
