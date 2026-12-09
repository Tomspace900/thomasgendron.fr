/**
 * Vitesse d'un glissement sur un axe (px/ms), mesurée sur le dernier
 * mouvement : c'est elle qui décide d'un « lancer » au relâchement.
 */
export function velocityTracker() {
  let last = 0;
  let at = 0;
  let v = 0;
  return {
    /** Nouvelle position (déplacement cumulé depuis le début du geste) */
    push(pos: number) {
      const now = performance.now();
      if (at) v = (pos - last) / Math.max(1, now - at);
      at = now;
      last = pos;
    },
    get v() {
      return v;
    },
  };
}
