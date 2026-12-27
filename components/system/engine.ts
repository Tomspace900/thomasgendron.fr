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
 * Seuils (validés sur la maquette) :
 * - pilule vers le haut : la page suit, accroche à 60 px ;
 * - pilule sur le côté : accroche et validation à 22 % de la largeur ou
 *   selon la vitesse (0,45 px/ms), échelle jusqu'à 0,92, écart 16 px ;
 * - carte vers le bas : accroche à 80 px, ou 30 px et 0,5 px/ms ;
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

const EASE = "cubic-bezier(.3,.7,.2,1)";
const FLY_MS = 400;
const SIDE_MS = 340;
const BACK_MS = 300;
const GAP = 16;
const SHADOW = "0 14px 32px rgba(0,0,0,.42)";

const PILL_UP_PX = 60;
const CARD_DOWN_PX = 80;
const SIDE_RATIO = 0.22;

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
};

/** Pilule tenue : « n » = vers le bas, geste ignoré. */
type PillDrag = {
  x: number;
  y: number;
  ax: "" | "x" | "y" | "n";
  up: number;
};

/** Glissement latéral vers l'époque voisine. */
type SideDrag = {
  a: Anchor;
  nb: Partial<Record<-1 | 1, HTMLElement>>;
  dx: number;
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

  /** Minuteurs de chorégraphie, annulés dès qu'une autre commence */
  private timers: number[] = [];
  /** Fins d'animation qui doivent aboutir (seul `destroy` les annule) */
  private settles: number[] = [];
  private dropT = 0;
  private dropFinish: (() => void) | null = null;
  private mountActiveFn: (() => void) | null = null;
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
    return this.reduce ? "none" : `transform ${ms}ms ${EASE}`;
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
    if (this.themeMeta) this.themeMeta.content = tintOf(skinMeta[i].name);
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

  private stop() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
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

  private clearCards() {
    this.flushDrop();
    this.mountActiveFn = null;
    this.cardCleanups.forEach((fn) => fn());
    this.cardCleanups = [];
    this.rail.replaceChildren();
    this.views = [];
  }

  /** Termine immédiatement un `dropBack` en cours pour ne jamais laisser de `.sys-flyer` orphelin. */
  private flushDrop() {
    window.clearTimeout(this.dropT);
    this.dropT = 0;
    const fn = this.dropFinish;
    this.dropFinish = null;
    fn?.();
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
    const rows = fit ? 2 : 1;
    const shotH =
      (this.rail.clientHeight - 24 - (rows - 1) * 22) / rows - 30;
    let cw = fit ? Math.min((W - 76) / 2, 640) : Math.min(W * 0.76, 340);
    cw = Math.min(cw, (Math.max(90, shotH) * W) / H);
    const k = cw / W;
    this.rail.style.paddingInline = fit ? "24px" : `${(W - cw) / 2}px`;

    const shots: HTMLElement[] = [];

    skinMeta.forEach(({ name }, i) => {
      const { c, shot } = this.makeCard(name, i, cw, H * k);
      shots[i] = shot;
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
        if (shot.classList.contains("ske")) {
          shot.classList.add("fresh");
        }
        shot.classList.remove("ske");
        view.resetFrame(k);
        shot.append(view.frame);
        view.place(this.anchor, k);
      };
      if (i === this.era) {
        this.views[i] = null;
        if (!deferActive) mount(liveView(name, W, H));
      } else {
        this.views[i] = null;
        void loadPreview(this.deps.locale, name).then((t) => {
          // Toujours la même construction ? (le multitâche a pu se refermer)
          if (!t || !shot.isConnected) return;
          mount(previewView(t, this.deps.locale, name, W, H));
        });
      }
    });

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

  openSwitcher() {
    if (this.open || this.mode === "busy" || this.sd) return;
    this.bar.classList.remove("riffle");
    haptic("open");
    this.markDiscovered();
    this.prefetchAll();
    this.stop();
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
    this.flyStageTo(shot, () => {
      if (this.g && this.g.shot === shot) return;
      mountActive();
      shot.style.visibility = "";
      stage.style.visibility = "hidden";
      stage.style.zIndex = "";
      stage.style.boxShadow = "";
    });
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
    // Rayon figé pendant le vol : seul `transform` s'anime sur le compositeur GPU.
    stage.style.borderRadius = `${14 / s}px`;
    stage.style.transition = this.anim(FLY_MS);
    stage.style.transform = `translate3d(${r.left}px,${r.top}px,0) scale(${s})`;
    this.later(done, this.ms(FLY_MS + 10));
  }

  /** La carte i, tenue en main : la vraie page ou l'aperçu, posé sur elle. */
  private grab(i: number): Flight | null {
    this.flushDrop();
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
    el.style.transform = `translate3d(${r.left}px,${r.top}px,0) scale(${s})`;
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
    if (hadFocus) {
      this.bar.focus({ preventScroll: true });
    }
  }

  /** La carte tenue s'agrandit en plein écran ; le vrai skin suit derrière. */
  private zoomIn(i: number) {
    const G = this.g;
    this.g = null;
    if (!G) return;
    this.mode = "busy";
    if (!G.isStage) haptic("confirm");
    const el = G.el;
    // Fixe l'état de départ de `el` avant de salir `.sys-switcher` et React
    void el.offsetWidth;
    this.sw.classList.remove("on", "dragging");
    this.setOpen(false);
    this.setTheme(i);
    el.style.transition = this.anim(FLY_MS);
    el.style.transform = "translate3d(0,0,0) scale(1)";

    this.settle(() => {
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
    G.el.style.transform = `translate3d(${G.x}px,${G.y}px,0) scale(${G.s})`;
    const finish = () => {
      this.dropFinish = null;
      this.dropT = 0;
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
    this.dropFinish = finish;
    this.dropT = window.setTimeout(finish, this.ms(BACK_MS));
  }

  private pick(i: number) {
    if (!this.open) return;
    this.stop();
    if (this.grab(i)) this.zoomIn(i);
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
    G.el.style.transform = `translate3d(${G.x + (this.W * (G.s - s)) / 2}px,${G.y + d}px,0) scale(${s})`;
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
    let latch = onceLatch();
    let lastDy = 0;
    return bindWheelGesture(c, {
      enabled: () => this.open && this.mode === "nav" && !this.cd && !this.g,
      accept: (axis, _dx, dy) => {
        if (axis !== "y" || dy <= 0) return false;
        latch = onceLatch();
        lastDy = 0;
        return this.cardGrabStart(i, c);
      },
      move: (_dx, dy) => {
        lastDy = dy;
        this.cardFollow(dy);
        return latch(dy > CARD_DOWN_PX);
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
    if (!this.open || this.rail.classList.contains("fit") || this.railScrollRaf)
      return;
    this.railScrollRaf = window.requestAnimationFrame(() => {
      this.railScrollRaf = 0;
      if (!this.open || this.rail.classList.contains("fit")) return;
      const mid = this.rail.scrollLeft + this.rail.clientWidth / 2;
      let best = 0;
      let d = Infinity;
      const len = this.rail.children.length;
      for (let j = 0; j < len; j++) {
        const c = this.rail.children[j] as HTMLElement;
        const x = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
        if (x < d) {
          d = x;
          best = j;
        }
      }
      if (best !== this.focus) {
        this.setFocus(best);
      }
    });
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
    stage.style.borderRadius = p > 0.02 ? "20px" : "0px";
    stage.style.transform = `translate3d(${(W * (1 - s)) / 2}px,${H * (1 - s) * 0.32}px,0) scale(${s})`;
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
    stage.style.transform = "translate3d(0,0,0) scale(1)";
    this.settle(() => {
      unfreeze();
      this.mode = "nav";
      this.syncScroll();
    }, this.ms(BACK_MS + 20));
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
    this.sd = { a, nb: {}, dx: 0, vel: velocityTracker() };
    this.sidePos(0);
    return true;
  }

  private sideSet(el: HTMLElement, x: number, s: number, anim = false) {
    el.style.transition = anim ? this.anim(SIDE_MS) : "none";
    el.style.transform = `translate3d(${x}px,0,0) scale(${s})`;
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
    const dir = (dx < 0 ? 1 : -1) as -1 | 1;
    const ok = dx !== 0 && !!this.ensureSideNeighbor(dir);
    sd.dx = ok ? dx : dx * 0.25;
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
      haptic("confirm");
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
    if (this.open || this.sd || this.mode !== "nav" || e.button > 0) return;
    this.riffleCards();
    this.d0 = {
      x: e.clientX,
      y: e.clientY,
      ax: "",
      up: 0,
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
    this.on(this.rail, "pointerdown", this.onRailPointerDown);
    this.on(this.rail, "pointermove", this.onRailPointerMove);
    this.on(this.rail, "pointerup", this.onRailPointerEnd);
    this.on(this.rail, "pointercancel", this.onRailPointerEnd);
    this.on(this.rail, "lostpointercapture", this.onRailPointerEnd);
    this.on(this.rail, "scroll", this.onRailScroll, { passive: true });
    this.on(this.sw, "click", this.onSwitcherClick);
    this.on(document, "keydown", this.onDocKeyDown);
    this.on(window, "resize", () => {
      if (!this.open || this.g || this.mode !== "nav") return;
      window.clearTimeout(this.resizeT);
      this.resizeT = window.setTimeout(() => {
        if (this.open && !this.g && this.mode === "nav") {
          this.build();
          this.center(this.focus, false);
        }
      }, 150);
    });
    this.cleanups.push(this.bindBarWheel());
  }

  destroy() {
    this.stop();
    this.flushDrop();
    this.settles.forEach(clearTimeout);
    this.settles = [];
    window.clearTimeout(this.resizeT);
    window.clearTimeout(this.riffleT);
    window.clearTimeout(this.riffleDelayT);
    cancelAnimationFrame(this.riffleRaf);
    cancelAnimationFrame(this.scrollRaf);
    cancelAnimationFrame(this.railScrollRaf);
    delete document.documentElement.dataset.pillHover;
    this.cleanups.forEach((fn) => fn());
    this.cleanups = [];
    this.clearCards();
  }
}
