import { clearPrefCookie, writePrefCookie } from "@/lib/prefCookie";

/**
 * Convention globale Clair / Sombre partagée entre les skins qui supportent
 * `light-dark()` (notamment `clean` et `markdown`).
 *
 * - Sans attribut `data-color-scheme` sur `<html>` (et sans cookie), le skin
 *   suit `prefers-color-scheme` (`color-scheme: light dark`).
 * - Avec `data-color-scheme="light" | "dark"`, le choix utilisateur prévaut
 *   et se propage automatiquement dans tous les tokens `light-dark()` (y compris
 *   les aperçus `[data-preview]` du multitâche).
 */
export const COLOR_SCHEME_COOKIE = "color-scheme";

export type ColorScheme = "light" | "dark";

export function isColorScheme(value: unknown): value is ColorScheme {
  return value === "light" || value === "dark";
}

/** Préférence système actuelle côté client. */
export function getSystemColorScheme(): ColorScheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/** Thème effectivement rendu à l'écran (override explicite sinon OS). */
export function getResolvedColorScheme(): ColorScheme {
  if (typeof document === "undefined") return "light";
  const attr = document.documentElement.dataset.colorScheme;
  if (isColorScheme(attr)) return attr;
  return getSystemColorScheme();
}

/** Applique un choix explicite ou revient au système (`null`). */
export function applyColorScheme(scheme: ColorScheme | null) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (scheme) {
    root.dataset.colorScheme = scheme;
    writePrefCookie(COLOR_SCHEME_COOKIE, scheme);
  } else {
    delete root.dataset.colorScheme;
    clearPrefCookie(COLOR_SCHEME_COOKIE);
  }
}

let activeTransitionSeq = 0;

/**
 * Bascule deux états intelligente :
 * - Cible = l'opposé de ce qui est affiché à l'écran.
 * - Si la cible correspond à la préférence OS courante, on efface le cookie
 *   pour revenir proprement en mode « suivre le système ».
 * - Anime via `document.startViewTransition` en cercle centré sur `originEl`
 *   lorsque le navigateur le supporte et que l'utilisateur n'a pas réduit les
 *   animations, puis nettoie les variables et l'attribut `data-vt`.
 */
export function toggleColorScheme(originEl?: HTMLElement | null): ColorScheme {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return "light";
  }

  const current = getResolvedColorScheme();
  const target: ColorScheme = current === "dark" ? "light" : "dark";
  const system = getSystemColorScheme();
  const nextStored: ColorScheme | null = target === system ? null : target;

  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const commit = () => applyColorScheme(nextStored);

  if (reduced || typeof document.startViewTransition !== "function") {
    commit();
    return target;
  }

  const rect = originEl?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : 28;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );

  const seq = ++activeTransitionSeq;
  root.dataset.vt = "color-scheme";
  root.style.setProperty("--vt-x", `${Math.round(x)}px`);
  root.style.setProperty("--vt-y", `${Math.round(y)}px`);
  root.style.setProperty("--vt-r", `${Math.ceil(radius)}px`);

  const vt = document.startViewTransition(commit);
  vt.finished
    .catch(() => {})
    .finally(() => {
      if (activeTransitionSeq !== seq) return;
      delete root.dataset.vt;
      root.style.removeProperty("--vt-x");
      root.style.removeProperty("--vt-y");
      root.style.removeProperty("--vt-r");
    });

  return target;
}
