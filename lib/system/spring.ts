/**
 * Ressort amorti : la physique commune de la pilule, des cartes et des pages.
 * Il part de la position ET de la vitesse du doigt, sans durée fixe : le
 * mouvement prolonge le geste, et on peut le rattraper en plein vol.
 */
export type SpringFeel = {
  /** Période d'oscillation en ms : plus court = plus nerveux */
  response: number;
  /** 1 = sans rebond ; en dessous, il dépasse puis revient */
  damping: number;
};

export type Spring = { stop: () => void };

/** Pas d'intégration (ms), et rattrapage maximal après une image perdue. */
const STEP_MS = 4;
const MAX_FRAME_MS = 48;
/** Repos : à moins d'un demi-pixel et presque immobile (px/ms). */
const REST_PX = 0.5;
const REST_V = 0.03;

/** Toutes les valeurs sont en px, les vitesses en px/ms. */
export function spring<K extends string>(o: {
  from: Record<K, number>;
  to: Record<K, number>;
  velocity?: Partial<Record<K, number>>;
  feel: SpringFeel;
  /** Mouvement réduit : va droit à l'arrivée */
  instant?: boolean;
  update: (value: Record<K, number>) => void;
  done?: () => void;
}): Spring {
  const keys = Object.keys(o.to) as K[];
  const x = { ...o.from };
  const v = {} as Record<K, number>;
  for (const k of keys) v[k] = o.velocity?.[k] ?? 0;
  const w = (2 * Math.PI) / o.feel.response;
  const c = 2 * o.feel.damping * w;
  let last = performance.now();
  let raf = 0;

  const frame = (now: number) => {
    let left = Math.min(MAX_FRAME_MS, Math.max(0, now - last));
    last = now;
    while (left > 0) {
      const dt = Math.min(STEP_MS, left);
      left -= dt;
      for (const k of keys) {
        v[k] += (w * w * (o.to[k] - x[k]) - c * v[k]) * dt;
        x[k] += v[k] * dt;
      }
    }
    const rest =
      o.instant ||
      keys.every(
        (k) => Math.abs(o.to[k] - x[k]) < REST_PX && Math.abs(v[k]) < REST_V,
      );
    o.update(rest ? { ...o.to } : { ...x });
    if (rest) o.done?.();
    else raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return { stop: () => cancelAnimationFrame(raf) };
}

/**
 * Élastique : suit le doigt au début, puis résiste de plus en plus sans
 * jamais dépasser `limit` px.
 */
export function rubber(d: number, limit: number): number {
  const a = Math.abs(d) * 0.55;
  return (Math.sign(d) * a * limit) / (a + limit);
}
