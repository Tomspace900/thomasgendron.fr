/**
 * Remonte en haut de la page en douceur (ou d'un coup si l'on réduit les
 * animations), sans ajouter `#top` à l'URL.
 */
export function scrollToTop() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
}

/**
 * Délégation unique : tout lien `href="#top"` (le nom dans le header des 4
 * skins) remonte en haut via `scrollToTop`. Renvoie la fonction de nettoyage.
 */
export function bindScrollTopLinks(): () => void {
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
    const link = (e.target as Element | null)?.closest?.('a[href="#top"]');
    if (!link) return;
    e.preventDefault();
    scrollToTop();
  };
  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
}
