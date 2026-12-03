"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import type { Dictionary, Locale } from "@/content/i18n";
import { cn } from "@/lib/cn";
import { labCopy } from "../copy";
import { EraHero } from "../EraHero";
import { EraSections } from "../EraSections";
import { ERA_PALETTE, type Era } from "../eras";
import { buzz, playClick, playScratch } from "../sfx";

/** Du présent (en surface) vers 1997 (au fond). */
const STRATA: Era[] = ["markdown", "clean", "riso", "word"];
/** Part de l'écran à gratter pour que la strate cède d'elle-même. */
const THRESHOLD = 0.36;
const CELL = 16;
const EMPTY_CLIP = "polygon(0 0, 0 0, 0 0)";

type Dust = {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  rot: number;
  size: number;
  color: string;
  life: number;
};

let dustId = 0;

/**
 * Prototype C - La Fouille.
 *
 * Le site est un sol stratifié : 2026 en surface, 1997 au fond. On attrape la
 * pièce (millésimée à l'année de la couche suivante) et on gratte : le
 * présent s'effrite et laisse voir la même page, une époque plus tôt. Passé
 * un tiers gratté, la strate cède d'un coup. Sous 1997, on retombe en 2026.
 */
export function FouillePrototype({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const copy = labCopy[locale].fouille;
  const reduceMotion = useReducedMotion();

  const [depth, setDepth] = useState(0);
  const [jumpTo, setJumpTo] = useState<number | null>(null);
  const [dust, setDust] = useState<Dust[]>([]);
  const [scratched, setScratched] = useState(false);
  const [holding, setHolding] = useState(false);

  const top = STRATA[depth];
  const underIdx = jumpTo ?? (depth + 1) % STRATA.length;
  const under = STRATA[underIdx];
  const underYear = dict.skinEras[under].year;

  const heroRef = useRef<HTMLElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const coinRef = useRef<HTMLButtonElement>(null);
  const coinX = useMotionValue(0);
  const coinY = useMotionValue(0);

  // État du grattage, hors React (mis à jour à chaque mouvement)
  const scratch = useRef({
    path: "",
    grid: new Uint8Array(0),
    cols: 0,
    rows: 0,
    covered: 0,
    last: null as { x: number; y: number } | null,
    travel: 0,
    lastSound: 0,
    finishing: false,
    raf: 0,
  });
  const ghost = useRef(false);
  const pendingJump = useRef(false);

  const radius = () => {
    const w = heroRef.current?.clientWidth ?? 390;
    return Math.max(26, Math.min(44, w * 0.085));
  };

  const resetScratch = useCallback(() => {
    const s = scratch.current;
    const el = heroRef.current;
    const w = el?.clientWidth ?? 390;
    const h = el?.clientHeight ?? 800;
    s.cols = Math.ceil(w / CELL);
    s.rows = Math.ceil(h / CELL);
    s.grid = new Uint8Array(s.cols * s.rows);
    s.covered = 0;
    s.path = "";
    s.last = null;
    s.finishing = false;
    // Une image en attente redessinerait l'ancien trou par-dessus la couche neuve
    cancelAnimationFrame(s.raf);
    if (revealRef.current) revealRef.current.style.clipPath = EMPTY_CLIP;
  }, []);

  function flushClip(extra = "") {
    const s = scratch.current;
    cancelAnimationFrame(s.raf);
    s.raf = requestAnimationFrame(() => {
      const d = s.path + extra;
      if (revealRef.current) {
        revealRef.current.style.clipPath = d ? `path('${d}')` : EMPTY_CLIP;
      }
    });
  }

  const circle = (x: number, y: number, r: number) =>
    `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0Z`;

  function stamp(x: number, y: number, r: number) {
    const s = scratch.current;
    let fresh = 0;
    const c0 = Math.max(0, Math.floor((x - r) / CELL));
    const c1 = Math.min(s.cols - 1, Math.floor((x + r) / CELL));
    const r0 = Math.max(0, Math.floor((y - r) / CELL));
    const r1 = Math.min(s.rows - 1, Math.floor((y + r) / CELL));
    for (let row = r0; row <= r1; row++) {
      for (let col = c0; col <= c1; col++) {
        const cx = col * CELL + CELL / 2;
        const cy = row * CELL + CELL / 2;
        if ((cx - x) ** 2 + (cy - y) ** 2 > r * r) continue;
        const i = row * s.cols + col;
        if (!s.grid[i]) {
          s.grid[i] = 1;
          s.covered++;
          fresh++;
        }
      }
    }
    // Rien de neuf sous la pièce : inutile d'alourdir le tracé
    if (fresh > 0) s.path += circle(x, y, r * (0.9 + Math.random() * 0.2));
  }

  /** Un point du geste, en coordonnées de l'écran d'accueil. */
  function scratchTo(x: number, y: number) {
    const s = scratch.current;
    if (s.finishing) return;
    const r = radius();
    if (s.last) {
      const dist = Math.hypot(x - s.last.x, y - s.last.y);
      const steps = Math.max(1, Math.ceil(dist / (r * 0.4)));
      for (let i = 1; i <= steps; i++) {
        stamp(
          s.last.x + ((x - s.last.x) * i) / steps,
          s.last.y + ((y - s.last.y) * i) / steps,
          r,
        );
      }
      s.travel += dist;
    } else {
      stamp(x, y, r);
    }
    s.last = { x, y };
    flushClip();

    if (!ghost.current) {
      const now = performance.now();
      if (now - s.lastSound > 90 && s.travel > 6) {
        s.lastSound = now;
        playScratch();
      }
    }
    if (s.travel > 26) {
      s.travel = 0;
      spawnDust(x, y, 2, false);
    }

    const total = s.cols * s.rows;
    if (!ghost.current && total > 0 && s.covered / total >= THRESHOLD) {
      void finish(x, y);
    }
  }

  function spawnDust(x: number, y: number, count: number, big: boolean) {
    if (reduceMotion) return;
    const colors = ERA_PALETTE[top].dust;
    const fresh: Dust[] = Array.from({ length: count }, () => ({
      id: ++dustId,
      x: big ? Math.random() * (heroRef.current?.clientWidth ?? 390) : x,
      y: big ? Math.random() * (heroRef.current?.clientHeight ?? 800) * 0.8 : y,
      dx: (Math.random() - 0.5) * (big ? 160 : 70),
      dy: (big ? 220 : 60) + Math.random() * (big ? 260 : 60),
      rot: (Math.random() - 0.5) * 540,
      size: big ? 8 + Math.random() * 14 : 3 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: big ? 0.9 + Math.random() * 0.5 : 0.5 + Math.random() * 0.3,
    }));
    setDust((d) => [...d.slice(-60), ...fresh]);
  }

  /** La strate cède : un trou qui s'élargit depuis le dernier point. */
  async function finish(x: number, y: number) {
    const s = scratch.current;
    if (s.finishing) return;
    s.finishing = true;
    const el = heroRef.current;
    const w = el?.clientWidth ?? 390;
    const h = el?.clientHeight ?? 800;
    const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 4;
    spawnDust(0, 0, 26, true);
    playClick();
    buzz(20);
    await animate(radius(), far, {
      duration: reduceMotion ? 0 : 0.55,
      ease: [0.6, 0, 0.9, 0.4],
      onUpdate: (r) => flushClip(circle(x, y, r)),
    });
    setDepth(underIdx);
    setJumpTo(null);
  }

  // Nouvelle strate en surface : la couche du dessous repart intacte.
  // (Layout effect : remis à zéro avant que le navigateur ne peigne.)
  useLayoutEffect(() => {
    resetScratch();
  }, [depth, resetScratch]);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      // Une rotation ou une barre d'URL qui bouge : on repart d'une couche propre
      if (!scratch.current.finishing) resetScratch();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [resetScratch]);

  // Saut direct via la colonne stratigraphique
  useEffect(() => {
    if (!pendingJump.current) return;
    pendingJump.current = false;
    const el = heroRef.current;
    resetScratch();
    void finish((el?.clientWidth ?? 390) / 2, (el?.clientHeight ?? 800) * 0.4);
  }, [underIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  function digTo(i: number) {
    if (i === depth || scratch.current.finishing) return;
    setScratched(true);
    pendingJump.current = true;
    if (i === underIdx) {
      pendingJump.current = false;
      const el = heroRef.current;
      void finish((el?.clientWidth ?? 390) / 2, (el?.clientHeight ?? 800) * 0.4);
      return;
    }
    setJumpTo(i);
  }

  // --- La pièce ---
  const grip = useRef<{ ox: number; oy: number } | null>(null);
  /** Doigt posé sur le hero : on attend de savoir s'il gratte ou s'il défile. */
  const pending = useRef<{ id: number; x: number; y: number } | null>(null);

  function heroPoint(clientX: number, clientY: number) {
    const rect = heroRef.current!.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function dockCenter() {
    const hero = heroRef.current!.getBoundingClientRect();
    const coin = coinRef.current!.getBoundingClientRect();
    // Centre de la pièce au repos (sans la translation en cours)
    return {
      x: coin.left + coin.width / 2 - coinX.get() - hero.left,
      y: coin.top + coin.height / 2 - coinY.get() - hero.top,
    };
  }

  function moveCoinTo(x: number, y: number) {
    const dock = dockCenter();
    coinX.set(x - dock.x);
    coinY.set(y - dock.y);
  }

  function startGrip(e: React.PointerEvent, offsetY: number) {
    if (scratch.current.finishing) return;
    ghost.current = false;
    coinX.stop();
    coinY.stop();
    setScratched(true);
    setHolding(true);
    scratch.current.last = null;
    grip.current = { ox: 0, oy: offsetY };
    const p = heroPoint(e.clientX, e.clientY);
    moveCoinTo(p.x, p.y + offsetY);
    scratchTo(p.x, p.y + offsetY);
  }

  function onCoinDown(e: React.PointerEvent<HTMLButtonElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    // Au doigt, la pièce flotte au-dessus du pouce pour rester visible
    startGrip(e, e.pointerType === "mouse" ? 0 : -54);
  }

  function onHeroDown(e: React.PointerEvent<HTMLElement>) {
    if ((e.target as Element).closest("a, button")) return;
    if (e.pointerType === "mouse") {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      startGrip(e, 0);
      return;
    }
    // Au doigt : le hero est en pan-y, un geste vertical reste un défilement
    // natif (le navigateur envoie pointercancel), un geste horizontal gratte.
    pending.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }

  function onMove(e: React.PointerEvent) {
    const p0 = pending.current;
    if (p0 && p0.id === e.pointerId && !grip.current) {
      const dx = e.clientX - p0.x;
      const dy = e.clientY - p0.y;
      if (Math.hypot(dx, dy) < 8) return;
      pending.current = null;
      if (Math.abs(dx) < Math.abs(dy)) return;
      startGrip(e, -54);
      return;
    }
    const g = grip.current;
    if (!g) return;
    const p = heroPoint(e.clientX, e.clientY);
    moveCoinTo(p.x, p.y + g.oy);
    scratchTo(p.x, p.y + g.oy);
  }

  function release() {
    pending.current = null;
    if (!grip.current) return;
    grip.current = null;
    setHolding(false);
    scratch.current.last = null;
    void animate(coinX, 0, { type: "spring", stiffness: 260, damping: 20 });
    void animate(coinY, 0, { type: "spring", stiffness: 260, damping: 20 });
  }

  // --- Onboarding : une main fantôme gratte trois traits sur le nom ---
  useEffect(() => {
    if (reduceMotion) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      const el = heroRef.current;
      if (cancelled || !el || grip.current) return;
      ghost.current = true;
      const w = el.clientWidth;
      const h = el.clientHeight;
      const dock = dockCenter();
      const pts = [
        [dock.x, dock.y],
        [w * 0.22, h * 0.33],
        [w * 0.78, h * 0.31],
        [w * 0.24, h * 0.4],
        [w * 0.76, h * 0.38],
        [w * 0.3, h * 0.46],
        [dock.x, dock.y],
      ];
      const seg = pts.length - 1;
      scratch.current.last = null;
      await animate(0, 1, {
        duration: 1.9,
        ease: "easeInOut",
        onUpdate: (p) => {
          if (cancelled || !ghost.current) return;
          const f = Math.min(seg - 1e-6, p * seg);
          const i = Math.floor(f);
          const k = f - i;
          const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k;
          const y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k;
          moveCoinTo(x, y);
          // On ne gratte qu'entre le premier et le dernier point du zigzag
          if (i >= 1 && i <= seg - 2) scratchTo(x, y);
          else scratch.current.last = null;
        },
      });
      if (!cancelled && ghost.current) {
        ghost.current = false;
        scratch.current.last = null;
        coinX.set(0);
        coinY.set(0);
      }
    }, 700);
    return () => {
      cancelled = true;
      ghost.current = false;
      clearTimeout(t);
    };
  }, [reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  const fg = ERA_PALETTE[top].fg;

  return (
    <div className="relative">
      <section
        ref={heroRef}
        onPointerDown={onHeroDown}
        onPointerMove={onMove}
        onPointerUp={release}
        onPointerCancel={release}
        className="relative h-svh min-h-[560px] touch-pan-y touch-pinch-zoom overflow-hidden select-none md:cursor-grab"
      >
        <div className="absolute inset-0">
          <EraHero era={top} dict={dict} locale={locale} />
        </div>

        {/* La strate du dessous, visible là où on a gratté */}
        <div
          ref={revealRef}
          aria-hidden
          inert
          className="pointer-events-none absolute inset-0"
          style={{ clipPath: EMPTY_CLIP }}
        >
          <EraHero era={under} dict={dict} locale={locale} />
        </div>

        {/* Poussière de grattage, aux couleurs de la couche qui part */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          <AnimatePresence>
            {dust.map((d) => (
              <motion.span
                key={d.id}
                className="absolute block"
                style={{
                  left: d.x,
                  top: d.y,
                  width: d.size,
                  height: d.size * 0.7,
                  background: d.color,
                  borderRadius: d.size > 8 ? 2 : 999,
                  boxShadow: "0 0 0 1px rgba(0,0,0,0.12)",
                }}
                initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                animate={{ x: d.dx, y: d.dy, rotate: d.rot, opacity: 0 }}
                transition={{ duration: d.life, ease: [0.2, 0.6, 0.6, 1] }}
                onAnimationComplete={() =>
                  setDust((all) => all.filter((x) => x.id !== d.id))
                }
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Colonne stratigraphique : où on en est, et accès direct */}
        <nav
          aria-label={copy.depth}
          className="absolute top-[22%] right-2 z-30 flex flex-col items-end gap-1 font-geist-m text-[10px]"
        >
          {STRATA.map((era, i) => (
            <button
              key={era}
              type="button"
              onClick={() => digTo(i)}
              aria-label={copy.digTo(dict.skinEras[era].year)}
              aria-current={i === depth ? "true" : undefined}
              className={cn(
                "flex items-center gap-1.5 rounded-full py-0.5 pr-0.5 pl-1.5 transition-opacity",
                i === depth ? "opacity-100" : "opacity-45",
              )}
              style={{ color: fg }}
            >
              {dict.skinEras[era].year}
              <span
                className={cn("block h-3.5 w-2 rounded-[2px] border", i === depth && "w-3")}
                style={{ background: ERA_PALETTE[era].bg, borderColor: fg }}
              />
            </button>
          ))}
        </nav>

        {/* La pièce, millésimée à l'année de la couche suivante */}
        <div className="absolute bottom-[86px] left-1/2 z-40 -translate-x-1/2">
          <AnimatePresence>
            {!scratched && (
              <motion.p
                aria-hidden
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: reduceMotion ? 0 : 2.8 }}
                className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 font-geist-m text-[12px] font-semibold whitespace-nowrap"
                style={{ color: fg }}
              >
                {copy.scratch} <span className="lab-nudge inline-block">↑</span>
              </motion.p>
            )}
          </AnimatePresence>
          <motion.button
            ref={coinRef}
            type="button"
            aria-label={copy.coinLabel(underYear)}
            onPointerDown={onCoinDown}
            onClick={(e) => {
              if (e.detail === 0) digTo(underIdx);
            }}
            className="block touch-none"
            style={{ x: coinX, y: coinY }}
            animate={{ scale: holding ? 1.12 : 1, rotate: holding ? -14 : 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
          >
            <Coin year={underYear} franc={under === "word"} />
          </motion.button>
        </div>
      </section>

      <EraSections era={top} dict={dict} locale={locale} />
    </div>
  );
}

function Coin({ year, franc }: { year: string; franc: boolean }) {
  return (
    <span
      className="relative grid size-16 place-items-center rounded-full shadow-[0_6px_14px_rgba(0,0,0,0.35),inset_0_-3px_0_rgba(0,0,0,0.18)]"
      style={{
        background: franc
          ? "radial-gradient(circle at 35% 30%, #f4f4f4, #b9bcc0 60%, #8a8d91)"
          : "radial-gradient(circle at 35% 30%, #fff3b0, #e1b12c 55%, #a37406)",
      }}
    >
      <span
        className="absolute inset-1.5 rounded-full border-2 border-dotted"
        style={{ borderColor: franc ? "#6e7175" : "#8a5d00" }}
      />
      <span
        className="relative flex flex-col items-center font-[Times_New_Roman,Times,serif] leading-none font-bold"
        style={{ color: franc ? "#3d3f42" : "#6b4700" }}
      >
        <span className="text-[17px]">{franc ? "1 F" : "1 €"}</span>
        <span className="mt-0.5 text-[10px] tracking-wider">{year}</span>
      </span>
    </span>
  );
}
