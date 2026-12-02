"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion, type PanInfo } from "motion/react";
import type { Dictionary } from "@/content/i18n";
import { cn } from "@/lib/cn";
import { useSkinSwitch } from "./SkinTransition";
import { skinMeta, type Skin } from "./meta";

type EraDeckSwitcherProps = {
  dict: Dictionary;
  surface: Skin;
  /** Optionnel : utilisé par Riso pour isoler l'encre survolée dans la presse */
  onHoverChange?: (skin: Skin | null) => void;
  /** Compact réduit légèrement l'éventail dans les colonnes étroites (ex. carte Riso) */
  compact?: boolean;
};

/**
 * Aperçu miniature authentique de chaque époque dans le deck.
 * Chaque carte porte sa propre esthétique (hors-système du skin hôte).
 */
function EraCardFace({
  skin,
  label,
  year,
  subtitle,
  active,
  activeText,
}: {
  skin: Skin;
  label: string;
  year: string;
  subtitle: string;
  active: boolean;
  activeText: string;
}) {
  if (skin === "word") {
    return (
      <div className="w95-raised flex size-full flex-col overflow-hidden text-left text-black">
        <div className="flex h-5 shrink-0 items-center justify-between bg-[linear-gradient(90deg,#000080_0%,#1084d0_100%)] px-1.5 font-[Arial,Helvetica,sans-serif] text-[10px] font-bold text-white">
          <span className="truncate">CV_{year}.doc</span>
          <span className="flex gap-0.5 text-[9px] text-black">
            <span className="w95-raised inline-grid size-3 place-items-center leading-none">
              _
            </span>
            <span className="w95-raised inline-grid size-3 place-items-center leading-none">
              ×
            </span>
          </span>
        </div>
        <div className="flex flex-1 flex-col justify-between bg-white p-3 font-[Times_New_Roman,Times,serif]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-[Arial,Helvetica,sans-serif] text-[10px] font-bold text-[#000080]">
              {year}
            </span>
            {active && (
              <span className="border border-black/30 bg-[#ffffcc] px-1.5 py-0.5 font-[Arial,Helvetica,sans-serif] text-[9px] font-bold text-black">
                {activeText}
              </span>
            )}
          </div>
          <div>
            <p className="wordart inline-block text-xl leading-none">{label}</p>
            <p className="mt-1.5 text-[11px] leading-tight text-black/75 italic">
              {subtitle}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (skin === "riso") {
    return (
      <div className="flex size-full flex-col justify-between border-3 border-[#161412] bg-[#ff4fa3] p-3.5 text-left text-[#161412] shadow-[4px_4px_0_#161412]">
        <div className="flex items-center justify-between gap-2">
          <span className="border-2 border-[#161412] bg-[#ffd500] px-1.5 py-0.5 font-mono text-[10px] font-bold">
            {year}
          </span>
          {active && (
            <span className="bg-[#161412] px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-[#f3ecdd] uppercase">
              {activeText}
            </span>
          )}
        </div>
        <div>
          <p className="font-display text-2xl leading-none font-black tracking-tight uppercase">
            {label}
          </p>
          <p className="mt-1.5 font-mono text-[11px] font-bold text-[#161412]/85">
            {subtitle}
          </p>
        </div>
      </div>
    );
  }

  if (skin === "clean") {
    return (
      <div className="relative flex size-full flex-col justify-between overflow-hidden rounded-xl border border-white/15 bg-[#0a0a0a] p-3.5 text-left text-[#ededed] shadow-lg">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-[#0070f3]/25 blur-2xl"
        />
        <div className="relative flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-geist-m text-[10px] text-[#a1a1a1]">
            <span className="size-1.5 rounded-full bg-[#0070f3]" />
            {year}
          </span>
          {active && (
            <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 font-geist-m text-[9px] text-white">
              {activeText}
            </span>
          )}
        </div>
        <div className="relative">
          <p className="font-geist text-2xl leading-none font-semibold tracking-tight text-white">
            {label}
          </p>
          <p className="mt-1.5 font-geist text-[11px] text-[#a1a1a1]">
            {subtitle}
          </p>
        </div>
      </div>
    );
  }

  // markdown (.md)
  return (
    <div className="flex size-full flex-col overflow-hidden rounded-md border border-[#cfc9bc] bg-[#faf9f6] text-left font-geist-m text-[#1c1b18] shadow-sm">
      <div className="flex items-center justify-between border-b border-[#e6e2d8] bg-[#f3f0e8] px-3 py-1.5 text-[10px] text-[#6f6b63]">
        <span>{year}</span>
        {active ? (
          <span className="rounded bg-[#1c1b18] px-1.5 py-0.5 text-[9px] text-[#faf9f6]">
            {activeText}
          </span>
        ) : (
          <span>thomasgendron.md</span>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-end p-3.5">
        <p className="text-xl leading-none font-bold text-[#1c1b18]">
          <span className="font-normal text-[#9a958b]"># </span>
          {label}
        </p>
        <p className="mt-2 text-[11px] text-[#55524b]">
          <span className="text-[#9a958b]">&gt; </span>
          {subtitle}
        </p>
      </div>
    </div>
  );
}

/** Styles du rail & curseur chronologique adaptés à chaque skin hôte. */
const SLIDER_THEME: Record<
  Skin,
  {
    track: string;
    fill: string;
    thumb: string;
    yearActive: string;
    yearIdle: string;
    labelIdle: string;
    navBtn: string;
    hint: string;
  }
> = {
  riso: {
    track: "h-2.5 border-2 border-ink bg-paper",
    fill: "bg-rose",
    thumb:
      "size-4 border-2 border-ink bg-sun shadow-[2px_2px_0_var(--color-ink)]",
    yearActive: "font-mono font-bold text-ink",
    yearIdle: "font-mono font-bold text-ink/55 hover:text-ink",
    labelIdle: "text-ink/70",
    navBtn:
      "size-7 border-2 border-ink bg-paper font-mono text-xs font-bold text-ink shadow-[2px_2px_0_var(--color-ink)] transition-transform active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-35",
    hint: "font-mono text-[10px] font-bold tracking-wider text-ink/70 uppercase",
  },
  clean: {
    track: "h-1.5 rounded-full bg-c-border",
    fill: "rounded-full bg-c-accent",
    thumb: "size-4 rounded-full bg-c-fg ring-2 ring-c-bg shadow-sm",
    yearActive: "font-geist-m font-semibold text-c-fg",
    yearIdle: "font-geist-m text-c-muted hover:text-c-fg",
    labelIdle: "text-c-muted",
    navBtn:
      "size-7 rounded-md border border-c-border bg-c-bg font-geist-m text-xs text-c-fg transition-colors hover:border-c-fg disabled:opacity-35",
    hint: "font-geist-m text-[11px] text-c-muted",
  },
  word: {
    track: "w95-sunken h-2.5",
    fill: "bg-[#000080]",
    thumb: "w95-raised h-5 w-3",
    yearActive:
      "font-[Arial,Helvetica,sans-serif] font-bold text-[#000080] underline",
    yearIdle:
      "font-[Arial,Helvetica,sans-serif] text-black/70 hover:text-[#000080]",
    labelIdle: "text-black/70",
    navBtn: "w95-btn h-7! w-7! p-0! font-bold text-black disabled:opacity-40",
    hint: "font-[Arial,Helvetica,sans-serif] text-[11px] text-black/70",
  },
  markdown: {
    track: "h-[2px] bg-[#dad5c9]",
    fill: "bg-[#1c1b18]",
    thumb: "size-3.5 rounded-[3px] bg-[#1c1b18] ring-2 ring-[#faf9f6]",
    yearActive: "font-geist-m font-bold text-[#1c1b18]",
    yearIdle: "font-geist-m text-[#858076] hover:text-[#1c1b18]",
    labelIdle: "text-[#858076]",
    navBtn:
      "size-7 rounded border border-[#dad5c9] bg-[#faf9f6] font-geist-m text-xs text-[#1c1b18] transition-colors hover:border-[#8f897d] hover:bg-[#f0ede5] disabled:opacity-35",
    hint: "font-geist-m text-[11px] text-[#858076]",
  },
};

export function EraDeckSwitcher({
  dict,
  surface,
  onHoverChange,
  compact = false,
}: EraDeckSwitcherProps) {
  const { current, switchSkin } = useSkinSwitch();
  const reduceMotion = useReducedMotion();

  const currentIdx = Math.max(
    0,
    skinMeta.findIndex((s) => s.name === current),
  );
  // Permet un retour visuel immédiat de la carte/slider avant la fin de la transition de skin
  const [optimisticIdx, setOptimisticIdx] = useState<number | null>(null);
  const [draggingTrack, setDraggingTrack] = useState(false);
  const railRef = useRef<HTMLDivElement | null>(null);

  const activeIdx = optimisticIdx ?? currentIdx;
  const theme = SLIDER_THEME[surface];

  function selectIndex(idx: number) {
    const clamped = Math.max(0, Math.min(skinMeta.length - 1, idx));
    const target = skinMeta[clamped].name;
    setOptimisticIdx(clamped);
    if (target !== current) {
      switchSkin(target);
    }
  }

  function handleCardDragEnd(
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) {
    if (info.offset.x < -40 || info.velocity.x < -280) {
      if (activeIdx < skinMeta.length - 1) selectIndex(activeIdx + 1);
    } else if (info.offset.x > 40 || info.velocity.x > 280) {
      if (activeIdx > 0) selectIndex(activeIdx - 1);
    }
  }

  function indexFromClientX(clientX: number): number {
    const rect = railRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return activeIdx;
    const ratio = Math.max(
      0,
      Math.min(1, (clientX - rect.left) / rect.width),
    );
    return Math.round(ratio * (skinMeta.length - 1));
  }

  function handleRailPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingTrack(true);
    const next = indexFromClientX(e.clientX);
    setOptimisticIdx(next);
    onHoverChange?.(skinMeta[next].name);
  }

  function handleRailPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingTrack) return;
    const next = indexFromClientX(e.clientX);
    if (next !== activeIdx) {
      setOptimisticIdx(next);
      onHoverChange?.(skinMeta[next].name);
    }
  }

  function handleRailPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingTrack) return;
    setDraggingTrack(false);
    const next = indexFromClientX(e.clientX);
    onHoverChange?.(null);
    selectIndex(next);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowLeft" && activeIdx > 0) {
      e.preventDefault();
      selectIndex(activeIdx - 1);
    } else if (e.key === "ArrowRight" && activeIdx < skinMeta.length - 1) {
      e.preventDefault();
      selectIndex(activeIdx + 1);
    }
  }

  const pct = (activeIdx / (skinMeta.length - 1)) * 100;
  const spread = compact ? 38 : 54;

  return (
    <div
      className="mt-4 space-y-3"
      onKeyDown={handleKeyDown}
      role="region"
      aria-label={dict.manifesto.pick}
    >
      {/* En-tête discret + flèches d'accès rapide */}
      <div className="flex items-center justify-between gap-2">
        <p className={theme.hint}>{dict.manifesto.swipeHint}</p>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => selectIndex(activeIdx - 1)}
            disabled={activeIdx === 0}
            aria-label="Style précédent"
            className={cn(
              "inline-grid place-items-center",
              theme.navBtn,
            )}
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => selectIndex(activeIdx + 1)}
            disabled={activeIdx === skinMeta.length - 1}
            aria-label="Style suivant"
            className={cn(
              "inline-grid place-items-center",
              theme.navBtn,
            )}
          >
            →
          </button>
        </div>
      </div>

      {/* Deck de cartes swipeable (mobile + desktop) */}
      <div className="relative flex h-[156px] w-full touch-pan-y items-center justify-center overflow-hidden select-none sm:h-[164px]">
        {skinMeta.map((item, idx) => {
          const offset = idx - activeIdx;
          const abs = Math.abs(offset);
          const isFront = offset === 0;
          const era = dict.skinEras[item.name];

          return (
            <motion.div
              key={item.name}
              style={{ zIndex: 20 - abs }}
              className={cn(
                "absolute h-[136px] w-[216px] sm:h-[144px] sm:w-[244px]",
                isFront
                  ? "cursor-grab active:cursor-grabbing"
                  : "cursor-pointer",
              )}
              initial={false}
              animate={
                reduceMotion
                  ? {
                      x: offset * spread,
                      scale: Math.max(0.84, 1 - abs * 0.08),
                      opacity: abs > 2 ? 0.3 : 1 - abs * 0.16,
                    }
                  : {
                      x: offset * spread,
                      y: abs * 4,
                      scale: Math.max(0.84, 1 - abs * 0.08),
                      rotate: offset * 4,
                      opacity: abs > 2 ? 0.3 : 1 - abs * 0.14,
                    }
              }
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              drag={isFront ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.42}
              onDragEnd={isFront ? handleCardDragEnd : undefined}
              onClick={() => {
                if (!isFront) selectIndex(idx);
              }}
              onMouseEnter={() => onHoverChange?.(item.name)}
              onMouseLeave={() => onHoverChange?.(null)}
              role="button"
              tabIndex={isFront ? 0 : -1}
              aria-current={item.name === current ? "true" : undefined}
              aria-label={`${era.year} - ${dict.skins[item.name]} : ${era.subtitle}`}
            >
              <EraCardFace
                skin={item.name}
                label={dict.skins[item.name]}
                year={era.year}
                subtitle={era.subtitle}
                active={item.name === current}
                activeText={dict.manifesto.active}
              />
            </motion.div>
          );
        })}
      </div>

      {/* Slider chronologique stylisé (1997 · 2018 · 2024 · 2026) */}
      <div className="pt-1">
        <div
          ref={railRef}
          role="slider"
          tabIndex={0}
          aria-label={dict.manifesto.pick}
          aria-valuemin={0}
          aria-valuemax={skinMeta.length - 1}
          aria-valuenow={activeIdx}
          aria-valuetext={`${dict.skinEras[skinMeta[activeIdx].name].year} ${dict.skins[skinMeta[activeIdx].name]}`}
          onPointerDown={handleRailPointerDown}
          onPointerMove={handleRailPointerMove}
          onPointerUp={handleRailPointerUp}
          onPointerCancel={() => {
            setDraggingTrack(false);
            setOptimisticIdx(null);
            onHoverChange?.(null);
          }}
          className="relative flex h-7 cursor-pointer touch-none items-center px-2 select-none"
        >
          {/* Rail de fond */}
          <div className={cn("relative w-full overflow-hidden", theme.track)}>
            <motion.div
              className={cn("h-full", theme.fill)}
              initial={false}
              animate={{ width: `${pct}%` }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 360, damping: 32 }
              }
            />
          </div>

          {/* 4 crans aimantés */}
          <div className="pointer-events-none absolute inset-x-2 flex items-center justify-between">
            {skinMeta.map((item, idx) => (
              <span
                key={item.name}
                className={cn(
                  "size-1.5 rounded-full transition-opacity",
                  idx <= activeIdx ? "opacity-0" : "bg-current opacity-30",
                )}
              />
            ))}
          </div>

          {/* Curseur animé */}
          <motion.div
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2",
              theme.thumb,
            )}
            initial={false}
            animate={{ left: `calc(8px + (100% - 16px) * ${activeIdx / (skinMeta.length - 1)})` }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 380, damping: 30 }
            }
          />
        </div>

        {/* Repères cliquables des 4 époques */}
        <div className="mt-1 grid grid-cols-4 gap-1">
          {skinMeta.map((item, idx) => {
            const isSelected = idx === activeIdx;
            const era = dict.skinEras[item.name];
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => selectIndex(idx)}
                onMouseEnter={() => onHoverChange?.(item.name)}
                onMouseLeave={() => onHoverChange?.(null)}
                onFocus={() => onHoverChange?.(item.name)}
                onBlur={() => onHoverChange?.(null)}
                aria-current={item.name === current ? "true" : undefined}
                className={cn(
                  "flex flex-col rounded px-1 py-0.5 text-[11px] leading-tight transition-colors",
                  idx === 0 && "items-start text-left",
                  idx > 0 && idx < skinMeta.length - 1 && "items-center text-center",
                  idx === skinMeta.length - 1 && "items-end text-right",
                  isSelected ? theme.yearActive : theme.yearIdle,
                )}
              >
                <span>{era.year}</span>
                <span
                  className={cn(
                    "mt-0.5 text-[10px] font-normal",
                    isSelected ? "opacity-100" : theme.labelIdle,
                  )}
                >
                  {dict.skins[item.name]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
