import { skinMeta, tintOf, type Skin } from "@/components/skins/meta";
import type { Locale } from "@/content/i18n";
import { anchorAt, type Anchor } from "@/lib/system/anchor";
import { tickOnce } from "@/lib/system/haptics";
import {
  liveView,
  loadPreview,
  previewView,
  type View,
} from "@/lib/system/previews";
import { freeze, isFrozen, stageEl, unfreeze } from "@/lib/system/stage";
import { velocityTracker } from "@/lib/system/velocity";
import { bindWheelGesture } from "@/lib/system/wheelGesture";
import { IntroCursor } from "./introCursor";

/**
 * Le moteur du multitâche : pilule, cartes, zoom FLIP, glissement latéral,
 * onboarding. Manipulation directe du DOM, comme la maquette, pour que la
 * page suive le doigt image par image sans passer par un rendu React.
 * React garde la main sur la pilule elle-même (année, points, libellé) :
 * le moteur lui signale l'époque affichée et l'ouverture du multitâche.
 *
 * Seuils (validés sur la maquette) :
 * - pilule vers le haut : la page suit, accroche à 60 px ;
 * - pilule sur le côté : accroche et validation à 22 % de la largeur ou
 *   selon la vitesse (0,45 px/ms), échelle jusqu'à 0,92, écart 16 px ;
 * - carte vers le bas : accroche à 80 px, ou 30 px et 0,5 px/ms ;
 * - un seul tic haptique par geste, au moment où il accroche.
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
  /** Onboarding mené à son terme : la page est rendue au visiteur */
  onIntroDone: () => void;
};

const EASE = "cubic-bezier(.3,.7,.2,1)";
const FLY_MS = 400;
const SIDE_MS = 340;
const BACK_MS = 300;
const GAP = 16;
const SHADOW = "0 20px 60px rgba(0,0,0,.55)";

const PILL_UP_PX = 60;
const CARD_DOWN_PX = 80;
const SIDE_RATIO = 0.22;
/** Chorégraphie d'onboarding pas finie après ce délai : on rend la main */
const INTRO_WATCHDOG_MS = 7000;
/** Rebond de la pilule en fin d'onboarding : 2 pulsations (cf. system.css) */
const PULSE_MS = 2 * 900;

const ICON: Record<Skin, string> = {
  word: "linear-gradient(135deg,#000080,#1084d0)",
  riso: "linear-gradient(135deg,#ff4fa3 50%,#ffd500 50%)",
  clean: "#0a0a0a;box-shadow:inset 0 0 0 1px #555",
  markdown: "#faf9f6;box-shadow:inset 0 0 0 2px #00875a",
};

export const fillLabel = (s: string, name: string, year: string) =>
  s.replace("{name}", name).replace("{year}", year);

/** Une page « en vol » : la vraie page (gelée) ou l'aperçu d'une carte. */
type Flight = {
  el: HTMLElement;
  i: number;
  isStage: boolean;
  shot: HTMLElement;
  x: number;
  y: number;
  s: number;
  /** cssText du cadre dans sa carte, pour l'y remettre */
  home?: string;
};

/** Carte tenue au doigt ou à la souris. */
type CardDrag = {
  c: HTMLElement;
  i: number;
  x: number;
  y: number;
  id: number;
  ax: "" | "x" | "y";
  dy: number;
  vel: ReturnType<typeof velocityTracker>;
  hook: ReturnType<typeof tickOnce>;
};

/** Pilule tenue : « n » = vers le bas, geste ignoré. */
type PillDrag = {
  x: number;
  y: number;
  ax: "" | "x" | "y" | "n";
  up: number;
  hook: ReturnType<typeof tickOnce>;
};

/** Glissement latéral vers l'époque voisine. */
type SideDrag = {
  a: Anchor;
  nb: Partial<Record<-1 | 1, HTMLElement>>;
  dx: number;
  vel: ReturnType<typeof velocityTracker>;
  hook: ReturnType<typeof tickOnce>;
};

export class MultitaskEngine {
  private era: number;
  private focus: number;
  private open = false;
  private mode: "nav" | "intro" | "busy" = "nav";
  private anchor: Anchor = { i: 0, f: 0 };
  private views: (View | null)[] = [];
  private destroyed = false;

