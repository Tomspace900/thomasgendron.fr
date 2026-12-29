import { skinMeta, tintOf, type Skin } from "@/components/skins/meta";
import type { Locale } from "@/content/i18n";
import { anchorAt, type Anchor } from "@/lib/system/anchor";
import { haptic } from "@/lib/system/haptics";
import {
  liveView,
  loadPreview,
  previewView,
  type View,
} from "@/lib/system/previews";
import { freeze, isFrozen, stageEl, unfreeze } from "@/lib/system/stage";
import { rubber, spring, type Spring, type SpringFeel } from "@/lib/system/spring";
import { velocityTracker } from "@/lib/system/velocity";
import { bindWheelGesture, onceLatch } from "@/lib/system/wheelGesture";

/**
 * Le moteur du multitâche : pilule, cartes, zoom FLIP, glissement latéral.
 * Manipulation directe du DOM, comme la maquette, pour que la page suive
 * le doigt image par image sans passer par un rendu React.
 * React garde la main sur la pilule elle-même (nom, année, pastilles,
 * libellé) : le moteur lui signale l'époque affichée et l'ouverture du
 * multitâche.
 *
 * Rien n'a de durée fixe : chaque relâchement est repris par un ressort
 * (`lib/system/spring.ts`) qui hérite de la vitesse du doigt.
 *
 * Seuils :
 * - pilule vers le haut : la page suit, accroche à 60 px ou au lancer ;
 * - pilule sur le côté : accroche et validation à 22 % de la largeur ou
 *   selon la vitesse (0,45 px/ms), échelle jusqu'à 0,92, écart 16 px ;
 * - carte vers le bas : accroche à 80 px, ou 30 px et 0,5 px/ms ;
 * - carte vers le haut : élastique, elle retombe toujours à sa place ;
 * - cartes sur le côté : inertie, un lancer en passe plusieurs ;
 * - retour haptique minimal réservé à l'ouverture et au changement d'époque.
 */
export type CardStrings = {
  /** `{name}` et `{year}` remplacés à l'affichage */
  openCard: string;
  names: Record<Skin, string>;
  years: Record<Skin, string>;
};

export type SwitchSkin = (
  target: Skin,
  opts: {
    anchor: Anchor;
    cover: HTMLElement | null;
    /** `ok` : faux si le changement n'a pas pu se faire */
    onDone: (ok: boolean) => void;
  },
) => void;

export type EngineDeps = {
  skin: Skin;
  locale: Locale;
  strings: CardStrings;
  switchSkin: SwitchSkin;
  onOpenChange: (open: boolean) => void;
  /** L'époque affichée par la pilule (devance le vrai skin pendant le cover) */
  onEraChange: (skin: Skin) => void;
  /** Première ouverture du multitâche ou geste latéral : le visiteur connaît la pilule */
  onDiscover?: () => void;
};

/** Page qui s'ouvre, revient ou change : franc, sans rebond. */
const FEEL_PAGE: SpringFeel = { response: 360, damping: 1 };
/** Page qui se pose dans sa carte : à peine de rebond. */
const FEEL_LAND: SpringFeel = { response: 400, damping: 0.84 };
/** Carte lâchée : elle retombe et rebondit. */
const FEEL_DROP: SpringFeel = { response: 380, damping: 0.58 };
/** File de cartes : glisse puis se cale. */
const FEEL_RAIL: SpringFeel = { response: 440, damping: 0.86 };
/** Pilule tirée puis lâchée. */
const FEEL_PILL: SpringFeel = { response: 340, damping: 0.5 };

const GAP = 16;
const SHADOW = "0 14px 32px rgba(0,0,0,.42)";

const PILL_UP_PX = 60;
const CARD_DOWN_PX = 80;
const SIDE_RATIO = 0.22;
/** Vitesse (px/ms) à partir de laquelle un geste est un lancer. */
const FLING_V = 0.5;
/** Un lancer continue sur `vitesse × 260 ms` : c'est ce qui passe plusieurs cartes. */
const COAST_MS = 260;
/** En deçà, un doigt qui tremble reste un simple toucher (px). */
const TAP_SLOP_PX = 12;
/** Au-delà, un appui sur la file en mouvement la retient au lieu d'ouvrir. */
const HOLD_MS = 300;
/** Force du cran : part d'un intervalle entre cartes (doit rester < 0,16). */
const DETENT = 0.06;
/** Course maximale des élastiques (px). */
const CARD_UP_LIMIT = 150;
const RAIL_EDGE_LIMIT = 170;
const PILL_LIMIT = 22;

const ICON: Record<Skin, string> = {
  word: "linear-gradient(135deg,#000080,#1084d0)",
  riso: "linear-gradient(135deg,#ff4fa3 50%,#ffd500 50%)",
  clean: "#0a0a0a;box-shadow:inset 0 0 0 1px #555",
  markdown: "#faf9f6;box-shadow:inset 0 0 0 2px #00875a",
};

export const fillLabel = (s: string, name: string, year: string) =>
  s.replace("{name}", name).replace("{year}", year);

/** Position d'une page : coin haut gauche et échelle. */
type Pose = { x: number; y: number; s: number };

/** Une page « en vol » : la vraie page (gelée) ou l'aperçu d'une carte. */
type Flight = {
  el: HTMLElement;
  i: number;
  isStage: boolean;
  shot: HTMLElement;
  /** Sa place dans la carte */
  rest: Pose;
  /** Position actuelle */
  pose: Pose;
  /** Écart à sa place au moment de la saisie (carte rattrapée en vol) */
  off: Pose;
  /** cssText du cadre dans sa carte, pour l'y remettre */
  home?: string;
};

/** Multitâche tenu au doigt ou à la souris (`c` absent : entre les cartes). */
type CardDrag = {
  c: HTMLElement | null;
  i: number;
  x: number;
  y: number;
  id: number;
  ax: "" | "x" | "y";
  dx: number;
  dy: number;
  /** Heure de l'appui */
  at: number;
  /** Position de la file à la saisie, cran déduit */
  pos: number;
  /** File attrapée en plein mouvement : un glissement ne peut que la mener */
  caught: boolean;
  /** Élément qui a capturé le pointeur */
  cap: HTMLElement;
  vx: ReturnType<typeof velocityTracker>;
  vy: ReturnType<typeof velocityTracker>;
};

/** Pilule tenue : « n » = vers le bas, geste ignoré. */
type PillDrag = {
  x: number;
  y: number;
  ax: "" | "x" | "y" | "n";
  up: number;
  dx: number;
  vx: ReturnType<typeof velocityTracker>;
  vy: ReturnType<typeof velocityTracker>;
};

/** Glissement latéral vers l'époque voisine. */
type SideDrag = {
  a: Anchor;
  nb: Partial<Record<-1 | 1, HTMLElement>>;
  dx: number;
  /** Ce qui est affiché : décalage et échelle */
  at: { dx: number; s: number };
  vel: ReturnType<typeof velocityTracker>;
};

export class MultitaskEngine {
  private era: number;
  private focus: number;
  private open = false;
  private mode: "nav" | "busy" = "nav";
  private anchor: Anchor = { i: 0, f: 0 };
  private views: (View | null)[] = [];
  /** Le visiteur a déjà changé de style (cookie ou interaction) : la pilule peut se replier au scroll */
  private discovered: boolean;
  private themeMeta: HTMLMetaElement | null = null;
  private fontsWarmed = false;

