type Point = { x: number; y: number };

export type IntroCursorDeps = {
  /** Cadre de l'aperçu de la carte i (null si la carte n'existe plus) */
  rectOf: (i: number) => DOMRect | null;
  /** Survol simulé de la carte i (null : plus aucune carte survolée) */
  hover: (i: number | null) => void;
  /** Attente annulée avec le moteur (minuteur suivi) */
  wait: (ms: number) => Promise<void>;
};

const ARROW =
  '<svg viewBox="0 0 20 28" width="20" height="28"><path d="M2 2v19.5l4.9-4.6 3.4 8 3.5-1.5-3.3-7.8h6.8Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';

/**
 * Onboarding sur ordinateur : une flèche de souris (posée sur `body`, hors
 * React) apparaît sur une carte prise au hasard, passe sur une deuxième
 * d'un geste vif, finit sur le skin en cours et clique. Le survol ne se
 * déclenche qu'à l'arrivée sur une carte, et la carte quittée redescend dès
 * que la flèche sort.
 */
export class IntroCursor {
  private el: HTMLElement | null = null;
  private raf = 0;

  constructor(private deps: IntroCursorDeps) {}

  /** Joue le trajet jusqu'à la carte `def`, puis appelle `tap`. */
  async play(def: number, count: number, tap: () => void) {
    const { wait, hover } = this.deps;
    await wait(260);
    const route = this.route(def, count);
    const pts = route.map((i) => this.pointOn(i));
    if (pts.some((p) => !p)) return tap();
    const points = pts as Point[];

    const el = document.createElement("span");
    el.className = "sys-cursor";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = ARROW;
    // Arrive d'un poil plus loin et se pose sur la première carte
    const from = { x: points[0].x + 46, y: points[0].y + 54 };
    place(el, from);
    document.body.append(el);
    this.el = el;
    void el.offsetWidth;
    el.classList.add("on");
    await this.glide(from, points[0], 400);
    hover(route[0]);

    for (let k = 1; k < route.length; k++) {
      // Un temps d'arrêt un peu irrégulier, comme quelqu'un qui regarde
      await wait(k === 1 ? 360 : 260 + Math.random() * 120);
      // La carte quittée redescend dès que la flèche en sort
      void wait(140).then(() => hover(null));
      const d = Math.hypot(
        points[k].x - points[k - 1].x,
        points[k].y - points[k - 1].y,
      );
      // Plus c'est loin, plus c'est long (loi de Fitts, en gros)
      await this.glide(
        points[k - 1],
        points[k],
        Math.round(Math.min(600, 320 + d * 0.34)),
      );
      hover(route[k]);
    }

    await wait(360);
    el.classList.add("press");
    tap();
    hover(null);
    window.setTimeout(() => el.classList.remove("on"), 260);
    window.setTimeout(() => el.remove(), 600);
    this.el = null;
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.el?.remove();
    this.el = null;
  }

  /** Point visé sur une carte : jamais pile au centre, comme une vraie main. */
  private pointOn(i: number): Point | null {
    const r = this.deps.rectOf(i);
    if (!r) return null;
    const jitter = () => 0.34 + Math.random() * 0.32;
    return { x: r.left + r.width * jitter(), y: r.top + r.height * jitter() };
  }

  /**
   * Ordre de visite : départ sur une autre carte tirée au hasard, une
   * deuxième carte (celle qui donne le trajet le plus court), puis le skin
   * en cours. Trois cartes en tout : assez pour montrer le survol, sans
   * faire le tour complet.
   */
  private route(def: number, count: number) {
    const others = Array.from({ length: count }, (_, j) => j).filter(
      (j) => j !== def,
    );
    const first = others[Math.floor(Math.random() * others.length)];
    const center = (i: number) => {
      const r = this.deps.rectOf(i);
      return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
    };
    const len = (route: number[]) => {
      let d = 0;
      for (let k = 1; k < route.length; k++) {
        const a = center(route[k - 1]);
        const b = center(route[k]);
        if (a && b) d += Math.hypot(b.x - a.x, b.y - a.y);
      }
      return d;
    };
    return others
      .filter((j) => j !== first)
      .map((second) => [first, second, def])
      .reduce((best, r) => (len(r) < len(best) ? r : best));
  }

  /**
   * Trajet d'une main : légère courbe (Bézier quadratique) et profil
   * « minimum jerk » (démarrage doux, freinage doux), pas une ligne droite
   * à vitesse constante.
   */
  private glide(from: Point, to: Point, ms: number) {
    const el = this.el;
    if (!el) return Promise.resolve();
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const bow = 0.16; // creux de la courbe, en part de la distance
    const ctrl = {
      x: (from.x + to.x) / 2 - dy * bow,
      y: (from.y + to.y) / 2 + dx * bow,
    };
    return new Promise<void>((resolve) => {
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / ms);
        const e = t * t * t * (10 - 15 * t + 6 * t * t);
        const u = 1 - e;
        place(el, {
          x: u * u * from.x + 2 * u * e * ctrl.x + e * e * to.x,
          y: u * u * from.y + 2 * u * e * ctrl.y + e * e * to.y,
        });
        if (t < 1) this.raf = requestAnimationFrame(step);
        else resolve();
      };
      this.raf = requestAnimationFrame(step);
    });
  }
}

/** La pointe de la flèche est en (2, 2) dans le SVG. */
function place(el: HTMLElement, p: Point) {
  el.style.transform = `translate3d(${p.x - 2}px, ${p.y - 2}px, 0)`;
}
