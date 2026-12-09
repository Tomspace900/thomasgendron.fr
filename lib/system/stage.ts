/**
 * Le « Stage » enveloppe la vraie page (header fixe, contenu, overlays du
 * skin). Pour la faire rétrécir, glisser ou voler vers une carte, on la
 * GÈLE : elle devient une boîte fixe de la taille de l'écran, son contenu
 * décalé de la position de défilement. Grâce au `transform` qu'elle porte
 * alors, ses descendants `position: fixed` (headers, grain…) se calent sur
 * elle : le header suit la page au lieu de rester collé à l'écran.
 */
export const STAGE_ID = "stage";

let frozenAt: number | null = null;

export function stageEl(): HTMLElement | null {
  return document.getElementById(STAGE_ID);
}

export function isFrozen(): boolean {
  return frozenAt !== null;
}

export function frozenScroll(): number {
  return frozenAt ?? window.scrollY;
}

/** Fige la page à sa position de défilement actuelle. */
export function freeze(): HTMLElement | null {
  const stage = stageEl();
  if (!stage) return null;
  if (frozenAt !== null) return stage;
  const y = window.scrollY;
  frozenAt = y;
  const bg = getComputedStyle(document.body).backgroundColor;
  stage.style.cssText = [
    "position:fixed",
    "inset:0",
    "overflow:hidden",
    "transform-origin:0 0",
    "transform:translate3d(0,0,0)",
    `background:${bg}`,
    "will-change:transform",
  ].join(";");
  const main = stage.querySelector<HTMLElement>("main");
  if (main) main.style.transform = `translateY(${-y}px)`;
  document.documentElement.dataset.frozen = "";
  return stage;
}

/**
 * Rend la page au défilement normal. `scrollTo` : la position à restaurer
 * (par défaut celle du gel). Toujours en `instant` : `html` est en
 * `scroll-behavior: smooth`, on verrait la page glisser.
 */
export function unfreeze(scrollTo?: number) {
  const stage = stageEl();
  const y = scrollTo ?? frozenAt ?? 0;
  frozenAt = null;
  if (stage) {
    stage.style.cssText = "";
    const main = stage.querySelector<HTMLElement>("main");
    if (main) main.style.transform = "";
  }
  delete document.documentElement.dataset.frozen;
  window.scrollTo({ top: y, behavior: "instant" });
}

/** Re-décale le contenu d'une page gelée (après un changement de skin). */
export function setFrozenScroll(y: number) {
  if (frozenAt === null) return;
  frozenAt = y;
  const main = stageEl()?.querySelector<HTMLElement>("main");
  if (main) main.style.transform = `translateY(${-y}px)`;
}
