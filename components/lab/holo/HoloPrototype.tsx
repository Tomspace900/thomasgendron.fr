"use client";

import { useEffect, useRef, useState } from "react";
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
import { EraSections } from "../EraSections";
import { ERAS, ERA_PALETTE, eraIndex } from "../eras";
import { buzz } from "../sfx";
import { EraCard } from "./EraCard";

const LAST = ERAS.length - 1;
/** Largeur d'une bande lenticulaire (px CSS). */
const STRIPE = 5;

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

type OrientationCtor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

/**
 * Une face de la carte, révélée par bandes verticales (comme les lentilles
 * d'une carte lenticulaire) quand `v` franchit son époque.
 */
function LenticularFace({
  v,
  index,
  children,
}: {
  v: MotionValue<number>;
  index: number;
  children: React.ReactNode;
}) {
  const mask = useTransform(v, (val) => {
    if (index === 0) return "none";
    const s = smoothstep(0.18, 0.82, val - (index - 1));
    if (s >= 0.995) return "none";
    const w = (s * STRIPE).toFixed(2);
    return `repeating-linear-gradient(90deg, #000 0 ${w}px, transparent ${w}px ${STRIPE}px)`;
  });
  const visibility = useTransform(v, (val) =>
    index === 0 || val - (index - 1) > 0.17 ? "visible" : "hidden",
  );
  return (
    <motion.div
      className="absolute inset-0 isolate"
      style={{ maskImage: mask, WebkitMaskImage: mask, visibility }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Prototype B - La carte holographique.
 *
 * L'identité devient une carte de collection en quatre éditions. On
 * l'incline (gyroscope), on la glisse au doigt ou on la survole à la souris :
 * elle change d'époque par bandes, comme une carte lenticulaire, avec un
 * reflet holographique qui s'allume pendant la bascule. Toucher la carte
 * valide l'édition et tout le site en dessous suit.
 */
export function HoloPrototype({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const copy = labCopy[locale].holo;
  const reduceMotion = useReducedMotion();

  const [base, setBase] = useState(eraIndex("riso"));
  const [preview, setPreview] = useState(base);
  const [mode, setMode] = useState<"drag" | "hover" | "tilt">("drag");
  const [needsPermission, setNeedsPermission] = useState(false);
  const [gyroOn, setGyroOn] = useState(false);
  const [pulse, setPulse] = useState(0);
  const [touched, setTouched] = useState(false);

  const v = useMotionValue(base);
  const rotY = useMotionValue(0);
  const rotX = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(30);
  const scale = useMotionValue(1);

  const cardRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef(base);
  const onboarding = useRef(false);
  const dragging = useRef<{ x: number; y: number; from: number; moved: boolean } | null>(null);
  const inView = useRef(true);
  const tiltSeen = useRef(false);
  const calib = useRef<{ g0: number | null; b0: number; from: number; sg: number; sb: number }>({
    g0: null,
    b0: 0,
    from: base,
    sg: 0,
    sb: 0,
  });

  // Édition affichée (arrondie) : libellés, lueur d'ambiance, vibration
  const previewRef = useRef(base);
  useEffect(
    () =>
      v.on("change", (val) => {
        const r = Math.round(val);
        if (r === previewRef.current) return;
        previewRef.current = r;
        setPreview(r);
        if (!onboarding.current) buzz(6);
      }),
    [v],
  );

  const foilOpacity = useTransform(v, (val) => {
    const frac = val - Math.floor(val);
    return 0.1 + 0.75 * (1 - Math.abs(2 * frac - 1));
  });
  const foilPos = useTransform(rotY, (d) => `${50 + d * 2.4}% 50%`);
  const glare = useTransform(
    [glareX, glareY] as MotionValue<number>[],
    ([x, y]: number[]) =>
      `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.42), transparent 48%)`,
  );
  const markerLeft = useTransform(v, (val) => `${(val / LAST) * 100}%`);

  function settle(to: number) {
    void animate(v, to, { type: "spring", stiffness: 170, damping: 22 });
    void animate(rotY, 0, { type: "spring", stiffness: 140, damping: 14 });
    void animate(rotX, 0, { type: "spring", stiffness: 140, damping: 14 });
  }

  function commit(to: number, withPulse = true) {
    const target = clamp(Math.round(to), 0, LAST);
    baseRef.current = target;
    setBase(target);
    if (withPulse) {
      setPulse((n) => n + 1);
      buzz(18);
      void animate(scale, [1.07, 1], { type: "spring", stiffness: 300, damping: 12 });
    }
    // Le gyroscope repart de la position courante
    calib.current.g0 = null;
    calib.current.from = target;
    return target;
  }

  // --- Onboarding : la carte se penche toute seule et traverse les 4 éditions
  useEffect(() => {
    if (reduceMotion) return;
    let cancelled = false;
    onboarding.current = true;
    const start = baseRef.current;
    const t = setTimeout(() => {
      if (cancelled) return;
      void animate(v, [start, 3, 3, 0, 0, start], {
        duration: 3.1,
        times: [0, 0.3, 0.42, 0.72, 0.84, 1],
        ease: "easeInOut",
      });
      void animate(rotY, [0, 22, 22, -22, -22, 0], {
        duration: 3.1,
        times: [0, 0.3, 0.42, 0.72, 0.84, 1],
        ease: "easeInOut",
      }).then(() => {
        onboarding.current = false;
      });
    }, 650);
    return () => {
      cancelled = true;
      clearTimeout(t);
      onboarding.current = false;
    };
  }, [v, rotY, reduceMotion]);

  function stopOnboarding() {
    if (!onboarding.current) return;
    onboarding.current = false;
    v.stop();
    rotY.stop();
  }

  // --- Mode d'interaction disponible
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const Ctor = (window as unknown as { DeviceOrientationEvent?: OrientationCtor })
      .DeviceOrientationEvent;
    // On écoute tout de suite : Android envoie l'orientation sans rien
    // demander. Si rien n'arrive et qu'une autorisation existe (iOS), on
    // propose le bouton.
    let ask: ReturnType<typeof setTimeout> | undefined;
    const raf = requestAnimationFrame(() => {
      setMode(fine ? "hover" : "drag");
      if (!Ctor || fine) return;
      setGyroOn(true);
      if (typeof Ctor.requestPermission === "function") {
        ask = setTimeout(() => {
          if (!tiltSeen.current) setNeedsPermission(true);
        }, 1200);
      }
    });
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(ask);
    };
  }, []);

  // La carte hors écran ne réagit plus au gyroscope (lecture tranquille)
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      inView.current = entry.isIntersecting;
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // --- Gyroscope
  useEffect(() => {
    if (!gyroOn) return;
    let dwell: ReturnType<typeof setTimeout> | undefined;
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      const c = calib.current;
      if (!tiltSeen.current) {
        tiltSeen.current = true;
        setMode("tilt");
        setNeedsPermission(false);
      }
      if (c.g0 === null) {
        c.g0 = e.gamma;
        c.b0 = e.beta;
        c.sg = 0;
        c.sb = 0;
      }
      if (onboarding.current || dragging.current || !inView.current) return;
      const dg = e.gamma - c.g0;
      const db = e.beta - c.b0;
      c.sg += (dg - c.sg) * 0.22;
      c.sb += (db - c.sb) * 0.22;
      const next = clamp(c.from + c.sg / 11, 0, LAST);
      v.set(next);
      rotY.set(clamp(c.sg * 0.9, -28, 28));
      rotX.set(clamp(-c.sb * 0.45, -14, 14));
      glareX.set(clamp(50 + c.sg * 2, 0, 100));
      glareY.set(clamp(30 + c.sb * 2, 0, 100));
      // Une édition tenue un instant devient l'édition du site
      clearTimeout(dwell);
      const r = Math.round(next);
      if (Math.abs(next - r) < 0.2 && r !== baseRef.current) {
        dwell = setTimeout(() => {
          baseRef.current = r;
          setBase(r);
        }, 450);
      }
    };
    window.addEventListener("deviceorientation", onOrientation);
    return () => {
      clearTimeout(dwell);
      window.removeEventListener("deviceorientation", onOrientation);
    };
  }, [gyroOn, v, rotX, rotY, glareX, glareY]);

  async function enableTilt() {
    const Ctor = (window as unknown as { DeviceOrientationEvent?: OrientationCtor })
      .DeviceOrientationEvent;
    try {
      const state = await Ctor?.requestPermission?.();
      if (state === "granted") {
        calib.current.g0 = null;
        calib.current.from = baseRef.current;
        setGyroOn(true);
      }
    } catch {
      /* refusé : le glisser reste disponible */
    }
    setNeedsPermission(false);
  }

  // --- Pointeur : glisser (doigt) ou survoler (souris)
  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    stopOnboarding();
    setTouched(true);
    v.stop();
    dragging.current = { x: e.clientX, y: e.clientY, from: v.get(), moved: false };
    if (e.pointerType !== "mouse") e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const d = dragging.current;

    if (e.pointerType === "mouse") {
      if (onboarding.current) stopOnboarding();
      // La carte est la frise : gauche = 1997, droite = 2026
      v.set(clamp(px * (LAST + 0.6) - 0.3, 0, LAST));
      rotY.set((px - 0.5) * 30);
      rotX.set(-(py - 0.5) * 18);
      glareX.set(px * 100);
      glareY.set(py * 100);
      if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 4) d.moved = true;
      return;
    }

    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 6) d.moved = true;
    const next = clamp(d.from + dx / (rect.width / 2.6), 0, LAST);
    v.set(next);
    rotY.set(clamp((next - d.from) * 9, -28, 28));
    glareX.set(clamp(50 + dx / 3, 0, 100));
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const d = dragging.current;
    dragging.current = null;
    if (!d) return;
    if (e.pointerType === "mouse") {
      commit(v.get());
      return;
    }
    if (d.moved) {
      // Glisser = feuilleter : on se pose sur l'édition la plus proche
      const target = commit(v.get(), false);
      settle(target);
    } else {
      const target = commit(v.get());
      settle(target);
    }
  }

  function onPointerLeave(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    dragging.current = null;
    settle(baseRef.current);
  }

  function pickYear(i: number) {
    stopOnboarding();
    setTouched(true);
    commit(i);
    settle(i);
  }

  const previewEra = ERAS[preview];
  const baseEra = ERAS[base];
  const hint =
    mode === "tilt" ? copy.tiltHint : mode === "hover" ? copy.hoverHint : copy.dragHint;

  return (
    <div className="relative">
      <section className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-[#0d0d0f] px-6 pt-10 pb-20">
        {/* Lueur d'ambiance, couleur de l'édition visible */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 size-[130vmin] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          animate={{ backgroundColor: ERA_PALETTE[previewEra].accent, opacity: 0.22 }}
          transition={{ duration: 0.5 }}
        />
        <p className="relative mb-5 font-geist-m text-[11px] tracking-[0.2em] text-white/45 uppercase">
          Thomas Gendron · {copy.edition} {dict.skinEras[previewEra].year}
        </p>

        <div className="relative w-[min(84vw,360px)] [perspective:1000px]">
          <motion.div style={{ scale }}>
            <motion.div
              ref={cardRef}
              role="button"
              tabIndex={0}
              aria-label={copy.collect(dict.skinEras[previewEra].year)}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={() => {
                dragging.current = null;
                settle(baseRef.current);
              }}
              onPointerLeave={onPointerLeave}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  settle(commit(v.get()));
                }
                if (e.key === "ArrowRight") pickYear(Math.min(LAST, base + 1));
                if (e.key === "ArrowLeft") pickYear(Math.max(0, base - 1));
              }}
              className="relative aspect-[5/7] w-full touch-pan-y rounded-[18px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] select-none"
              style={{ rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }}
            >
              <div className="absolute inset-0 overflow-hidden rounded-[18px]">
                {ERAS.map((era, i) => (
                  <LenticularFace key={era} v={v} index={i}>
                    <EraCard era={era} dict={dict} locale={locale} />
                  </LenticularFace>
                ))}
                {/* Reflet holographique : s'allume pendant les bascules */}
                <motion.div
                  aria-hidden
                  className="lab-foil pointer-events-none absolute inset-0"
                  style={{ opacity: foilOpacity, backgroundPosition: foilPos }}
                />
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 mix-blend-soft-light"
                  style={{ backgroundImage: glare }}
                />
                {pulse > 0 && (
                  <motion.div
                    key={`flash-${pulse}`}
                    aria-hidden
                    className="lab-foil pointer-events-none absolute inset-0"
                    initial={{ opacity: 1, backgroundPosition: "0% 50%" }}
                    animate={{ opacity: 0, backgroundPosition: "100% 50%" }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                  />
                )}
              </div>
            </motion.div>
          </motion.div>

          {/* Frise des éditions, alignée sous la carte */}
          <div className="relative mt-6 h-12">
            <div className="absolute inset-x-0 top-2 h-px bg-white/15" />
            <motion.span
              aria-hidden
              className="absolute top-0 size-4 -translate-x-1/2 rounded-full border-2 border-[#0d0d0f] bg-white shadow-[0_0_12px_rgba(255,255,255,0.6)]"
              style={{ left: markerLeft }}
            />
            {ERAS.map((era, i) => (
              <button
                key={era}
                type="button"
                onClick={() => pickYear(i)}
                aria-pressed={i === base}
                className={cn(
                  "absolute top-5 -translate-x-1/2 font-geist-m text-[11px] transition-colors",
                  i === 0 && "translate-x-0",
                  i === LAST && "-translate-x-full",
                  i === preview ? "text-white" : "text-white/45",
                  i === base && "underline underline-offset-4",
                )}
                style={{ left: `${(i / LAST) * 100}%` }}
              >
                {dict.skinEras[era].year}
                <span className="block text-[9px] text-white/40 no-underline">
                  {dict.skins[era]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Invitation au geste */}
        <div className="relative mt-5 flex min-h-10 flex-col items-center gap-2 text-center font-geist-m text-[12px] text-white/70">
          {needsPermission ? (
            <button
              type="button"
              onClick={enableTilt}
              className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-white"
            >
              <PhoneGlyph className="lab-rock mr-2" />
              {copy.enableTilt}
            </button>
          ) : (
            !touched && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: reduceMotion ? 0 : 3.6 }}
                className="flex items-center gap-2"
              >
                {mode === "tilt" ? (
                  <PhoneGlyph className="lab-rock" />
                ) : (
                  <span aria-hidden className="lab-nudge inline-block">
                    ↔
                  </span>
                )}
                {hint}
              </motion.p>
            )
          )}
          {touched && (
            <a href="#lab-about" className="text-white underline decoration-white/30 underline-offset-4">
              ↓ {copy.readEdition(dict.skinEras[baseEra].year)}
            </a>
          )}
        </div>
      </section>

      <EraSections era={baseEra} dict={dict} locale={locale} />
    </div>
  );
}

function PhoneGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 10 16"
      className={cn("inline-block h-3.5 w-2.5 align-[-0.15em]", className)}
    >
      <rect x="0.75" y="0.75" width="8.5" height="14.5" rx="1.8" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect x="3.5" y="12" width="3" height="1" rx="0.5" fill="currentColor" />
    </svg>
  );
}
