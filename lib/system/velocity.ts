/** Fenêtre de mesure : assez longue pour lisser, assez courte pour un lancer. */
const WINDOW_MS = 80;
/** Au-delà, un lancer (ou un événement isolé) devient incontrôlable. */
const MAX_V = 4;

/**
 * Vitesse d'un glissement sur un axe (px/ms), mesurée sur les 80 dernières
 * millisecondes : c'est elle qui décide d'un « lancer » au relâchement et qui
 * se transmet au ressort. Un doigt arrêté avant de lâcher donne 0.
 */
export function velocityTracker() {
  let samples: { pos: number; at: number }[] = [];
  const recent = (now: number) => samples.filter((s) => now - s.at <= WINDOW_MS);
  return {
    /** Nouvelle position (déplacement cumulé depuis le début du geste) */
    push(pos: number) {
      const at = performance.now();
      samples = [...recent(at), { pos, at }];
    },
    get v() {
      const s = recent(performance.now());
      if (s.length < 2) return 0;
      const a = s[0];
      const b = s[s.length - 1];
      const v = (b.pos - a.pos) / Math.max(1, b.at - a.at);
      return Math.max(-MAX_V, Math.min(MAX_V, v));
    },
  };
}