  private g: Flight | null = null;
  private cd: CardDrag | null = null;
  private d0: PillDrag | null = null;
  private sd: SideDrag | null = null;
  /** Le clic qui suit un glissement de carte ne doit pas l'ouvrir */
  private swallowCard = false;
  /** Le toucher de la pilule est traité au pointerup, pas au clic */
  private barSkip = false;

  /** Minuteurs de chorégraphie, annulés dès qu'une autre commence */
  private timers: number[] = [];
  /** Fins d'animation qui doivent aboutir (seul `destroy` les annule) */
  private settles: number[] = [];
  private raf = 0;
  private dropT = 0;
  private lastY = 0;
  private upAcc = 0;
  private mini = false;
  private cleanups: (() => void)[] = [];
  private cardCleanups: (() => void)[] = [];
  private motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  private cursor: IntroCursor | null = null;
  /** Fin de l'onboarding (rend la main) ; null hors onboarding */
  private endIntro: (() => void) | null = null;

  constructor(
    private bar: HTMLButtonElement,
    private sw: HTMLElement,
    private rail: HTMLElement,
    private deps: EngineDeps,
  ) {
    this.era = this.indexOf(deps.skin);
    this.focus = this.era;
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

  private ms(n: number) {
    return this.reduce ? 0 : n;
  }

  private anim(ms: number) {
    return this.reduce
      ? "none"
      : `transform ${ms}ms ${EASE},border-radius ${ms}ms`;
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
    const meta = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    if (meta) meta.content = tintOf(skinMeta[i].name);
  }

  private later(fn: () => void, ms: number) {
    this.timers.push(window.setTimeout(fn, ms));
  }

  private settle(fn: () => void, ms: number) {
    const id = window.setTimeout(() => {
      this.settles = this.settles.filter((t) => t !== id);
      fn();
    }, ms);
    this.settles.push(id);
  }

  private wait(ms: number) {
    return new Promise<void>((r) => this.later(r, ms));
  }

  private stop() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    cancelAnimationFrame(this.raf);
    this.rail.style.scrollSnapType = "";
  }

  private liveAnchor(): Anchor {
    return anchorAt(document.documentElement, window.scrollY);
  }

