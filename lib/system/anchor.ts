/**
 * Ancre de lecture : la section lue et la fraction déjà parcourue. Elle
 * survit à un changement de skin parce que les 4 skins partagent les mêmes
 * sections dans le même ordre ; seules leurs hauteurs diffèrent.
 */
export type Anchor = { i: number; f: number };

/** Ordre logique des sections, commun aux 4 skins (`top` = le hero). */
export const SECTION_IDS = [
  "top",
  "about",
  "projects",
  "experience",
  "photos",
  "debrief",
  "contact",
] as const;

/** Hauteur réservée en haut (headers fixes) : on lit sous la barre. */
const READ_LINE = 60;

/**
 * Les sections d'une racine, dans l'ordre logique. Certains skins
 * réutilisent l'id sur un titre imbriqué : `querySelector` rend le PREMIER
 * élément du document, donc le plus extérieur, et l'on remonte à la
 * `<section>` qui le contient. Dans un aperçu, les ids deviennent `data-sec`.
 */
function sectionsIn(root: ParentNode): { i: number; el: HTMLElement }[] {
  const found: { i: number; el: HTMLElement }[] = [];
  SECTION_IDS.forEach((id, i) => {
    const hit = root.querySelector<HTMLElement>(
      `[id="${id}"], [data-sec="${id}"]`,
    );
    // Word 97 pose l'id sur le titre : la section, c'est son <section>.
    const el = hit?.closest<HTMLElement>("section") ?? hit;
    if (el && root.contains(el)) found.push({ i, el });
  });
  return found;
}

/** Position verticale d'un élément dans `root`, à l'échelle 1. */
function topIn(el: HTMLElement, root: HTMLElement, scale = 1): number {
  return (
    (el.getBoundingClientRect().top - root.getBoundingClientRect().top) /
    scale
  );
}

/**
 * Ancre pour une racine dont le contenu est défilé de `scrollTop` pixels.
 * `origin` : l'élément dont le haut correspond à la position 0 du contenu
 * (le document pour la vraie page, le contenu de l'aperçu sinon).
 */
export function anchorAt(
  origin: HTMLElement,
  scrollTop: number,
  scale = 1,
): Anchor {
  const secs = sectionsIn(origin);
  if (secs.length === 0) return { i: 0, f: 0 };
  const line = scrollTop + READ_LINE;
  let k = 0;
  const tops = secs.map((s) => topIn(s.el, origin, scale));
  tops.forEach((t, j) => {
    if (t <= line) k = j;
  });
  const h = Math.max(1, secs[k].el.offsetHeight);
  return {
    i: secs[k].i,
    f: Math.max(0, Math.min(1, (line - tops[k]) / h)),
  };
}

/** Le défilement qui remet l'ancre `a` sous la ligne de lecture. */
export function scrollTopFor(origin: HTMLElement, a: Anchor, scale = 1): number {
  const secs = sectionsIn(origin);
  if (secs.length === 0) return 0;
  // Section absente dans ce skin : la plus proche qui précède
  let pick = secs[0];
  for (const s of secs) if (s.i <= a.i) pick = s;
  const f = pick.i === a.i ? a.f : 1;
  return Math.max(
    0,
    topIn(pick.el, origin, scale) + f * pick.el.offsetHeight - READ_LINE,
  );
}