  private g: Flight | null = null;
  private cd: CardDrag | null = null;
  private d0: PillDrag | null = null;
  private sd: SideDrag | null = null;
  /** Le clic qui suit un glissement de carte ne doit pas l'ouvrir */
  private swallowCard = false;
  /** Le toucher de la pilule est traité au pointerup, pas au clic */
  private barSkip = false;

  /** Tous les ressorts en cours (coupés par `destroy`) */
  private springs = new Set<Spring>();
  /** Position de la vraie page gelée */
  private stagePose: Pose = { x: 0, y: 0, s: 1 };
  /** La vraie page vole vers sa carte */
  private landing: { spring: Spring; finish: () => void } | null = null;
  /** Une carte retombe à sa place */
  private drop: { G: Flight; spring: Spring; finish: () => void } | null = null;
  /** La file glisse vers `to` ; `pos` est sa position affichée */
  private railMove: { spring: Spring; to: number } | null = null;
  private railPos: number | null = null;
  /** `scrollLeft` capturé au début d'un geste/ressort (évite un reflow par frame) */
  private railBaseScroll: number | null = null;
  /** Positions de centrage des cartes mises en cache dans `build()` */
  private railStops: number[] = [];
  private bgLayers: HTMLElement[] = [];
  private pillSpring: Spring | null = null;
  private mountActiveFn: (() => void) | null = null;
  private mountRaf = 0;
  private buildGen = 0;
  private themeT = 0;
  private resizeT = 0;
  private riffleT = 0;
  private riffleDelayT = 0;
  private riffleRaf = 0;
  private scrollRaf = 0;
  private railScrollRaf = 0;
  private lastY = 0;
  private upAcc = 0;
  private mini = false;
  private cleanups: (() => void)[] = [];
  private cardCleanups: (() => void)[] = [];
  private motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  constructor(
    private bar: HTMLButtonElement,
    private sw: HTMLElement,
    private rail: HTMLElement,
    private deps: EngineDeps,
  ) {
    this.era = this.indexOf(deps.skin);
    this.focus = this.era;
    this.discovered = /(?:^|;\s*)skin=/.test(document.cookie);
    this.themeMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    this.bgLayers = [...this.sw.querySelectorAll<HTMLElement>(".sys-bgl")];
    this.bind();
    this.syncScroll();
    this.setTheme(this.era);
    this.prefetchNeighbours();
  }

  // --------------------------------------------------------------- état

  private indexOf(skin: Skin) {
    return Math.max(
      0,
      skinMeta.findIndex((s) => s.name === skin),
    );
  }

  private get W() {
    return window.innerWidth;
  }

  private get H() {
    return window.innerHeight;
  }

  /** Lu à chaque animation : suit un changement de réglage en direct. */
  private get reduce() {
    return this.motion.matches;
  }

  private animate<K extends string>(
    o: Omit<Parameters<typeof spring<K>>[0], "instant">,
  ): Spring {
    const sp = spring<K>({
      ...o,
      instant: this.reduce,
      done: () => {
        this.springs.delete(handle);
        o.done?.();
      },
    });
    const handle: Spring = {
      stop: () => {
        this.springs.delete(handle);
        sp.stop();
      },
    };
    this.springs.add(handle);
    return handle;
  }

  /** Une page rejoint `to`, sur l'élan du doigt (`v`, px/ms). */
  private fly(
    from: Pose,
    to: Pose,
    feel: SpringFeel,
    v: { x?: number; y?: number },
    draw: (p: Pose) => void,
    done: () => void,
  ) {
    // L'échelle est animée en px de largeur, pour partager le seuil de repos
    const W = this.W;
    return this.animate({
      from: { x: from.x, y: from.y, w: from.s * W },
      to: { x: to.x, y: to.y, w: to.s * W },
      velocity: v,
      feel,
      update: ({ x, y, w }) => draw({ x, y, s: w / W }),
      done,
    });
  }

  private setPose(el: HTMLElement, p: Pose) {
    el.style.transform = `translate3d(${p.x}px,${p.y}px,0) scale(${p.s})`;
  }

  private poseStage = (p: Pose) => {
    this.stagePose = p;
    const stage = stageEl();
    if (stage) this.setPose(stage, p);
  };

  private poseFlight(G: Flight, p: Pose) {
    G.pose = p;
    if (G.isStage) this.stagePose = p;
    this.setPose(G.el, p);
  }

  /** Nouvelles props (skin réellement changé, langue, libellés). */
  update(deps: EngineDeps) {
    const changed =
      deps.skin !== this.deps.skin || deps.locale !== this.deps.locale;
    this.deps = deps;
    if (changed) {
      this.era = this.indexOf(deps.skin);
      if (!this.open) this.setTheme(this.era);
      this.prefetchNeighbours();
    }
  }

  private setEra(i: number) {
    this.era = i;
    this.deps.onEraChange(skinMeta[i].name);
  }

  /** La pilule ne se déplie qu'à la fin du zoom (`syncScroll`). */
  private setOpen(open: boolean) {
    this.open = open;
    this.deps.onOpenChange(open);
  }

  private setTheme(i: number) {
    if (!this.themeMeta) return;
    const color = tintOf(skinMeta[i].name);
    if (this.themeMeta.content !== color) this.themeMeta.content = color;
  }

  private liveAnchor(): Anchor {
    return anchorAt(document.documentElement, window.scrollY);
  }

  /** Fige la page en retenant d'abord la position de lecture. */
  private freezeHere() {
    if (!isFrozen()) {
      this.anchor = this.liveAnchor();
      this.stagePose = { x: 0, y: 0, s: 1 };
      freeze();
    }
    return stageEl();
  }