  /** Fige la page en retenant d'abord la position de lecture. */
  private freezeHere() {
    if (!isFrozen()) {
      this.anchor = this.liveAnchor();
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

  /** Première interaction avec la pilule : on charge tout le monde. */
  private prefetchAll() {
    skinMeta.forEach(({ name }, j) => {
      if (j !== this.era) void loadPreview(this.deps.locale, name);
    });
  }

  // --------------------------------------------------------- pilule

  private barState() {
    this.bar.classList.toggle("mini", this.open || this.mini);
    this.bar.classList.toggle("swon", this.open);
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
    if (isFrozen() || this.open) return;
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

  private setFocus(i: number) {
    this.focus = (i + skinMeta.length) % skinMeta.length;
    this.cards().forEach((c, j) => c.classList.toggle("cur", j === this.focus));
    this.sw.style.setProperty("--tint", tintOf(skinMeta[this.focus].name));
    this.setTheme(this.focus);
  }

  private scrollLeftFor(c: HTMLElement) {
    return c.offsetLeft - (this.rail.clientWidth - c.offsetWidth) / 2;
  }

  private center(i: number, smooth: boolean) {
    this.setFocus(i);
    if (this.rail.classList.contains("fit")) return;
    const c = this.card(this.focus);
    if (!c) return;
    this.rail.scrollTo({
      left: this.scrollLeftFor(c),
      behavior: smooth && !this.reduce ? "smooth" : "instant",
    });
  }

  /** Défilement continu (sans aimantation) jusqu'à la carte i. */
  private glide(i: number, ms: number) {
    const c = this.card(i);
    if (!c) return;
    const from = this.rail.scrollLeft;
    const to = this.scrollLeftFor(c);
    const t0 = performance.now();
    this.rail.style.scrollSnapType = "none";
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      this.rail.scrollLeft = from + (to - from) * e;
      if (k < 1) this.raf = requestAnimationFrame(step);
      else this.rail.style.scrollSnapType = "";
    };
    this.raf = requestAnimationFrame(step);
  }

  private clearCards() {
    this.cardCleanups.forEach((fn) => fn());
    this.cardCleanups = [];
    this.rail.replaceChildren();
    this.views = [];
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
  private build() {
    const W = this.W;
    const H = this.H;
    const fit = W >= 760;
    this.rail.classList.toggle("fit", fit);
    this.clearCards();
    const rows = fit ? 2 : 1;
    const shotH =
      (this.rail.clientHeight - 24 - (rows - 1) * 22) / rows - 30;
    let cw = fit ? Math.min((W - 76) / 2, 640) : Math.min(W * 0.76, 340);
    cw = Math.min(cw, (Math.max(90, shotH) * W) / H);
    const k = cw / W;
    this.rail.style.paddingInline = fit ? "24px" : `${(W - cw) / 2}px`;

    skinMeta.forEach(({ name }, i) => {
      const { c, shot } = this.makeCard(name, i, cw, H * k);
      // Squelette (reflet qui passe) tant que l'aperçu n'est pas posé
      if (i !== this.era) shot.classList.add("ske");
      c.addEventListener("mouseenter", () => {
        if (fit && this.mode === "nav" && !this.cd) this.setFocus(i);
      });
      this.cardCleanups.push(this.bindCardWheel(c, i));
      this.rail.append(c);

      const mount = (view: View | null) => {
        this.views[i] = view;
        if (!view) return;
        // Aperçu arrivé après coup (onboarding) : il se pose en fondu
        if (shot.classList.contains("ske") && this.mode === "intro") {
          shot.classList.add("fresh");
        }
        shot.classList.remove("ske");
        view.frame.style.transform = `scale(${k})`;
        shot.append(view.frame);
        view.place(this.anchor, k);
      };
      if (i === this.era) {
        mount(liveView(name, W, H));
      } else {
        this.views[i] = null;
        void loadPreview(this.deps.locale, name).then((t) => {
          // Toujours la même construction ? (le multitâche a pu se refermer)
          if (!t || !shot.isConnected) return;
          mount(previewView(t, name, W, H));
        });
      }
    });
  }

  openSwitcher(instant = false, mode: "nav" | "intro" = "nav") {
    if (this.open || this.mode === "busy" || this.sd) return;
    this.prefetchAll();
    this.stop();
    this.mode = mode;
    this.swallowCard = false;
    const stage = this.freezeHere();
    this.build();
    this.sw.classList.add("on");
    this.center(this.era, false);
    this.setOpen(true);
    this.barState();
    const shot = this.shotOf(this.era);
    if (!stage || !shot) return;

    if (instant) {
      stage.style.visibility = "hidden";
    } else {
      shot.style.visibility = "hidden";
      // Annulé (stop) si l'on reprend la carte avant la fin du vol
      this.flyStageTo(shot, () => {
        if (this.g && this.g.shot === shot) return;
        shot.style.visibility = "";
        stage.style.visibility = "hidden";
        stage.style.zIndex = "";
        stage.style.boxShadow = "";
      });
    }
    this.card(this.era)?.focus({ preventScroll: true });
  }

  /** La vraie page (gelée) rétrécit jusqu'à sa carte. */
  private flyStageTo(shot: HTMLElement, done: () => void) {
    const stage = stageEl();
    if (!stage) return;
    const r = shot.getBoundingClientRect();
    const s = r.width / this.W;
    stage.style.zIndex = "310";
    stage.style.boxShadow = SHADOW;
    stage.style.transformOrigin = "0 0";
    stage.style.transition = this.anim(FLY_MS);
    stage.style.borderRadius = `${14 / s}px`;
    stage.style.transform = `translate(${r.left}px,${r.top}px) scale(${s})`;
    this.later(done, this.ms(FLY_MS + 10));
  }

  /** La carte i, tenue en main : la vraie page ou l'aperçu, posé sur elle. */
  private grab(i: number): Flight | null {
    window.clearTimeout(this.dropT);
    const shot = this.shotOf(i);
    if (!shot) return null;
    const r = shot.getBoundingClientRect();
    const s = r.width / this.W;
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
    el.style.transform = `translate(${r.left}px,${r.top}px) scale(${s})`;
    shot.style.visibility = "hidden";
    this.g = { el, i, isStage, shot, x: r.left, y: r.top, s, home };
    return this.g;
  }

  /**
   * Multitâche refermé : si le focus clavier y était, il revient à la
   * pilule (sinon il tomberait sur `body` avec les cartes retirées).
   */
  private closeCards() {
    const hadFocus = this.sw.contains(document.activeElement);
    this.clearCards();
    if (hadFocus && !this.endIntro) {
      this.bar.focus({ preventScroll: true });
    }
  }

  /** La carte tenue s'agrandit en plein écran ; le vrai skin suit derrière. */
  private zoomIn(i: number, after?: () => void) {
    const G = this.g;
    this.g = null;
    if (!G) return;
    this.mode = "busy";
    this.sw.classList.remove("on", "dragging");
    this.setOpen(false);
    this.setTheme(i);
    const el = G.el;
    void el.offsetWidth;
    el.style.transition = this.anim(FLY_MS);
    el.style.transform = "translate(0px,0px) scale(1)";
    el.style.borderRadius = "0px";

    this.settle(() => {
      if (G.isStage) {
        G.shot.style.visibility = "";
        unfreeze();
        this.closeCards();
        this.mode = "nav";
        this.syncScroll();
        after?.();
        return;
      }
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
          after?.();
        },
      });
    }, this.ms(FLY_MS + 20));
  }

