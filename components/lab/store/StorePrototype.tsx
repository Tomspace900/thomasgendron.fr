"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import type { Dictionary, Locale } from "@/content/i18n";
import { cn } from "@/lib/cn";
import { labCopy } from "../copy";
import { EraHero } from "../EraHero";
import { EraSections } from "../EraSections";
import { ERAS, ERA_PALETTE, eraIndex, type Era } from "../eras";
import { buzz, playClick } from "../sfx";

/** Hauteur de repos du pommeau (fraction de l'écran) : pile dans la zone du pouce. */
const REST = 0.64;
/** Course du cordon pour baisser entièrement le store (fraction de l'écran). */
const TRAVEL = 0.28;

const CORD: Record<Era, string> = {
  word: "w-px bg-black",
  riso: "w-[3px] bg-ink",
  clean: "w-px bg-white/45",
  markdown: "w-px bg-[#8a857a]",
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Prototype A - Le Store.
 *
 * Un cordon pend de l'écran avec une étiquette « 1997 ». On le tire : le
 * store de l'époque suivante descend sur le MÊME contenu, la ligne de coupe
 * traverse le nom (moitié .md, moitié WordArt). Relâché au-delà de la moitié,
 * le store se verrouille (clac) ; avant, il remonte. Un toucher simple tire
 * tout seul.
 */
export function StorePrototype({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const copy = labCopy[locale].store;
  const reduceMotion = useReducedMotion();
  const [idx, setIdx] = useState(eraIndex("markdown"));
  const [pulls, setPulls] = useState(0);
  const [dragging, setDragging] = useState(false);
  const era = ERAS[idx];
  const nextEra = ERAS[(idx + 1) % ERAS.length];
  const nextYear = dict.skinEras[nextEra].year;

  const heroRef = useRef<HTMLElement>(null);
  const heroH = useMotionValue(800);
  const knobY = useMotionValue(0);
  const knobX = useMotionValue(0);
  const progress = useMotionValue(0);
  const linked = useRef(true);
  const busy = useRef(false);
  const interacted = useRef(false);

  // Hauteur réelle de l'écran (barres d'URL mobiles comprises)
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => heroH.set(el.clientHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [heroH]);

  // Tant qu'on ne valide pas, le store suit le cordon
  useEffect(
    () =>
      knobY.on("change", (y) => {
        if (!linked.current) return;
        const travel = heroH.get() * TRAVEL;
        progress.set(Math.min(1, Math.max(0, y / travel)));
      }),
    [knobY, heroH, progress],
  );

  const clip = useTransform(progress, (p) => `inset(0 0 ${(1 - p) * 100}% 0)`);
  const edge = useTransform(progress, (p) => `${p * 100}%`);
  const railOpacity = useTransform(progress, (p) => (p > 0.004 ? 1 : 0));
  const cordHeight = useTransform(
    [knobY, heroH] as MotionValue<number>[],
    ([y, h]: number[]) => `${h * REST + y}px`,
  );
  const cordAngle = useTransform(
    [knobX, knobY, heroH] as MotionValue<number>[],
    ([x, y, h]: number[]) => (-Math.atan2(x, h * REST + y) * 180) / Math.PI,
  );

  // Nouvelle époque peinte en dessous : on remonte le store, invisible.
  // Déclaré APRÈS les useTransform : leurs abonnements sont recréés à chaque
  // rendu (effets de layout), un reset placé avant serait perdu.
  useLayoutEffect(() => {
    progress.jump(0);
  }, [idx, progress]);

  function swingBack(fromVelocity = 0) {
    void animate(knobX, 0, {
      type: "spring",
      stiffness: 120,
      damping: 4.5,
      velocity: fromVelocity,
    });
  }

  async function commit() {
    if (busy.current) return;
    busy.current = true;
    linked.current = false;
    interacted.current = true;
    // Déjà en butée (cordon sur-tiré) : pas d'animation 1 → 1, dont la
    // dernière frame tomberait après la remise à zéro.
    const drop =
      progress.get() < 0.995
        ? animate(progress, 1, {
            duration: reduceMotion ? 0 : 0.34,
            ease: [0.55, 0, 0.8, 0.2],
          })
        : Promise.resolve();
    const knob = animate(knobY, 0, {
      type: "spring",
      stiffness: 240,
      damping: 8,
    });
    swingBack(knobX.get() === 0 ? 180 : 0);
    await drop;
    progress.stop();
    playClick();
    buzz(14);
    setIdx((i) => (i + 1) % ERAS.length);
    setPulls((n) => n + 1);
    // On peut re-tirer pendant que le cordon se balance encore ; le store ne
    // re-suit le cordon qu'au prochain geste (pas de sursaut au rebond).
    busy.current = false;
    await knob;
  }

  function rollBack() {
    void animate(knobY, 0, { type: "spring", stiffness: 320, damping: 13 });
    swingBack();
  }

  /** Toucher simple (ou clavier) : le cordon se tire tout seul. */
  async function autoPull() {
    if (busy.current) return;
    interacted.current = true;
    knobY.stop();
    linked.current = true;
    await animate(knobY, heroH.get() * TRAVEL * 0.62, {
      duration: reduceMotion ? 0 : 0.28,
      ease: [0.3, 0, 0.2, 1],
    });
    void commit();
  }

  // --- Geste : glisser le pommeau ---
  const drag = useRef<{
    x: number;
    y: number;
    lastY: number;
    lastT: number;
    vy: number;
    moved: boolean;
  } | null>(null);

  function onPointerDown(e: React.PointerEvent<HTMLButtonElement>) {
    if (busy.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    interacted.current = true;
    knobY.stop();
    knobX.stop();
    linked.current = true;
    drag.current = {
      x: e.clientX - knobX.get(),
      y: e.clientY - knobY.get(),
      lastY: e.clientY,
      lastT: e.timeStamp,
      vy: 0,
      moved: false,
    };
    setDragging(true);
  }

  function onPointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d) return;
    const travel = heroH.get() * TRAVEL;
    const dy = e.clientY - d.y;
    const dx = e.clientX - d.x;
    if (Math.hypot(dx, dy) > 6) d.moved = true;
    // Élastique au-delà de la course, quasi bloqué vers le haut
    const y =
      dy < 0 ? dy * 0.15 : dy > travel ? travel + (dy - travel) * 0.22 : dy;
    knobY.set(y);
    knobX.set(Math.max(-44, Math.min(44, dx * 0.55)));
    const dt = Math.max(1, e.timeStamp - d.lastT);
    d.vy = ((e.clientY - d.lastY) / dt) * 1000;
    d.lastY = e.clientY;
    d.lastT = e.timeStamp;
  }

  function onPointerUp() {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d) return;
    if (!d.moved) {
      void autoPull();
      return;
    }
    const p = progress.get();
    if (p > 0.45 || (d.vy > 650 && p > 0.1)) void commit();
    else rollBack();
  }

  // --- Onboarding : le cordon se tire un peu tout seul, l'époque suivante
  //     apparaît sur le haut du nom, puis il remonte en se balançant. ---
  useEffect(() => {
    if (reduceMotion) return;
    let cancelled = false;
    const tease = async (delay: number) => {
      await wait(delay);
      if (cancelled || interacted.current || busy.current) return false;
      await animate(knobY, heroH.get() * TRAVEL * 0.46, {
        duration: 0.8,
        ease: [0.3, 0, 0.2, 1],
      });
      if (cancelled || interacted.current) return false;
      await wait(420);
      if (cancelled || interacted.current) return false;
      void animate(knobY, 0, { type: "spring", stiffness: 200, damping: 9 });
      swingBack(160);
      return true;
    };
    void (async () => {
      if (!(await tease(900))) return;
      if (!(await tease(6500))) return;
      await tease(9000);
    })();
    return () => {
      cancelled = true;
    };
  }, [knobY, heroH, reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  const fg = ERA_PALETTE[era].fg;

  return (
    <div className="relative">
      <section
        ref={heroRef}
        className="relative h-svh min-h-[560px] overflow-hidden select-none"
      >
        <div className="absolute inset-0">
          <EraHero era={era} dict={dict} locale={locale} />
        </div>

        {/* Le store : l'époque suivante, découpée par le haut */}
        <motion.div
          aria-hidden
          inert
          className="pointer-events-none absolute inset-0"
          style={{ clipPath: clip, WebkitClipPath: clip }}
        >
          <EraHero era={nextEra} dict={dict} locale={locale} />
          <motion.div
            className="absolute inset-x-0 h-20 -translate-y-full bg-linear-to-t from-black/25 to-transparent"
            style={{ top: edge }}
          />
        </motion.div>

        {/* Barre de lestage du store, au style de l'époque qui descend */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 z-10"
          style={{ top: edge, opacity: railOpacity }}
        >
          <BlindRail era={nextEra} />
        </motion.div>

        {/* Le cordon */}
        <motion.div
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-0 right-[34px] z-20 origin-top translate-x-1/2",
            CORD[era],
          )}
          style={{ height: cordHeight, rotate: cordAngle }}
        />

        <motion.div
          className="absolute right-[34px] z-20 translate-x-1/2"
          style={{ top: `${REST * 100}%`, x: knobX, y: knobY }}
        >
          <button
            type="button"
            aria-label={copy.pullTo(nextYear)}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onClick={(e) => {
              if (e.detail === 0) void autoPull();
            }}
            className="-mt-1 flex min-h-14 min-w-14 touch-none flex-col items-center justify-start outline-offset-4"
          >
            <span
              aria-hidden
              className="size-2 rounded-full"
              style={{ background: fg }}
            />
            <motion.span
              key={nextEra}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 18 }}
              className="mt-0.5"
            >
              <PullTag era={nextEra} year={nextYear} />
            </motion.span>
            <span aria-hidden className="mt-1.5 flex gap-1">
              {ERAS.map((e) => (
                <span
                  key={e}
                  className="size-1 rounded-full"
                  style={{ background: fg, opacity: e === era ? 0.9 : 0.25 }}
                />
              ))}
            </span>
            {pulls === 0 && !dragging && (
              <motion.span
                aria-hidden
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
                className="mt-1 flex flex-col items-center font-geist-m text-[11px] leading-tight font-semibold"
                style={{ color: fg }}
              >
                {copy.pull}
                <span className="lab-nudge">↓</span>
              </motion.span>
            )}
          </button>
        </motion.div>

      </section>

      <EraSections era={era} dict={dict} locale={locale} />
    </div>
  );
}

