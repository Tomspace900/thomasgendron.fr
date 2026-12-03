/**
 * Surface de rendu, posée par `proxy.ts` en header de requête.
 *
 * `/lab` est un bac à sable de prototypes : il ne doit monter ni le Header,
 * ni le Chrome du skin actif, ni le Concierge (qui appellerait l'API Gemini
 * pendant qu'on joue avec les prototypes). Le layout racine lit ce header et
 * rend un shell nu pour cette surface ; la page d'accueil ne change pas.
 */
export const SURFACE_HEADER = "x-tg-surface";

export type Surface = "site" | "lab";

export function isLabPath(pathname: string): boolean {
  return pathname === "/lab" || pathname.startsWith("/lab/");
}