  /**
   * Fin d'un changement de skin. S'il a échoué (cookie refusé, réseau),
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

  /** Geste abandonné : la carte retourne à sa place. */
  private dropBack() {
    const G = this.g;
    this.g = null;
    if (!G) return;
    G.el.style.transition = this.anim(BACK_MS);
    G.el.style.transform = `translate(${G.x}px,${G.y}px) scale(${G.s})`;
    this.dropT = window.setTimeout(() => {
      G.shot.style.visibility = "";
      if (G.isStage) {
        G.el.style.visibility = "hidden";
        G.el.style.zIndex = "";
        G.el.style.boxShadow = "";
      } else if (G.home !== undefined) {
        G.el.classList.remove("sys-flyer");
        G.el.style.cssText = G.home;
        G.shot.append(G.el);
      } else {
        G.el.remove();
      }
    }, this.ms(BACK_MS));
  }

  private pick(i: number, after?: () => void) {
    if (!this.open) return;
    this.stop();
    if (this.grab(i)) this.zoomIn(i, after);
    else after?.();
  }

  /** Retour à la page en cours (fond, pilule, Échap). */
  back() {
    if (this.open && this.mode === "nav") this.pick(this.era);
  }

  // --------------------------------------------- gestes : cartes

  private cardFollow(dy: number) {
    const G = this.g;
    if (!G) return;
    const d = dy > 0 ? dy : dy * 0.25;
    const p = Math.max(0, Math.min(1, dy / (this.H * 0.4)));
    const s = G.s + (1 - G.s) * 0.35 * p;
    G.el.style.transform = `translate(${G.x + (this.W * (G.s - s)) / 2}px,${G.y + d}px) scale(${s})`;
  }

  private cardGrabStart(i: number, c: HTMLElement) {
    this.setFocus(i);
    if (!this.grab(i)) return false;
    this.sw.classList.add("dragging");
    c.classList.add("held");
    return true;
  }

  /** Relâchement : la carte s'ouvre si elle est assez descendue (ou lancée). */
  private cardRelease(c: HTMLElement, i: number, dy: number, v: number) {
    this.sw.classList.remove("dragging");
    c.classList.remove("held");
    if (dy > CARD_DOWN_PX || (dy > 30 && v > 0.5)) {
      this.stop();
      this.zoomIn(i);
    } else {
      this.dropBack();
    }
  }

