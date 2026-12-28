export const SKIN_COOKIE = "skin";
export const LOCALE_COOKIE = "locale";

/**
 * Durée de vie des préférences lues par `proxy.ts`. La langue tient un an.
 * Le skin tient 30 jours, renouvelés à chaque visite (cf. `proxy.ts`) :
 * seul un mois sans visite le fait expirer, et l'invitation d'intro revient.
 */
export const PREF_MAX_AGE = {
  locale: 31_536_000,
  skin: 2_592_000,
  "color-scheme": 31_536_000,
} as const;

/**
 * Pose une préférence (skin, langue, thème clair/sombre). Renvoie `false` si
 * le navigateur l'a refusée (cookies bloqués) : le choix ne vaut alors que
 * jusqu'au prochain chargement.
 */
export function writePrefCookie(name: keyof typeof PREF_MAX_AGE, value: string) {
  document.cookie = `${name}=${value};path=/;max-age=${PREF_MAX_AGE[name]};samesite=lax`;
  return document.cookie.split(/;\s*/).includes(`${name}=${value}`);
}

/** Supprime une préférence pour revenir au comportement par défaut (ex. OS). */
export function clearPrefCookie(name: keyof typeof PREF_MAX_AGE) {
  document.cookie = `${name}=;path=/;max-age=0;samesite=lax`;
}

/** Lit une préférence côté client, `undefined` si absente. */
export function readPrefCookie(name: keyof typeof PREF_MAX_AGE) {
  return document.cookie
    .split(/;\s*/)
    .find((c) => c.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}