  private prefetchNeighbours() {
    const run = () => {
      for (const d of [-1, 1]) {
        const j = this.era + d;
        if (j >= 0 && j < skinMeta.length) {
          void loadPreview(this.deps.locale, skinMeta[j].name);
        }
      }
    };
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(run, { timeout: 2500 });
    } else {
      setTimeout(run, 1200);
    }
  }

  /** Précharge tous les aperçus (survol pilule, notif concierge, ouverture). */
  prefetchAll() {
    skinMeta.forEach(({ name }, j) => {
      if (j !== this.era) void loadPreview(this.deps.locale, name);
    });
    // Réchauffe Geist / Geist Mono hors chemin critique pour éviter tout
    // décalage lors de l'ouverture des aperçus Vercel / .md.
    if (!this.fontsWarmed && "fonts" in document) {
      this.fontsWarmed = true;
      try {
        void document.fonts.load('400 16px "Geist"');
        void document.fonts.load('400 14px "Geist Mono"');
      } catch {
        /* police non enregistrée ou navigateur sans Font Loading API */
      }
    }
  }

  private markDiscovered() {
    if (this.discovered) return;
    this.discovered = true;
    this.deps.onDiscover?.();
  }

  // --------------------------------------------------------- pilule

  private barState() {
    this.bar.classList.toggle("mini", this.open || (this.mini && this.discovered));
    this.bar.classList.toggle("swon", this.open);
  }

  /** Micro-vague 1-2-3-4 sur les 4 bouts de cartes (retour de .mini, hover, clic). */
  private riffleCards(delayMs = 0) {
    if (this.reduce || this.open) return;
    window.clearTimeout(this.riffleDelayT);
    window.clearTimeout(this.riffleT);
    window.cancelAnimationFrame(this.riffleRaf);
    const run = () => {
      if (this.open) return;
      this.bar.classList.remove("riffle");
      this.riffleRaf = window.requestAnimationFrame(() => {
        this.riffleRaf = 0;
        if (this.open) return;
        this.bar.classList.add("riffle");
        this.riffleT = window.setTimeout(() => {
          this.bar.classList.remove("riffle");
        }, 760);
      });
    };
    if (delayMs > 0) {
      this.riffleDelayT = window.setTimeout(run, delayMs);
    } else {
      run();
    }
  }

  private progress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return Math.min(1, window.scrollY / Math.max(1, max));
  }

  private syncScroll() {
    this.lastY = window.scrollY;
    this.upAcc = 0;
    this.mini = this.lastY >= 80;
    this.bar.style.setProperty("--p", String(this.progress()));
    this.barState();
  }

  private onScroll = () => {
    if (isFrozen() || this.open || this.scrollRaf) return;
    this.scrollRaf = window.requestAnimationFrame(() => {
      this.scrollRaf = 0;
      if (isFrozen() || this.open) return;
      const wasMini = this.mini && this.discovered;
      const y = window.scrollY;
      const dy = y - this.lastY;
      this.lastY = y;
      if (y < 80) {
        this.mini = false;
        this.upAcc = 0;
      } else if (dy > 0) {
        this.mini = true;
        this.upAcc = 0;
      } else if (dy < 0) {
        this.upAcc -= dy;
        if (this.upAcc > 24) this.mini = false;
      }
      this.bar.style.setProperty("--p", String(this.progress()));
      this.barState();
      // Retour du mode lecture (.mini -> dépliée) : petite vague rapide 1-2-3-4
      if (wasMini && !this.mini) {
        this.riffleCards(170);
      }
    });
  };

  // ------------------------------------------------------- multitâche

  private cards() {
    return [...this.rail.children] as HTMLElement[];
  }

  private card(i: number) {
    return this.rail.children[i] as HTMLElement | undefined;
  }

  private shotOf(i: number) {
    return this.card(i)?.querySelector<HTMLElement>(".sys-shot") ?? null;
  }

  private setFocus(i: number, commitTheme = true) {
    this.focus = (i + skinMeta.length) % skinMeta.length;
    this.cards().forEach((c, j) => c.classList.toggle("cur", j === this.focus));
    this.bgLayers.forEach((l, j) => l.classList.toggle("on", j === this.focus));
    if (commitTheme) this.setTheme(this.focus);
  }

  private stopOf(i: number) {
    if (i >= 0 && i < this.railStops.length) return this.railStops[i];
    const c = this.card(i);
    return c ? c.offsetLeft - (this.rail.clientWidth - c.offsetWidth) / 2 : 0;
  }

  private center(i: number, smooth: boolean) {
    this.setFocus(i, !smooth);
    if (this.rail.classList.contains("fit")) {
      if (smooth) this.setTheme(this.focus);
      return;
    }
    const target = this.stopOf(this.focus);
    if (smooth) this.railTo(target);
    else this.railRest(target);
  }

  // La file reste un vrai conteneur défilant (pavé tactile, lecteurs
  // d'écran), mais au doigt c'est nous qui la menons : les cartes sont
  // décalées en `translate3d` (zéro lecture de layout par image), puis le
  // défilement natif et `theme-color` sont recalés au repos.

  private railNow() {
    return this.railPos ?? this.rail.scrollLeft;
  }

  private railDraw(pos: number) {
    if (this.railBaseScroll === null) {
      this.railBaseScroll = this.rail.scrollLeft;
      // Posé une seule fois au départ : sinon le navigateur se recale sur les cartes
      this.rail.style.scrollSnapType = "none";
    }
    this.railPos = pos;
    const shift = this.railBaseScroll - pos;
    const shiftCss = `translate3d(${shift}px,0,0)`;
    const cards = this.cards();
    for (let j = 0; j < cards.length; j++) {
      cards[j].style.transform = shiftCss;
    }
    this.focusNearest(pos, false);
  }

  private railRest(pos: number) {
    this.railMove?.spring.stop();
    this.railMove = null;
    this.railPos = null;
    this.railBaseScroll = null;
    for (const c of this.cards()) c.style.transform = "";
    this.rail.scrollTo({ left: pos, behavior: "instant" });
    this.rail.style.scrollSnapType = "";
    this.focusNearest(pos, false);
    this.setTheme(this.focus);
  }

  private railTo(to: number, v = 0) {
    const from = this.railNow();
    this.railMove?.spring.stop();
    this.railMove = null;
    if (Math.abs(from - to) < 1 && !v) {
      this.railRest(to);
      return;
    }
    this.railPos = from;
    this.railMove = {
      to,
      spring: this.animate({
        from: { x: from },
        to: { x: to },
        velocity: { x: v },
        feel: FEEL_RAIL,
        update: ({ x }) => this.railDraw(x),
        done: () => this.railRest(to),
      }),
    };
  }

  /**
   * Le cran : chaque carte centrée retient un peu la file, qui passe plus vite
   * entre deux. `raw` est la position voulue par le doigt.
   */
  private detent(raw: number) {
    if (this.railStops.length < 2) return raw;
    const first = this.railStops[0];
    const step = this.railStops[1] - first;
    if (step <= 0) return raw;
    const turn = (2 * Math.PI * (raw - first)) / step;
    return raw - DETENT * step * Math.sin(turn);
  }

  /** Inverse de `detent` : saisir la file ne doit pas la faire sauter. */
  private undetent(pos: number) {
    let raw = pos;
    for (let n = 0; n < 12; n++) raw += pos - this.detent(raw);
    return raw;
  }

  /** File lâchée à la vitesse `v` : elle vise la carte où l'élan la mène. */
  private railRelease(v: number) {
    const stops = this.railStops;
    if (stops.length === 0) return;
    const from = this.railNow();
    const nearest = (x: number) =>
      stops.reduce(
        (b, p, j) => (Math.abs(p - x) < Math.abs(stops[b] - x) ? j : b),
        0,
      );
    let j = nearest(from + v * COAST_MS);
    // Un petit lancer passe toujours au moins une carte
    const beyond = v > 0 ? stops[j] > from : stops[j] < from;
    if (Math.abs(v) > FLING_V && !beyond) {
      j = Math.max(0, Math.min(stops.length - 1, j + Math.sign(v)));
    }
    this.railTo(stops[j], v);
  }

  private clearCards() {
    this.buildGen++;
    if (this.mountRaf) {
      cancelAnimationFrame(this.mountRaf);
      this.mountRaf = 0;
    }
    window.clearTimeout(this.themeT);
    this.flushDrop();
    this.railMove?.spring.stop();
    this.railMove = null;
    this.railPos = null;
    this.railBaseScroll = null;
    this.railStops = [];
    this.rail.style.scrollSnapType = "";
    this.mountActiveFn = null;
    this.cardCleanups.forEach((fn) => fn());
    this.cardCleanups = [];
    this.rail.replaceChildren();
    this.views = [];
  }

  /** Termine immédiatement un `dropBack` en cours pour ne jamais laisser de `.sys-flyer` orphelin. */
  private flushDrop() {
    const d = this.drop;
    if (!d) return;
    d.spring.stop();
    d.finish();
  }

  /** Pose immédiatement la vraie page dans sa carte si elle volait encore. */
  private flushLanding() {
    const l = this.landing;
    if (!l) return;
    l.spring.stop();
    l.finish();
  }

  /** Une carte : libellé (icône, nom, année) et cadre de l'aperçu. */
  private makeCard(name: Skin, i: number, cw: number, sh: number) {
    const { strings } = this.deps;
    const c = document.createElement("button");
    c.type = "button";
    c.className = "sys-card";
    c.style.setProperty("--n", String(i));
    c.setAttribute(
      "aria-label",
      fillLabel(strings.openCard, strings.names[name], strings.years[name]),
    );
    const lab = document.createElement("span");
    lab.className = "sys-lab";
    lab.setAttribute("aria-hidden", "true");
    lab.innerHTML = `<span class="sys-ico" style="background:${ICON[name]}"></span>`;
    lab.append(strings.names[name]);
    const em = document.createElement("em");
    em.textContent = strings.years[name];
    lab.append(em);
    const shot = document.createElement("span");
    shot.className = "sys-shot";
    shot.style.width = `${cw}px`;
    shot.style.height = `${sh}px`;
    shot.style.background = tintOf(name);
    c.append(lab, shot);
    return { c, shot };
  }

  /** Construit les 4 cartes, chacune à la position de lecture. */
  private build(deferActive = false) {
    const W = this.W;
    const H = this.H;
    const fit = W >= 760;
    this.rail.classList.toggle("fit", fit);
    this.clearCards();
    const gen = this.buildGen;
    const rows = fit ? 2 : 1;
    const shotH =
      (this.rail.clientHeight - 24 - (rows - 1) * 22) / rows - 30;
    let cw = fit ? Math.min((W - 76) / 2, 640) : Math.min(W * 0.76, 340);
    cw = Math.min(cw, (Math.max(90, shotH) * W) / H);
    const k = cw / W;
    this.rail.style.paddingInline = fit ? "24px" : `${(W - cw) / 2}px`;
    // Positions exactes de centrage (padding-inline = (W - cw)/2, gap = 14px) :
    // zéro lecture `offsetLeft`/`offsetWidth` pendant les gestes.
    this.railStops = fit ? [] : skinMeta.map((_, i) => i * (cw + 14));

    const shots: HTMLElement[] = [];
    const mountQueue: (() => void)[] = [];
    let draining = false;
    const drainQueue = () => {
      if (draining || gen !== this.buildGen) return;
      draining = true;
      const next = () => {
        this.mountRaf = 0;
        if (gen !== this.buildGen) {
          draining = false;
          return;
        }
        const job = mountQueue.shift();
        if (job) {
          job();
          if (mountQueue.length > 0) {
            this.mountRaf = requestAnimationFrame(next);
          } else {
            draining = false;
          }
        } else {
          draining = false;
        }
      };
      // Attend 2 frames pour ne jamais bloquer la frame 0 du vol FLIP.
      this.mountRaf = requestAnimationFrame(() => {
        this.mountRaf = requestAnimationFrame(next);
      });
    };

    // Monte d'abord les cartes voisines de l'époque active.
    const order = skinMeta
      .map((_, i) => i)
      .sort((a, b) => Math.abs(a - this.era) - Math.abs(b - this.era));

    skinMeta.forEach(({ name }, i) => {
      const { c, shot } = this.makeCard(name, i, cw, H * k);
      shots[i] = shot;
      // Squelette (reflet qui passe) tant que l'aperçu n'est pas posé
      if (i !== this.era) shot.classList.add("ske");
      c.addEventListener("mouseenter", () => {
        if (fit && this.mode === "nav" && !this.cd) this.setFocus(i, true);
      });
      this.cardCleanups.push(this.bindCardWheel(c, i));
      this.rail.append(c);
      this.views[i] = null;
    });

    const mountInto = (i: number, view: View | null) => {
      const shot = shots[i];
      this.views[i] = view;
      if (!view || !shot || !shot.isConnected) return;
      if (shot.classList.contains("ske")) {
        shot.classList.add("fresh");
      }
      shot.classList.remove("ske");
      view.resetFrame(k);
      shot.append(view.frame);
      view.place(this.anchor, k);
    };

    for (const i of order) {
      const name = skinMeta[i].name;
      if (i === this.era) {
        if (!deferActive) mountInto(i, liveView(name, W, H));
      } else {
        void loadPreview(this.deps.locale, name).then((t) => {
          if (!t || gen !== this.buildGen || !shots[i]?.isConnected) return;
          mountQueue.push(() => {
            if (gen !== this.buildGen || !shots[i]?.isConnected) return;
            mountInto(i, previewView(t, this.deps.locale, name, W, H));
          });
          drainQueue();
        });
      }
    }

    return {
      mountActive: () => {
        const shot = shots[this.era];
        if (!shot || !shot.isConnected || this.views[this.era]) return;
        const view = liveView(skinMeta[this.era].name, W, H);
        this.views[this.era] = view;
        if (!view) return;
        view.resetFrame(k);
        shot.append(view.frame);
        view.place(this.anchor, k);
      },
    };
  }

  openSwitcher(v: { x?: number; y?: number } = {}) {
    if (this.open || this.mode === "busy" || this.sd) return;
    this.bar.classList.remove("riffle");
    haptic("open");
    this.markDiscovered();
    this.prefetchAll();
    this.mode = "nav";
    this.swallowCard = false;
    const stage = this.freezeHere();
    const { mountActive } = this.build(true);
    this.mountActiveFn = mountActive;
    this.sw.classList.add("on");
    this.center(this.era, false);
    this.setOpen(true);
    this.barState();
    const shot = this.shotOf(this.era);
    if (!stage || !shot) return;

    shot.style.visibility = "hidden";
    // La vraie page vole jusque dans sa carte : on ne clone `liveView`
    // qu'à l'atterrissage pour garder la frame 0 instantanée.
    this.flyStageTo(shot, v, () => {
      mountActive();
      shot.style.visibility = "";
      stage.style.visibility = "hidden";
      stage.style.zIndex = "";
      stage.style.boxShadow = "";
    });
    this.card(this.era)?.focus({ preventScroll: true });
  }

  /** La vraie page (gelée) rétrécit jusqu'à sa carte. */
  private flyStageTo(
    shot: HTMLElement,
    v: { x?: number; y?: number },
    done: () => void,
  ) {
    const stage = stageEl();
    if (!stage) return;
    const r = shot.getBoundingClientRect();
    const to = { x: r.left, y: r.top, s: r.width / this.W };
    stage.style.zIndex = "310";
    stage.style.boxShadow = SHADOW;
    stage.style.transformOrigin = "0 0";
    stage.style.transition = "none";
    // Rayon figé pendant le vol : seul `transform` change à chaque image.
    stage.style.borderRadius = `${14 / to.s}px`;
    const finish = () => {
      this.landing = null;
      this.poseStage(to);
      done();
    };
    this.landing = {
      finish,
      spring: this.fly(this.stagePose, to, FEEL_LAND, v, this.poseStage, finish),
    };
  }

  /** La carte i, tenue en main : la vraie page ou l'aperçu, posé sur elle. */
  private grab(i: number): Flight | null {
    // Carte rattrapée pendant qu'elle retombe : on la reprend où elle est
    if (this.drop?.G.i === i) {
      const { G, spring: falling } = this.drop;
      falling.stop();
      this.drop = null;
      G.off = this.offset(G.pose, G.rest);
      this.g = G;
      return G;
    }
    this.flushDrop();
    const shot = this.shotOf(i);
    if (!shot) return null;
    const r = shot.getBoundingClientRect();
    const s = r.width / this.W;
    const rest: Pose = { x: r.left, y: r.top, s };
    let pose = rest;
    // Même chose pour la vraie page qui n'a pas fini de rejoindre sa carte
    if (this.landing && i === this.era) {
      this.landing.spring.stop();
      this.landing = null;
      pose = this.stagePose;
    } else {
      this.flushLanding();
    }
    let el: HTMLElement | null = null;
    let home: string | undefined;
    const isStage = i === this.era;
    if (isStage) {
      el = stageEl();
      if (!el) return null;
      el.style.visibility = "";
      el.style.zIndex = "310";
      el.style.boxShadow = SHADOW;
      el.style.transformOrigin = "0 0";
    } else {
      const view = this.views[i];
      if (view) {
        el = view.frame;
        home = el.style.cssText;
      } else {
        // Aperçu pas encore là : une page teintée fera le cover
        el = document.createElement("div");
        el.style.background = tintOf(skinMeta[i].name);
      }
      el.classList.add("sys-flyer");
      el.style.width = `${this.W}px`;
      el.style.height = `${this.H}px`;
      document.body.append(el);
    }
    el.style.transition = "none";
    el.style.borderRadius = `${14 / s}px`;
    shot.style.visibility = "hidden";
    const off = this.offset(pose, rest);
    const G: Flight = { el, i, isStage, shot, rest, pose, off, home };
    this.poseFlight(G, pose);
    this.g = G;
    return G;
  }

  private offset(a: Pose, b: Pose): Pose {
    return { x: a.x - b.x, y: a.y - b.y, s: a.s - b.s };
  }

  /**
   * Multitâche refermé : si le focus clavier y était, il revient à la
   * pilule (sinon il tomberait sur `body` avec les cartes retirées).
   */
  private closeCards() {
    const hadFocus = this.sw.contains(document.activeElement);
    this.clearCards();
    if (hadFocus) {
      this.bar.focus({ preventScroll: true });
    }
  }

  /** La carte tenue s'agrandit en plein écran ; le vrai skin suit derrière. */
  private zoomIn(i: number, v: { x?: number; y?: number } = {}) {
    const G = this.g;
    this.g = null;
    if (!G) return;
    this.mode = "busy";
    if (!G.isStage) haptic("confirm");
    const el = G.el;
    this.sw.classList.remove("on", "dragging");
    this.setOpen(false);
    this.setTheme(i);

    const finish = () => {
      if (G.isStage) {
        G.shot.style.visibility = "";
        unfreeze();
        this.closeCards();
        this.mode = "nav";
        this.syncScroll();
        return;
      }
      el.style.borderRadius = "0px";
      el.style.boxShadow = "none";
      el.style.transition = "none";
      el.style.transform = "none";
      this.setEra(i);
      this.deps.switchSkin(skinMeta[i].name, {
        anchor: this.anchor,
        cover: el,
        onDone: (ok) => {
          this.closeCards();
          this.switchDone(ok);
        },
      });
    };
    const full = { x: 0, y: 0, s: 1 };
    this.fly(G.pose, full, FEEL_PAGE, v, (p) => this.poseFlight(G, p), finish);
  }

  /**
   * Fin d'un changement de skin. S'il a échoué (réseau),
   * la page d'origine est rendue telle quelle : la pilule et la couleur du
   * navigateur reviennent au vrai skin.
   */
  private switchDone(ok: boolean) {
    if (!ok) {
      this.setEra(this.indexOf(this.deps.skin));
      this.setTheme(this.era);
    }
    this.mode = "nav";
    this.syncScroll();
  }

  /** Geste abandonné : la carte retombe à sa place et rebondit. */
  private dropBack(v: { x?: number; y?: number } = {}) {
    const G = this.g;
    this.g = null;
    if (!G) return;
    const finish = () => {
      this.drop = null;
      this.poseFlight(G, G.rest);
      if (G.isStage && !this.views[G.i]) {
        this.mountActiveFn?.();
      }
      G.shot.style.visibility = "";
      if (G.isStage) {
        G.el.style.visibility = "hidden";
        G.el.style.zIndex = "";
        G.el.style.boxShadow = "";
      } else if (G.home !== undefined) {
        G.el.classList.remove("sys-flyer");
        G.el.style.cssText = G.home;
        if (G.shot.isConnected) G.shot.append(G.el);
        else G.el.remove();
      } else {
        G.el.remove();
      }
    };
    this.drop = {
      G,
      finish,
      spring: this.fly(
        G.pose,
        G.rest,
        FEEL_DROP,
        v,
        (p) => this.poseFlight(G, p),
        finish,
      ),
    };
  }

  private pick(i: number) {
    if (!this.open) return;
    // La file s'arrête là où elle est : la carte s'ouvre depuis cette place
    this.railMove?.spring.stop();
    this.railMove = null;
    this.setFocus(i);
    if (this.grab(i)) this.zoomIn(i);
  }

  /** Retour à la page en cours (fond, pilule, Échap). */
  back() {
    if (this.open && this.mode === "nav") this.pick(this.era);
  }

  // --------------------------------------------- gestes : cartes

  /**
   * Vers le bas la carte suit et grandit ; vers le haut un élastique la
   * retient, bien droite : elle monte et redescend, sans partir de côté.
   */
  private cardFollow(dx: number, dy: number) {
    const G = this.g;
    if (!G) return;
    const { rest, off } = G;
    const p = Math.max(0, Math.min(1, dy / (this.H * 0.4)));
    const s = rest.s + (1 - rest.s) * 0.35 * p;
    this.poseFlight(G, {
      x: rest.x + off.x + (this.W * (rest.s - s)) / 2 + rubber(dx, 90) * p,
      y: rest.y + off.y + (dy > 0 ? dy : rubber(dy, CARD_UP_LIMIT)),
      s: s + off.s,
    });
  }

  private cardGrabStart(i: number, c: HTMLElement) {
    this.setFocus(i);
    if (!this.grab(i)) return false;
    this.sw.classList.add("dragging");
    c.classList.add("held");
    return true;
  }

  /** Relâchement : la carte s'ouvre si elle est assez descendue (ou lancée). */
  private cardRelease(
    c: HTMLElement,
    i: number,
    dy: number,
    v: { x: number; y: number },
  ) {
    this.sw.classList.remove("dragging");
    c.classList.remove("held");
    // Descendue puis renvoyée vers le haut : le visiteur a changé d'avis
    const down = dy > CARD_DOWN_PX && v.y > -FLING_V;
    if (down || (dy > 30 && v.y > FLING_V)) {
      this.zoomIn(i, { y: Math.max(0, v.y) });
      return;
    }
    // Tirée vers le haut, la carte était freinée par l'élastique : son élan aussi
    // Carte voisine : la file la recentre pendant qu'elle retombe
    if (this.g && !this.rail.classList.contains("fit")) {
      this.g.rest = {
        ...this.g.rest,
        x: this.g.rest.x + this.railNow() - this.stopOf(i),
      };
    }
    this.dropBack({ y: dy < 0 ? v.y * 0.3 : v.y });
    this.center(i, true);
  }

  private onSwitcherPointerDown = (e: PointerEvent) => {
    if (this.cd) return; // second doigt
    // Nouveau geste : le clic d'un glissement précédent est oublié
    this.swallowCard = false;
    if (!this.open || this.mode !== "nav" || e.button > 0) return;
    const c = (e.target as Element).closest<HTMLElement>(".sys-card");
    const move = this.railMove;
    const caught = !!move && Math.abs(this.railNow() - move.to) > 12;
    if (move) {
      // Le doigt arrête la file sous lui
      if (caught) {
        move.spring.stop();
        this.railMove = null;
      } else {
        this.railRest(move.to);
      }
    }
    this.cd = {
      c,
      i: c ? this.cards().indexOf(c) : -1,
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      ax: "",
      dx: 0,
      dy: 0,
      at: performance.now(),
      pos: this.undetent(this.railNow()),
      caught,
      cap: c ?? this.sw,
      vx: velocityTracker(),
      vy: velocityTracker(),
    };
  };

  private onSwitcherPointerMove = (e: PointerEvent) => {
    const cd = this.cd;
    if (!cd || e.pointerId !== cd.id) return;
    const dx = e.clientX - cd.x;
    const dy = e.clientY - cd.y;
    cd.vx.push(e.clientX);
    cd.vy.push(e.clientY);
    if (!cd.ax) {
      if (Math.hypot(dx, dy) < TAP_SLOP_PX) return;
      const vertical = Math.abs(dy) > Math.abs(dx) && !cd.caught && !!cd.c;
      if (!vertical && this.rail.classList.contains("fit")) {
        this.cd = null; // grille : rien à faire défiler
        return;
      }
      cd.ax = vertical ? "y" : "x";
      // L'origine devient ce point : le mouvement part sans à-coup
      cd.x = e.clientX;
      cd.y = e.clientY;
      try {
        cd.cap.setPointerCapture(e.pointerId);
      } catch {
        /* capture refusée : on suit quand même */
      }
      if (vertical && cd.c) {
        if (!this.cardGrabStart(cd.i, cd.c)) this.cd = null;
      } else {
        this.flushDrop();
        this.flushLanding();
      }
      return;
    }
    cd.dx = dx;
    cd.dy = dy;
    if (cd.ax === "y") {
      this.cardFollow(dx, dy);
      return;
    }
    if (this.railStops.length === 0) return;
    const min = this.railStops[0];
    const max = this.railStops[this.railStops.length - 1];
    const raw = cd.pos - dx;
    const to = Math.max(min, Math.min(max, raw));
    this.railDraw(this.detent(to) + rubber(raw - to, RAIL_EDGE_LIMIT));
  };

  /** pointerup, ou geste interrompu (pointercancel, capture perdue). */
  private onSwitcherPointerEnd = (e: PointerEvent) => {
    const cd = this.cd;
    if (!cd || e.pointerId !== cd.id) return;
    // Au toucher, l'élément visé capture d'office le doigt : quand la carte
    // le reprend, il émet lui aussi `lostpointercapture`. Ce n'est pas la fin
    // du geste, seule la perte de NOTRE capture compte.
    if (e.type === "lostpointercapture" && e.target !== cd.cap) return;
    this.cd = null;
    const up = e.type === "pointerup";
    if (!cd.ax) {
      // Simple toucher : il ouvre la carte du premier coup, même si la file
      // glissait encore. Traité ici, comme pour la pilule : sur une carte en
      // mouvement, le navigateur n'émet pas toujours de clic.
      const tap = up && !(cd.caught && performance.now() - cd.at > HOLD_MS);
      if (tap && cd.c) {
        this.swallowCard = true;
        this.pick(cd.i);
      } else if (cd.caught) {
        // La file a été retenue sous le doigt : elle se recale
        this.swallowCard = true;
        this.railRelease(0);
      }
      return;
    }
    // Le clic qui suit ce relâchement (souris) ne doit rien ouvrir
    this.swallowCard = true;
    const v = up ? { x: cd.vx.v, y: cd.vy.v } : { x: 0, y: 0 };
    if (cd.ax === "x") this.railRelease(-v.x);
    else if (cd.c) this.cardRelease(cd.c, cd.i, up ? cd.dy : 0, v);
  };

  /** Deux doigts vers le bas sur une carte : elle s'ouvre, comme au doigt. */
  private bindCardWheel(c: HTMLElement, i: number) {
    let latch = onceLatch();
    let lastDy = 0;
    return bindWheelGesture(c, {
      enabled: () => this.open && this.mode === "nav" && !this.cd && !this.g && !this.railMove,
      accept: (axis, _dx, dy) => {
        if (axis !== "y" || dy <= 0) return false;
        latch = onceLatch();
        lastDy = 0;
        return this.cardGrabStart(i, c);
      },
      move: (_dx, dy) => {
        lastDy = dy;
        this.cardFollow(0, dy);
        return latch(dy > CARD_DOWN_PX);
      },
      end: (_dx, dy, v) => {
        this.cardRelease(c, i, Math.max(dy, lastDy), { x: 0, y: v.y });
      },
    });
  }

  private onSwitcherClick = (e: MouseEvent) => {
    if (this.mode !== "nav") return;
    // Entrée au clavier (detail 0) : jamais avalée
    if (this.swallowCard && e.detail !== 0) {
      this.swallowCard = false;
      return;
    }
    const c = (e.target as Element).closest<HTMLElement>(".sys-card");
    if (c) {
      this.pick(this.cards().indexOf(c));
      return;
    }
    this.back();
  };

  /** Le focus suit la carte la plus proche du centre (zéro lecture DOM). */
  private focusNearest(pos: number, commitTheme = false) {
    const stops = this.railStops;
    if (stops.length === 0) return;
    let best = 0;
    let d = Infinity;
    for (let j = 0; j < stops.length; j++) {
      const x = Math.abs(stops[j] - pos);
      if (x < d) {
        d = x;
        best = j;
      }
    }
    if (best !== this.focus) this.setFocus(best, commitTheme);
  }

  private onRailScroll = () => {
    // Multitâche refermé : la file revient à 0 quand on vide les cartes, ce
    // défilement-là ne doit pas déplacer le focus (ni la teinte du navigateur).
    if (!this.open || this.rail.classList.contains("fit") || this.railScrollRaf)
      return;
    this.railScrollRaf = window.requestAnimationFrame(() => {
      this.railScrollRaf = 0;
      if (!this.open || this.rail.classList.contains("fit")) return;
      // Menée au doigt ou par un ressort, la file gère elle-même son focus
      if (this.railPos === null && !this.cd) {
        this.focusNearest(this.rail.scrollLeft, false);
        window.clearTimeout(this.themeT);
        this.themeT = window.setTimeout(() => {
          if (this.open) this.setTheme(this.focus);
        }, 140);
      }
    });
  };

  // ------------------------------------- gestes : pilule et côté

  private stageFollowUp(up: number, dx = 0) {
    const stage = stageEl();
    if (!stage) return;
    const W = this.W;
    const H = this.H;
    const p = Math.min(1, up / (H * 0.45));
    const s = 1 - p * 0.42;
    stage.style.transition = "none";
    stage.style.zIndex = "310";
    stage.style.transformOrigin = "0 0";
    stage.style.borderRadius = p > 0.02 ? "20px" : "0px";
    this.poseStage({
      x: (W * (1 - s)) / 2 + dx * 0.7 * Math.min(1, up / 80),
      y: H * (1 - s) * 0.32,
      s,
    });
  }

  /**
   * La page remonte à pleine taille. Les gestes attendent la fin de
   * l'animation : sinon le dégel tomberait au milieu du geste suivant.
   */
  private stageSnapBack(v: { x?: number; y?: number } = {}) {
    const stage = stageEl();
    if (!stage) return;
    this.mode = "busy";
    const full = { x: 0, y: 0, s: 1 };
    this.fly(this.stagePose, full, FEEL_PAGE, v, this.poseStage, () => {
      unfreeze();
      this.mode = "nav";
      this.syncScroll();
    });
  }

  /** Ne monte le voisin que dans le sens réellement glissé (divise le coût par 2). */
  private ensureSideNeighbor(d: -1 | 1): HTMLElement | undefined {
    const sd = this.sd;
    if (!sd) return undefined;
    if (sd.nb[d]) return sd.nb[d];
    const j = this.era + d;
    if (j < 0 || j >= skinMeta.length) return undefined;
    const name = skinMeta[j].name;
    const ready = loadPreview(this.deps.locale, name);
    const el = document.createElement("div");
    el.style.background = tintOf(name);
    el.className = "sys-flyer";
    el.style.width = `${this.W}px`;
    el.style.height = `${this.H}px`;
    el.style.transformOrigin = "50% 50%";
    el.style.borderRadius = "18px";
    document.body.append(el);
    // L'aperçu est en général déjà en cache (préchargé au repos)
    void ready.then((t) => {
      if (!t || !el.isConnected) return;
      const view = previewView(t, this.deps.locale, name, this.W, this.H);
      view.resetFrame(1);
      el.append(view.frame);
      view.place(sd.a, 1);
    });
    sd.nb[d] = el;
    return el;
  }

  private sideStart(): boolean {
    if (this.open || this.sd || this.mode !== "nav") return false;
    this.markDiscovered();
    const a = this.liveAnchor();
    this.anchor = a;
    const stage = freeze();
    if (!stage) return false;
    stage.style.zIndex = "310";
    stage.style.transformOrigin = "50% 50%";
    stage.style.boxShadow = SHADOW;
    stage.style.borderRadius = "18px";
    this.sd = {
      a,
      nb: {},
      dx: 0,
      at: { dx: 0, s: 1 },
      vel: velocityTracker(),
    };
    this.sidePos(0);
    return true;
  }

  private sideSet(el: HTMLElement, x: number, s: number) {
    el.style.transition = "none";
    el.style.transform = `translate3d(${x}px,0,0) scale(${s})`;
  }

  /** La page et ses voisines, décalées de `dx` à l'échelle `s`. */
  private sideDraw(sd: SideDrag, dx: number, s: number) {
    const stage = stageEl();
    if (!stage) return;
    sd.at = { dx, s };
    this.sideSet(stage, dx, s);
    for (const d of [-1, 1] as const) {
      const n = sd.nb[d];
      if (n) this.sideSet(n, dx + d * (this.W * s + GAP), s);
    }
  }

  private sidePos(dx: number) {
    if (!this.sd) return;
    const s = 1 - 0.08 * Math.min(1, Math.abs(dx) / (this.W * 0.25));
    this.sideDraw(this.sd, dx, s);
  }

  /** Suivi du doigt sur le côté (dx brut), élastique aux extrémités. */
  private sideMove(dx: number) {
    const sd = this.sd;
    if (!sd) return false;
    sd.vel.push(dx);
    const dir = (dx < 0 ? 1 : -1) as -1 | 1;
    const ok = dx !== 0 && !!this.ensureSideNeighbor(dir);
    sd.dx = ok ? dx : rubber(dx, 120);
    const over = ok && Math.abs(dx) > this.W * SIDE_RATIO;
    this.sidePos(sd.dx);
    return over;
  }

  /** Fin du glissement latéral ; `cancel` : geste interrompu, on revient. */
  private sideEnd(cancel = false) {
    const S = this.sd;
    this.sd = null;
    const stage = stageEl();
    if (!S || !stage) return;
    const W = this.W;
    const d = (S.dx < 0 ? 1 : -1) as -1 | 1;
    const n = S.nb[d];
    const v = S.vel.v;
    const flung = Math.abs(v) > 0.45;
    const along = Math.sign(v) === Math.sign(S.dx);
    const go =
      !cancel &&
      !!n &&
      // Assez loin (sauf si le doigt repart en arrière), ou lancé
      (flung ? along && Math.abs(S.dx) > 30 : Math.abs(S.dx) > W * SIDE_RATIO);
    this.mode = "busy";
    const slide = (dx: number, feel: SpringFeel, speed: number, done: () => void) =>
      this.animate({
        from: { dx: S.at.dx, w: S.at.s * W },
        to: { dx, w: W },
        velocity: { dx: speed },
        feel,
        update: (p) => this.sideDraw(S, p.dx, p.w / W),
        done,
      });
    if (go && n) {
      haptic("confirm");
      const target = this.era + d;
      this.setTheme(target);
      slide(-d * (W + GAP), FEEL_PAGE, v, () => {
        S.nb[-d as -1 | 1]?.remove();
        n.style.transform = "none";
        n.style.borderRadius = "0px";
        n.style.boxShadow = "none";
        stage.style.visibility = "hidden";
        this.setEra(target);
        this.deps.switchSkin(skinMeta[target].name, {
          anchor: S.a,
          cover: n,
          onDone: (ok) => this.switchDone(ok),
        });
      });
    } else {
      // En bout de file l'élastique freinait le doigt : son élan aussi
      slide(0, FEEL_LAND, cancel ? 0 : n ? v : v * 0.3, () => {
        Object.values(S.nb).forEach((x) => x?.remove());
        unfreeze();
        this.mode = "nav";
        this.syncScroll();
      });
    }
  }

  /** La pilule accompagne le doigt, retenue par un élastique. */
  private pillFollow(dx: number, dy: number) {
    const x = rubber(dx, PILL_LIMIT);
    const y = rubber(dy, PILL_LIMIT * 0.6);
    this.bar.style.translate = `${x}px ${y}px`;
    return { x, y };
  }

  private pillRelease(dx: number, dy: number) {
    this.pillSpring?.stop();
    this.pillSpring = this.animate({
      from: this.pillFollow(dx, dy),
      to: { x: 0, y: 0 },
      feel: FEEL_PILL,
      update: ({ x, y }) => {
        this.bar.style.translate = `${x}px ${y}px`;
      },
      done: () => {
        this.bar.style.translate = "";
      },
    });
  }

  private onBarPointerDown = (e: PointerEvent) => {
    this.barSkip = false;
    if (this.open || this.sd || this.mode !== "nav" || e.button > 0) return;
    this.riffleCards();
    this.pillSpring?.stop();
    this.d0 = {
      x: e.clientX,
      y: e.clientY,
      ax: "",
      up: 0,
      dx: 0,
      vx: velocityTracker(),
      vy: velocityTracker(),
    };
    try {
      this.bar.setPointerCapture(e.pointerId);
    } catch {
      /* rien */
    }
    this.bar.classList.add("drag");
  };

  private onBarPointerMove = (e: PointerEvent) => {
    const d0 = this.d0;
    if (!d0) return;
    const dx = e.clientX - d0.x;
    const up = d0.y - e.clientY;
    d0.dx = dx;
    d0.up = up;
    d0.vx.push(dx);
    d0.vy.push(-up);
    this.pillFollow(dx, -up);
    if (!d0.ax) {
      if (Math.hypot(dx, up) < 8) return;
      d0.ax = Math.abs(dx) > Math.abs(up) ? "x" : up > 0 ? "y" : "n";
      if (d0.ax === "y") this.freezeHere();
      if (d0.ax === "x" && !this.sideStart()) d0.ax = "n";
    }
    if (d0.ax === "y") {
      this.stageFollowUp(Math.max(0, up), dx);
    } else if (d0.ax === "x") {
      this.sideMove(dx);
    }
  };

  /**
   * pointerup, ou geste interrompu (pointercancel : le système reprend la
   * main, par exemple la barre d'accueil iOS juste sous la pilule ; capture
   * perdue). Interrompu, un geste n'ouvre ni ne change rien : tout revient.
   */
  private onBarPointerEnd = (e: PointerEvent) => {
    const d0 = this.d0;
    if (!d0) return;
    // Capture d'un enfant reprise par la pilule : le geste continue
    if (e.type === "lostpointercapture" && e.target !== this.bar) return;
    this.d0 = null;
    this.pillRelease(d0.dx, -d0.up);
    this.bar.classList.remove("drag");
    const cancel = e.type !== "pointerup";
    this.barSkip = !cancel;
    if (d0.ax === "x") {
      if (this.sd) this.sideEnd(cancel);
    } else if (d0.ax === "y") {
      const v = { x: d0.vx.v, y: d0.vy.v };
      const open =
        (d0.up > PILL_UP_PX && v.y < FLING_V) ||
        (d0.up > 24 && v.y < -FLING_V);
      // La page est plus petite et monte moins vite que le doigt
      if (!cancel && open) this.openSwitcher({ x: v.x * 0.5, y: v.y * 0.3 });
      else this.stageSnapBack();
    } else if (!d0.ax && !cancel) {
      this.toggle();
    }
  };

  private onBarClick = (e: MouseEvent) => {
    // Le toucher est déjà traité au pointerup ; le clic clavier (detail 0)
    // passe ici.
    if (this.barSkip && e.detail !== 0) {
      this.barSkip = false;
      return;
    }
    this.toggle();
  };

  private toggle() {
    if (this.mode !== "nav") return;
    if (this.open) this.back();
    else this.openSwitcher();
  }

  /** Flèches : l'époque voisine arrive, animée comme un glissement. */
  private stepEra(d: -1 | 1) {
    const j = this.era + d;
    if (j < 0 || j >= skinMeta.length) return;
    if (!this.sideStart() || !this.sd) return;
    this.ensureSideNeighbor(d);
    this.sidePos(0);
    this.sd.dx = -d * this.W * 0.5;
    this.sideEnd();
  }

  private onBarKeyDown = (e: KeyboardEvent) => {
    if (this.open || this.sd || this.mode !== "nav") return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      this.stepEra(e.key === "ArrowRight" ? 1 : -1);
    }
  };

  private onDocKeyDown = (e: KeyboardEvent) => {
    if (!this.open || this.mode !== "nav") return;
    if (e.key === "Escape") {
      e.preventDefault();
      this.back();
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      this.center(this.focus + (e.key === "ArrowRight" ? 1 : -1), true);
      this.card(this.focus)?.focus({ preventScroll: true });
    }
  };

  /** Pavé tactile sur la pilule : côté = époque voisine, haut = multitâche. */
  private bindBarWheel() {
    let ax: "x" | "y" | "" = "";
    let latch = onceLatch();
    return bindWheelGesture(this.bar, {
      enabled: () => !this.open && !this.sd && this.mode === "nav",
      accept: (axis, _dx, dy) => {
        latch = onceLatch();
        if (axis === "y") {
          if (dy >= 0) return false; // doigts vers le bas : la page défile
          ax = "y";
          this.freezeHere();
          return true;
        }
        ax = "x";
        return this.sideStart();
      },
      move: (dx, dy) => {
        if (ax === "x") return this.sideMove(dx);
        const up = Math.max(0, -dy);
        this.stageFollowUp(up);
        return latch(up > PILL_UP_PX);
      },
      end: (_dx, dy) => {
        if (ax === "x") {
          if (this.sd) this.sideEnd();
        } else if (-dy > PILL_UP_PX) {
          this.openSwitcher();
        } else {
          this.stageSnapBack();
        }
        ax = "";
      },
    });
  }

  // ------------------------------------------------------ branchements

  private on<K extends keyof HTMLElementEventMap>(
    el: HTMLElement | Window | Document,
    type: K | string,
    fn: (e: never) => void,
    opts?: AddEventListenerOptions,
  ) {
    el.addEventListener(type, fn as EventListener, opts);
    this.cleanups.push(() =>
      el.removeEventListener(type, fn as EventListener, opts),
    );
  }

  private bind() {
    this.on(window, "scroll", this.onScroll, { passive: true });
    this.on(this.bar, "pointerdown", this.onBarPointerDown);
    this.on(this.bar, "pointermove", this.onBarPointerMove);
    this.on(this.bar, "pointerup", this.onBarPointerEnd);
    this.on(this.bar, "pointercancel", this.onBarPointerEnd);
    this.on(this.bar, "lostpointercapture", this.onBarPointerEnd);
    this.on(this.bar, "click", this.onBarClick);
    this.on(this.bar, "keydown", this.onBarKeyDown);
    this.on(this.bar, "pointerenter", (e: PointerEvent) => {
      const wasMini = this.bar.classList.contains("mini");
      this.prefetchAll();
      document.documentElement.dataset.pillHover = "";
      if (e.pointerType === "mouse" && !this.open) {
        this.riffleCards(wasMini ? 170 : 0);
      }
    });
    this.on(this.bar, "pointerleave", () => {
      delete document.documentElement.dataset.pillHover;
    });
    this.on(this.bar, "focus", () => this.prefetchAll());
    this.on(this.sw, "pointerdown", this.onSwitcherPointerDown);
    this.on(this.sw, "pointermove", this.onSwitcherPointerMove);
    this.on(this.sw, "pointerup", this.onSwitcherPointerEnd);
    this.on(this.sw, "pointercancel", this.onSwitcherPointerEnd);
    this.on(this.sw, "lostpointercapture", this.onSwitcherPointerEnd);
    this.on(this.rail, "scroll", this.onRailScroll, { passive: true });
    this.on(this.sw, "click", this.onSwitcherClick);
    this.on(document, "keydown", this.onDocKeyDown);
    this.on(window, "resize", () => {
      if (!this.open || this.g || this.cd || this.mode !== "nav") return;
      window.clearTimeout(this.resizeT);
      this.resizeT = window.setTimeout(() => {
        if (this.open && !this.g && !this.cd && this.mode === "nav") {
          this.flushLanding();
          this.build();
          this.center(this.focus, false);
        }
      }, 150);
    });
    this.cleanups.push(this.bindBarWheel());
  }

  destroy() {
    this.flushDrop();
    this.springs.forEach((sp) => sp.stop());
    this.bar.style.translate = "";
    window.clearTimeout(this.resizeT);
    window.clearTimeout(this.themeT);
    window.clearTimeout(this.riffleT);
    window.clearTimeout(this.riffleDelayT);
    cancelAnimationFrame(this.riffleRaf);
    cancelAnimationFrame(this.scrollRaf);
    cancelAnimationFrame(this.railScrollRaf);
    cancelAnimationFrame(this.mountRaf);
    delete document.documentElement.dataset.pillHover;
    this.cleanups.forEach((fn) => fn());
    this.cleanups = [];
    this.clearCards();
  }
}