  private onRailPointerDown = (e: PointerEvent) => {
    // Nouveau geste : le clic d'un glissement précédent est oublié
    this.swallowCard = false;
    const c = (e.target as Element).closest<HTMLElement>(".sys-card");
    if (!c || !this.open || this.mode !== "nav" || e.button > 0) return;
    this.cd = {
      c,
      i: this.cards().indexOf(c),
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      ax: "",
      dy: 0,
      vel: velocityTracker(),
      hook: tickOnce(),
    };
  };

  private onRailPointerMove = (e: PointerEvent) => {
    const cd = this.cd;
    if (!cd || e.pointerId !== cd.id) return;
    const dx = e.clientX - cd.x;
    const dy = e.clientY - cd.y;
    if (!cd.ax) {
      if (Math.hypot(dx, dy) < 10) return;
      cd.ax = Math.abs(dy) > Math.abs(dx) ? "y" : "x";
      if (cd.ax === "x") {
        this.cd = null;
        return;
      }
      try {
        cd.c.setPointerCapture(e.pointerId);
      } catch {
        /* capture refusée : on suit quand même */
      }
      if (!this.cardGrabStart(cd.i, cd.c)) {
        this.cd = null;
        return;
      }
    }
    cd.vel.push(dy);
    cd.dy = dy;
    cd.hook(dy > CARD_DOWN_PX);
    this.cardFollow(dy);
  };

  /** pointerup, ou geste interrompu (pointercancel, capture perdue). */
  private onRailPointerEnd = (e: PointerEvent) => {
    const cd = this.cd;
    if (!cd || e.pointerId !== cd.id) return;
    this.cd = null;
    if (cd.ax !== "y") return;
    // Le clic qui suit ce relâchement (souris) ne doit pas ouvrir la carte
    this.swallowCard = true;
    if (e.type === "pointerup") {
      this.cardRelease(cd.c, cd.i, cd.dy, cd.vel.v);
    } else {
      this.cardRelease(cd.c, cd.i, 0, 0);
    }
  };

  /** Deux doigts vers le bas sur une carte : elle s'ouvre, comme au doigt. */
  private bindCardWheel(c: HTMLElement, i: number) {
    let hook = tickOnce();
    let lastDy = 0;
    return bindWheelGesture(c, {
      enabled: () => this.open && this.mode === "nav" && !this.cd && !this.g,
      accept: (axis, _dx, dy) => {
        if (axis !== "y" || dy <= 0) return false;
        hook = tickOnce();
        lastDy = 0;
        return this.cardGrabStart(i, c);
      },
      move: (_dx, dy) => {
        lastDy = dy;
        this.cardFollow(dy);
        return hook(dy > CARD_DOWN_PX);
      },
      end: (_dx, dy, v) => {
        this.cardRelease(c, i, Math.max(dy, lastDy), v.y);
      },
    });
  }

  private onSwitcherClick = (e: MouseEvent) => {
    if (this.mode !== "nav") return;
    const c = (e.target as Element).closest<HTMLElement>(".sys-card");
    if (c) {
      // Entrée au clavier (detail 0) : jamais avalée
      if (this.swallowCard && e.detail !== 0) {
        this.swallowCard = false;
        return;
      }
      this.pick(this.cards().indexOf(c));
      return;
    }
    this.back();
  };

  private onRailScroll = () => {
    // Multitâche refermé : la file revient à 0 quand on vide les cartes, ce
    // défilement-là ne doit pas déplacer le focus (ni la teinte du navigateur).
    if (!this.open || this.rail.classList.contains("fit")) return;
    const mid = this.rail.scrollLeft + this.rail.clientWidth / 2;
    let best = 0;
    let d = Infinity;
    this.cards().forEach((c, j) => {
      const x = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
      if (x < d) {
        d = x;
        best = j;
      }
    });
    if (best !== this.focus) this.setFocus(best);
  };

  // ------------------------------------- gestes : pilule et côté

  private stageFollowUp(up: number) {
    const stage = stageEl();
    if (!stage) return;
    const W = this.W;
    const H = this.H;
    const p = Math.min(1, up / (H * 0.45));
    const s = 1 - p * 0.42;
    stage.style.transition = "none";
    stage.style.zIndex = "310";
    stage.style.transformOrigin = "0 0";
    stage.style.borderRadius = `${26 * p}px`;
    stage.style.transform = `translate(${(W * (1 - s)) / 2}px,${H * (1 - s) * 0.32}px) scale(${s})`;
  }

