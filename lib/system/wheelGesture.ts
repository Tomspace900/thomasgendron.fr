/**
 * Les gestes du pavé tactile (deux doigts) et de la molette, traduits en
 * gestes « au doigt » pour réutiliser exactement les mêmes seuils et le
 * même suivi visuel que sur téléphone.
 *
 * Sens : on suit la sémantique du contenu qui défile. Avec le défilement
 * naturel de macOS, des doigts qui montent donnent `deltaY > 0` : le
 * déplacement du « doigt » vaut donc `-delta` (dx = -ΣdeltaX, dy = -ΣdeltaY).
 * Une molette classique suit la même règle que n'importe quel carrousel :
 * défiler vers la droite amène l'élément suivant.
 *
 * Garde-fous :
 * - un geste n'est capté que s'il COMMENCE sur la cible (premier événement
 *   après 120 ms de calme) : si la pilule passe sous le curseur pendant
 *   qu'on fait défiler la page, rien ne se passe ;
 * - le geste se termine au seuil (le gestionnaire renvoie `true`) ou après
 *   120 ms sans événement ; ensuite on ignore l'inertie jusqu'au calme ;
 * - `ctrlKey` = pincement pour zoomer : jamais intercepté.
 */
export type WheelAxis = "x" | "y";

/**
 * Verrou à déclenchement unique pour terminer un geste pavé tactile dès
 * que son seuil est franchi (renvoie `true` une seule fois).
 */
export function onceLatch(): (reached: boolean) => boolean {
  let done = false;
  return (reached) => {
    if (done || !reached) return false;
    done = true;
    return true;
  };
}

export type WheelGestureHandlers = {
  /** Le geste peut-il démarrer ? (cible visible, pas de transition…) */
  enabled?: () => boolean;
  /** Axe verrouillé : renvoyer false laisse le navigateur gérer le geste */
  accept: (axis: WheelAxis, dx: number, dy: number) => boolean;
  /** Suivi continu ; renvoyer true termine le geste (seuil franchi) */
  move: (dx: number, dy: number, v: { x: number; y: number }) => boolean | void;
  end: (dx: number, dy: number, v: { x: number; y: number }) => void;
};

const QUIET_MS = 120;
const LOCK_PX = 4;

/** Les deux derniers événements `wheel` vus n'importe où dans la page. */
let lastWheelAt = 0;
let prevWheelAt = 0;
let windowBound = false;

function bindWindow() {
  if (windowBound) return;
  windowBound = true;
  window.addEventListener(
    "wheel",
    () => {
      prevWheelAt = lastWheelAt;
      lastWheelAt = performance.now();
    },
    { capture: true, passive: true },
  );
}

function normalize(e: WheelEvent): { x: number; y: number } {
  const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
  return { x: e.deltaX * k, y: e.deltaY * k };
}

export function bindWheelGesture(
  el: HTMLElement,
  h: WheelGestureHandlers,
): () => void {
  bindWindow();
  let state: "idle" | "deciding" | "active" | "pass" | "locked" = "idle";
  let dx = 0;
  let dy = 0;
  let vx = 0;
  let vy = 0;
  let lastT = 0;
  let quietTimer = 0;

  const finish = () => {
    window.clearTimeout(quietTimer);
    if (state === "active") h.end(dx, dy, { x: vx, y: vy });
    state = "idle";
  };

  const armQuiet = () => {
    window.clearTimeout(quietTimer);
    quietTimer = window.setTimeout(() => {
      if (state === "active") finish();
      else state = "idle";
    }, QUIET_MS);
  };

  const onWheel = (e: WheelEvent) => {
    // Le capteur global (phase de capture) a déjà noté CET événement : on
    // regarde celui d'avant, où qu'il ait eu lieu.
    const now = performance.now();
    const sinceGlobal = now - prevWheelAt;

    if (e.ctrlKey) return;

    if (state === "idle") {
      // Un geste commencé ailleurs (défilement de page) et qui glisse sur
      // la cible n'est pas pour nous.
      if (prevWheelAt !== 0 && sinceGlobal < QUIET_MS) {
        state = "pass";
        armQuiet();
        return;
      }
      if (h.enabled && !h.enabled()) return;
      state = "deciding";
      dx = 0;
      dy = 0;
      vx = 0;
      vy = 0;
      lastT = now;
    }

    if (state === "pass") {
      armQuiet();
      return;
    }

    // Verrou d'inertie : on avale la suite du geste déjà validé.
    if (state === "locked") {
      e.preventDefault();
      armQuiet();
      return;
    }

    const d = normalize(e);
    const ndx = -d.x;
    const ndy = -d.y;
    const dt = Math.max(1, now - lastT);
    lastT = now;

    if (state === "deciding") {
      dx += ndx;
      dy += ndy;
      e.preventDefault();
      if (Math.hypot(dx, dy) < LOCK_PX) {
        armQuiet();
        return;
      }
      const axis: WheelAxis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (!h.accept(axis, dx, dy)) {
        state = "pass";
        armQuiet();
        return;
      }
      state = "active";
    } else {
      e.preventDefault();
      dx += ndx;
      dy += ndy;
    }

    vx = ndx / dt;
    vy = ndy / dt;
    const done = h.move(dx, dy, { x: vx, y: vy });
    if (done) {
      h.end(dx, dy, { x: vx, y: vy });
      state = "locked";
    }
    armQuiet();
  };

  el.addEventListener("wheel", onWheel, { passive: false });
  return () => {
    el.removeEventListener("wheel", onWheel);
    window.clearTimeout(quietTimer);
  };
}