function PullTag({ era, year }: { era: Era; year: string }) {
  switch (era) {
    case "word":
      return (
        <span className="w95-raised block px-2 py-0.5 font-[Arial,Helvetica,sans-serif] text-[11px] font-bold text-black">
          {year}
        </span>
      );
    case "riso":
      return (
        <span className="block -rotate-3 rounded-full border-3 border-ink bg-sun px-2.5 py-0.5 font-mono text-[11px] font-bold text-ink shadow-[3px_3px_0_var(--color-ink)]">
          {year}
        </span>
      );
    case "clean":
      return (
        <span className="block rounded-full border border-white/25 bg-black px-2.5 py-1 font-geist-m text-[11px] text-white shadow-[0_0_18px_rgba(59,130,246,0.65)]">
          ▲ {year}
        </span>
      );
    case "markdown":
      return (
        <span className="block rounded border border-[#cfc9bc] bg-[#faf9f6] px-2 py-0.5 font-geist-m text-[11px] text-[#1c1b18] shadow-sm">
          <span className="text-[#9a958b]"># </span>
          {year}
        </span>
      );
  }
}

/** L'ourlet du store : chaque époque a sa barre de lestage. */
function BlindRail({ era }: { era: Era }) {
  switch (era) {
    case "word":
      return (
        <div className="w95-raised h-3 -translate-y-full shadow-[0_6px_10px_rgba(0,0,0,0.35)]">
          <div className="mx-auto mt-px h-1.5 w-10 bg-[repeating-linear-gradient(90deg,#808080_0_1px,#fff_1px_2px,transparent_2px_4px)]" />
        </div>
      );
    case "riso":
      return (
        <div className="-translate-y-full">
          <div className="h-2 bg-ink" />
          <div className="h-1 translate-x-1 bg-blue mix-blend-multiply" />
          <div className="-mt-0.5 h-1 -translate-x-1 bg-rose" />
        </div>
      );
    case "clean":
      return (
        <div className="h-px -translate-y-full bg-white/70 shadow-[0_0_22px_5px_rgba(59,130,246,0.6)]" />
      );
    case "markdown":
      return (
        <div className="flex -translate-y-full items-center gap-2 bg-[#faf9f6] px-3 pb-1 font-geist-m text-[11px] text-[#00875a]">
          <span>---</span>
          <span className="h-0 flex-1 border-t-2 border-dashed border-[#00875a]/70" />
        </div>
      );
  }
}