  /**
   * La page remonte à pleine taille. Les gestes attendent la fin de
   * l'animation : sinon le dégel tomberait au milieu du geste suivant.
   */
  private stageSnapBack() {
    const stage = stageEl();
    if (!stage) return;
    this.mode = "busy";
    stage.style.transition = this.anim(BACK_MS);
    stage.style.transform = "translate(0px,0px) scale(1)";
    stage.style.borderRadius = "0px";
    this.settle(() => {
      unfreeze();
      this.mode = "nav";
      this.syncScroll();
    }, this.ms(BACK_MS + 20));
  }

  private sideStart(): boolean {
    if (this.open || this.sd || this.mode !== "nav") return false;
    const a = this.liveAnchor();
    this.anchor = a;
    const stage = freeze();
    if (!stage) return false;
    stage.style.zIndex = "310";
    stage.style.transformOrigin = "50% 50%";
    stage.style.boxShadow = SHADOW;
    const nb: SideDrag["nb"] = {};
    for (const d of [-1, 1] as const) {
      const j = this.era + d;
      if (j < 0 || j >= skinMeta.length) continue;
      const name = skinMeta[j].name;
      const ready = loadPreview(this.deps.locale, name);
      const el = document.createElement("div");
      el.style.background = tintOf(name);
      el.className = "sys-flyer";
      el.style.width = `${this.W}px`;
      el.style.height = `${this.H}px`;
      el.style.transformOrigin = "50% 50%";
      document.body.append(el);
      // L'aperçu est en général déjà en cache (préchargé au repos)
      void ready.then((t) => {
        if (!t || !el.isConnected) return;
        const view = previewView(t, name, this.W, this.H);
        view.frame.style.transform = "none";
        el.append(view.frame);
        view.place(a, 1);
      });
      nb[d] = el;
    }
    this.sd = { a, nb, dx: 0, vel: velocityTracker(), hook: tickOnce() };
    this.sidePos(0);
    return true;
  }

  private sideSet(el: HTMLElement, x: number, s: number, anim = false) {
    el.style.transition = anim ? this.anim(SIDE_MS) : "none";
    el.style.transform = `translateX(${x}px) scale(${s})`;
    el.style.borderRadius = `${((1 - s) / 0.08) * (22 / s)}px`;
  }

  private sidePos(dx: number) {
    const sd = this.sd;
    const stage = stageEl();
    if (!sd || !stage) return;
    const W = this.W;
    const s = 1 - 0.08 * Math.min(1, Math.abs(dx) / (W * 0.25));
    this.sideSet(stage, dx, s);
    for (const d of [-1, 1] as const) {
      const n = sd.nb[d];
      if (n) this.sideSet(n, dx + d * (W * s + GAP), s);
    }
  }

  /** Suivi du doigt sur le côté (dx brut), élastique aux extrémités. */
  private sideMove(dx: number) {
    const sd = this.sd;
    if (!sd) return false;
    sd.vel.push(dx);
    const ok = !!sd.nb[dx < 0 ? 1 : -1];
    sd.dx = ok ? dx : dx * 0.25;
    const over = ok && Math.abs(dx) > this.W * SIDE_RATIO;
    sd.hook(over);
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
    const go =
      !cancel &&
      !!n &&
      (Math.abs(S.dx) > W * SIDE_RATIO ||
        (Math.abs(S.dx) > 30 &&
          Math.abs(v) > 0.45 &&
          Math.sign(v) === Math.sign(S.dx)));
    void stage.offsetWidth;
    this.mode = "busy";
    if (go && n) {
      this.sideSet(stage, -d * (W + GAP), 1, true);
      this.sideSet(n, 0, 1, true);
      const other = S.nb[-d as -1 | 1];
      if (other) this.sideSet(other, -d * 2 * (W + GAP), 1, true);
      const target = this.era + d;
      this.setTheme(target);
      this.settle(() => {
        other?.remove();
        n.style.transition = "none";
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
      }, this.ms(SIDE_MS + 10));
    } else {
      this.sideSet(stage, 0, 1, true);
      for (const k of [-1, 1] as const) {
        const el = S.nb[k];
        if (el) this.sideSet(el, k * (W + GAP), 1, true);
      }
      this.settle(() => {
        Object.values(S.nb).forEach((x) => x?.remove());
        unfreeze();
        this.mode = "nav";
        this.syncScroll();
      }, this.ms(SIDE_MS + 10));
    }
  }

  private onBarPointerDown = (e: PointerEvent) => {
    this.barSkip = false;
    this.prefetchAll();
    if (this.open || this.sd || this.mode !== "nav" || e.button > 0) return;
    this.d0 = {
      x: e.clientX,
      y: e.clientY,
      ax: "",
      up: 0,
      hook: tickOnce(),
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
    if (!d0.ax) {
      if (Math.hypot(dx, up) < 8) return;
      d0.ax = Math.abs(dx) > Math.abs(up) ? "x" : up > 0 ? "y" : "n";
      if (d0.ax === "y") this.freezeHere();
      if (d0.ax === "x" && !this.sideStart()) d0.ax = "n";
    }
    if (d0.ax === "y") {
      d0.up = Math.max(0, up);
      d0.hook(d0.up > PILL_UP_PX);
      this.stageFollowUp(d0.up);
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
    this.d0 = null;
    this.bar.classList.remove("drag");
    const cancel = e.type !== "pointerup";
    this.barSkip = !cancel;
    if (d0.ax === "x") {
      if (this.sd) this.sideEnd(cancel);
    } else if (d0.ax === "y") {
      if (!cancel && d0.up > PILL_UP_PX) this.openSwitcher();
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
    let hook = tickOnce();
    return bindWheelGesture(this.bar, {
      enabled: () => !this.open && !this.sd && this.mode === "nav",
      accept: (axis, _dx, dy) => {
        hook = tickOnce();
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
        return hook(up > PILL_UP_PX);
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

  // --------------------------------------------------- onboarding

  /**
   * Première visite : on arrive dans le multitâche, les cartes défilent
   * d'un trait jusqu'à la dernière, reviennent, puis un « doigt » touche le
   * skin en cours, qui s'ouvre. Aucune interaction possible pendant ce
   * temps (bloqueur plein écran, clavier avalé). Un minuteur de secours
   * rend la main si la chorégraphie n'aboutit pas.
   */
  async onboard() {
    const html = document.documentElement;
    const blockKeys = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    let watchdog = 0;
    this.endIntro = () => {
      this.endIntro = null;
      window.clearTimeout(watchdog);
      window.removeEventListener("keydown", blockKeys, true);
      // Rien à mémoriser : l'onboarding revient tant que le visiteur n'a
      // jamais choisi un autre skin (pas de cookie « skin »).
      delete html.dataset.intro;
    };
    window.addEventListener("keydown", blockKeys, true);
    html.dataset.intro = "";
    delete html.dataset.onboarding;
    window.scrollTo({ top: 0, behavior: "instant" });
    // Les cartes montent tout de suite, en squelettes aux couleurs de leur
    // skin ; les aperçus s'y posent en fondu dès qu'ils arrivent. « enter »
    // AVANT de les construire : sinon elles naissent visibles (le focus
    // calcule leur style) et on voit un clignement.
    this.sw.classList.add("enter");
    this.openSwitcher(true, "intro");
    this.later(() => this.sw.classList.remove("enter"), 800);

    const others = skinMeta
      .map(({ name }) => name)
      .filter((_, j) => j !== this.era);
    // La chorégraphie attend que les cartes aient fini de monter et que les
    // aperçus soient là (1,5 s au plus : au-delà, on joue avec les squelettes).
    await Promise.all([
      Promise.race([
        Promise.all(others.map((n) => loadPreview(this.deps.locale, n))),
        new Promise((r) => setTimeout(r, 1500)),
      ]),
      new Promise((r) => setTimeout(r, 650)),
    ]);
    // Laisse les aperçus se monter dans leurs cartes
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    if (this.destroyed || !this.endIntro) return;

    // Secours : si la chorégraphie n'aboutit pas, le multitâche reste
    // ouvert mais utilisable. Onglet masqué : on patiente encore.
    const rescue = () => {
      if (document.hidden) {
        watchdog = window.setTimeout(rescue, INTRO_WATCHDOG_MS);
        return;
      }
      if (this.mode === "intro") this.mode = "nav";
      this.endIntro?.();
    };
    watchdog = window.setTimeout(rescue, INTRO_WATCHDOG_MS);

    const DEF = this.era;
    const T = 450;
    const tapCard = (ripple = true) => {
      const c = this.card(DEF);
      const shot = this.shotOf(DEF);
      if (c && shot) {
        if (ripple) {
          const t = document.createElement("span");
          t.className = "sys-touch";
          shot.append(t);
        }
        c.classList.add("tap");
      }
      this.later(() => {
        c?.classList.remove("tap");
        this.mode = "nav";
        this.pick(DEF, () => this.finishIntro());
      }, 260);
    };

    if (!this.rail.classList.contains("fit")) {
      // Mobile : on part du skin en cours (sa page est déjà là), on glisse
      // vers le futur jusqu'à la dernière carte, puis on revient et on tape.
      this.later(() => this.glide(skinMeta.length - 1, 1200), T);
      this.later(() => {
        this.glide(DEF, 800);
        this.setFocus(DEF);
      }, T + 1400);
      this.later(tapCard, T + 2350);
    } else {
      // Ordinateur : la grille montre déjà les 4 cartes. Une flèche de souris
      // se pose sur une carte au hasard, en survole une autre (vrai survol :
      // teinte du fond, anneau, carte soulevée), finit sur le skin en cours
      // et clique.
      this.cursor = new IntroCursor({
        rectOf: (i) => this.shotOf(i)?.getBoundingClientRect() ?? null,
        hover: (i) => {
          this.cards().forEach((c, j) => c.classList.toggle("hov", j === i));
          if (i !== null) this.setFocus(i);
        },
        wait: (ms) => this.wait(ms),
      });
      void this.cursor.play(DEF, skinMeta.length, () => tapCard(false));
    }
  }

  /**
   * La carte s'est refermée sur la page : la pilule rebondit deux fois
   * (l'anneau blanc s'étend et s'efface) pendant que le concierge explique,
   * pour relier ce qu'on vient de voir au bouton qui le refait. Rien de tout
   * ça si l'onboarding a été coupé (secours, démontage).
   */
  private finishIntro() {
    if (this.destroyed || !this.endIntro) return;
    this.endIntro();
    if (!this.reduce) {
      this.bar.classList.add("pulse");
      this.settle(() => this.bar.classList.remove("pulse"), PULSE_MS + 50);
    }
    this.deps.onIntroDone();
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
    this.on(this.bar, "pointerenter", () => {
      this.prefetchAll();
      document.documentElement.dataset.pillHover = "";
    });
    this.on(this.bar, "pointerleave", () => {
      delete document.documentElement.dataset.pillHover;
    });
    this.on(this.bar, "focus", () => this.prefetchAll());
    this.on(this.rail, "pointerdown", this.onRailPointerDown);
    this.on(this.rail, "pointermove", this.onRailPointerMove);
    this.on(this.rail, "pointerup", this.onRailPointerEnd);
    this.on(this.rail, "pointercancel", this.onRailPointerEnd);
    this.on(this.rail, "lostpointercapture", this.onRailPointerEnd);
    this.on(this.rail, "scroll", this.onRailScroll, { passive: true });
    this.on(this.sw, "click", this.onSwitcherClick);
    this.on(document, "keydown", this.onDocKeyDown);
    this.on(window, "resize", () => {
      if (this.open && !this.g && this.mode === "nav") {
        this.build();
        this.center(this.focus, false);
      }
    });
    this.cleanups.push(this.bindBarWheel());
  }

  destroy() {
    this.destroyed = true;
    this.stop();
    this.settles.forEach(clearTimeout);
    this.settles = [];
    window.clearTimeout(this.dropT);
    this.cursor?.destroy();
    this.cursor = null;
    this.endIntro?.();
    this.cleanups.forEach((fn) => fn());
    this.cleanups = [];
    this.clearCards();
  }
}
