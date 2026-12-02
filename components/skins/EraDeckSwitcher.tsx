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
};

/** Dimensions singulières par époque (A4 vertical, affiche, carte bancaire, fichier à onglet). */
const CARD_SIZE: Record<Skin, string> = {
  word: "h-[222px] w-[176px] sm:h-[214px] sm:w-[170px] xl:h-[234px] xl:w-[186px]",
  riso: "h-[204px] w-[216px] sm:h-[180px] sm:w-[254px] xl:h-[196px] xl:w-[276px]",
  clean: "h-[164px] w-[252px] sm:h-[172px] sm:w-[276px] xl:h-[186px] xl:w-[298px]",
  markdown: "h-[208px] w-[220px] sm:h-[198px] sm:w-[248px] xl:h-[214px] xl:w-[268px]",
};

/**
 * Aperçu miniature authentique de chaque époque dans le deck.
 * Chaque carte porte sa propre silhouette et son esthétique propre.
 */
function EraCardFace({
  skin,
  label,
  year,
  subtitle,
  isFront,
  canOpen,
  openLabel,
}: {
  skin: Skin;
  label: string;
  year: string;
  subtitle: string;
  isFront: boolean;
  canOpen: boolean;
  openLabel: string;
}) {
  if (skin === "word") {
    return (
      <div className="w95-raised flex size-full flex-col overflow-hidden text-left text-black shadow-[0_12px_28px_rgba(0,0,0,0.22)]">
        <div className="flex h-5.5 shrink-0 items-center justify-between bg-[linear-gradient(90deg,#000080_0%,#1084d0_100%)] px-1.5 font-[Arial,Helvetica,sans-serif] text-[10px] font-bold text-white">
          <span className="truncate">CV_{year}.doc</span>
          <span className="flex gap-0.5 text-[9px] text-black" aria-hidden>
            <span className="w95-raised inline-grid size-3 place-items-center leading-none">
              _
            </span>
            <span className="w95-raised inline-grid size-3 place-items-center leading-none">
              ×
            </span>
          </span>
        </div>
        <div className="m-1 flex flex-1 flex-col justify-between border border-[#808080] bg-white p-2.5 font-[Times_New_Roman,Times,serif]">
          <div>
            <p className="font-[Arial,Helvetica,sans-serif] text-[10px] font-bold text-[#000080]">
              {year}
            </p>
            <p className="wordart mt-1.5 inline-block text-xl leading-none">
              {label}
            </p>
            <div className="mt-2 space-y-1" aria-hidden>
              <div className="h-[2px] w-full bg-[#d6d6d6]" />
              <div className="h-[2px] w-2/3 bg-[#d6d6d6]" />
              <div className="h-[2px] w-5/6 bg-[#d6d6d6]" />
            </div>
          </div>
          <div>
            <p className="text-[11px] leading-tight text-black/75 italic">
              {subtitle}
            </p>
            {canOpen && (
              <p className="mt-1.5 flex items-center justify-between border-t border-dashed border-[#000080]/40 pt-1 font-[Arial,Helvetica,sans-serif] text-[10px] font-bold text-[#000080] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                <span>{openLabel}</span>
                <span>→</span>
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (skin === "riso") {
    return (
      <div
        className={cn(
          "flex size-full flex-col justify-between border-3 border-[#161412] bg-[#ff4fa3] p-4 text-left text-[#161412] shadow-[6px_6px_0_#161412] transition-transform duration-200",
          isFront && "-rotate-2",
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="border-2 border-[#161412] bg-[#ffd500] px-1.5 py-0.5 font-mono text-[10px] font-bold">
            {year}
          </span>
          <span
            aria-hidden
            className="size-3.5 rounded-full border-2 border-[#161412] bg-[#0078bf]"
          />
        </div>
        <div>
          <p className="font-display text-[26px] leading-none font-black tracking-tight uppercase [text-shadow:-2px_2px_0_#ffd500]">
            {label}
          </p>
          <p className="mt-1.5 font-mono text-[11px] font-bold text-[#161412]/85">
            {subtitle}
          </p>
          {canOpen && (
            <p className="mt-2 flex items-center justify-between border-t border-dashed border-[#161412]/50 pt-1.5 font-mono text-[10px] font-bold tracking-wider uppercase opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
              <span>{openLabel}</span>
              <span>→</span>
            </p>
          )}
        </div>
      </div>
    );
  }

  if (skin === "clean") {
    return (
      <div className="relative flex size-full flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-[#0a0a0a] p-4 text-left text-[#ededed] shadow-[0_16px_34px_rgba(0,0,0,0.28)]">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-[#0070f3]/30 blur-2xl"
        />
        <div className="relative flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-geist-m text-[11px] text-[#a1a1a1]">
            <span className="size-1.5 rounded-full bg-[#0070f3]" />
            {year}
          </span>
          <span aria-hidden className="font-geist-m text-[10px] text-[#666]">
            ▲
          </span>
        </div>
        <div className="relative">
          <p className="font-geist text-[26px] leading-none font-semibold tracking-tight text-white">
            {label}
          </p>
          <p className="mt-1.5 font-geist text-[12px] text-[#a1a1a1]">
            {subtitle}
          </p>
          {canOpen && (
            <p className="mt-2 flex items-center justify-between border-t border-dashed border-white/25 pt-1.5 font-geist-m text-[10px] font-medium text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
              <span>{openLabel}</span>
              <span>→</span>
            </p>
          )}
        </div>
      </div>
    );
  }

  // markdown (.md) : fichier à onglet + gouttière numéros de ligne + curseur
  return (
    <div className="flex size-full flex-col text-left font-geist-m text-[#1c1b18] drop-shadow-[0_10px_22px_rgba(28,27,24,0.12)]">
      <div className="relative top-px z-10 self-start rounded-t-md border border-b-0 border-[#cfc9bc] bg-[#f3f0e8] px-2.5 py-0.5 text-[10px] text-[#55524b]">
        thomasgendron.md
      </div>
      <div className="grid flex-1 grid-cols-[26px_1fr] overflow-hidden rounded-r-lg rounded-bl-lg border border-[#cfc9bc] bg-[#faf9f6]">
        <div
          aria-hidden
          className="border-r border-[#e6e2d8] bg-[#f3f0e8] py-2.5 text-center text-[9px] leading-[1.9] text-[#9a958b]"
        >
          01
          <br />
          02
          <br />
          03
          <br />
          04
          <br />
          05
        </div>
        <div className="flex flex-col justify-between p-2.5">
          <div>
            <p className="text-[10px] text-[#858076]">--- {year} ---</p>
            <p className="mt-1.5 text-xl leading-none font-bold text-[#1c1b18]">
              <span className="font-normal text-[#9a958b]"># </span>
              {label}
              <span
                aria-hidden
                className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-[#00875a] align-[-2px]"
              />
            </p>
          </div>
          <div>
            <p className="text-[11px] leading-snug text-[#55524b]">
              <span className="text-[#9a958b]">&gt; </span>
              {subtitle}
            </p>
            {canOpen && (
              <p className="mt-1.5 flex items-center justify-between border-t border-dashed border-[#00875a]/40 pt-1 text-[10px] font-semibold text-[#00875a] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                <span>{openLabel}</span>
                <span>→</span>
              </p>
            )}
          </div>
        </div>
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
  },
  clean: {
    track: "h-1.5 rounded-full bg-c-border",
    fill: "rounded-full bg-c-accent",
    thumb: "size-4 rounded-full bg-c-fg ring-2 ring-c-bg shadow-sm",
    yearActive: "font-geist-m font-semibold text-c-fg",
    yearIdle: "font-geist-m text-c-muted hover:text-c-fg",
    labelIdle: "text-c-muted",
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
  },
  markdown: {
    track: "h-[2px] bg-[#dad5c9]",
    fill: "bg-[#00875a]",
    thumb: "size-3.5 rounded-[3px] bg-[#00875a] ring-2 ring-[#faf9f6]",
    yearActive: "font-geist-m font-bold text-[#00875a]",
    yearIdle: "font-geist-m text-[#858076] hover:text-[#1c1b18]",
    labelIdle: "text-[#858076]",
  },
};

export function EraDeckSwitcher({
  dict,
  surface,
  onHoverChange,
}: EraDeckSwitcherProps) {
  const { current, switchSkin } = useSkinSwitch();
  const reduceMotion = useReducedMotion();

  const currentIdx = Math.max(
    0,
    skinMeta.findIndex((s) => s.name === current),
  );
  // Navigation libre dans le deck sans changer de skin tant qu'on ne clique pas la carte de devant
  const [prevCurrent, setPrevCurrent] = useState<Skin>(current);
  const [previewIdx, setPreviewIdx] = useState<number>(currentIdx);
  if (prevCurrent !== current) {
    setPrevCurrent(current);
    setPreviewIdx(currentIdx);
  }

  const [draggingTrack, setDraggingTrack] = useState(false);
  const draggedCardRef = useRef(false);
  const railRef = useRef<HTMLDivElement | null>(null);

  const theme = SLIDER_THEME[surface];
  const previewSkin = skinMeta[previewIdx].name;

  function browseTo(idx: number) {
    const clamped = Math.max(0, Math.min(skinMeta.length - 1, idx));
    setPreviewIdx(clamped);
    onHoverChange?.(skinMeta[clamped].name);
  }

  function applyPreview() {
    if (previewSkin !== current) {
      switchSkin(previewSkin);
    }
  }

  function handleCardDragEnd(
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) {
    if (Math.abs(info.offset.x) > 8) {
      draggedCardRef.current = true;
      setTimeout(() => {
        draggedCardRef.current = false;
      }, 0);
    }
    if (info.offset.x < -38 || info.velocity.x < -260) {
      if (previewIdx < skinMeta.length - 1) browseTo(previewIdx + 1);
    } else if (info.offset.x > 38 || info.velocity.x > 260) {
      if (previewIdx > 0) browseTo(previewIdx - 1);
    }
  }

  function indexFromClientX(clientX: number): number {
    const rect = railRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return previewIdx;
    const ratio = Math.max(
      0,
      Math.min(1, (clientX - rect.left) / rect.width),
    );
    return Math.round(ratio * (skinMeta.length - 1));
  }

  function handleRailPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingTrack(true);
    browseTo(indexFromClientX(e.clientX));
  }

  function handleRailPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingTrack) return;
    const next = indexFromClientX(e.clientX);
    if (next !== previewIdx) {
      browseTo(next);
    }
  }

  function handleRailPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingTrack) return;
    setDraggingTrack(false);
    browseTo(indexFromClientX(e.clientX));
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowLeft" && previewIdx > 0) {
      e.preventDefault();
      browseTo(previewIdx - 1);
    } else if (e.key === "ArrowRight" && previewIdx < skinMeta.length - 1) {
      e.preventDefault();
      browseTo(previewIdx + 1);
    } else if (e.key === "Enter" && previewSkin !== current) {
      e.preventDefault();
      applyPreview();
    }
  }

  const pct = (previewIdx / (skinMeta.length - 1)) * 100;

  return (
    <div
      className="mt-3 space-y-2"
      onKeyDown={handleKeyDown}
      onMouseLeave={() => onHoverChange?.(null)}
      role="region"
      aria-label={dict.manifesto.pick}
    >
      {/* Deck de cartes swipeable (pleine largeur, 4 silhouettes singulières) */}
      <div className="relative flex h-[248px] w-full touch-pan-y items-center justify-center overflow-hidden select-none sm:h-[242px] xl:h-[260px]">
        {skinMeta.map((item, idx) => {
          const offset = idx - previewIdx;
          const abs = Math.abs(offset);
          const isFront = offset === 0;
          const canOpen = isFront && item.name !== current;
          const era = dict.skinEras[item.name];

          return (
            <motion.div
              key={item.name}
              style={{ zIndex: 20 - abs }}
              className={cn(
                "group absolute",
                CARD_SIZE[item.name],
                isFront
                  ? canOpen
                    ? "cursor-pointer active:cursor-grabbing"
                    : "cursor-grab active:cursor-grabbing"
                  : "cursor-pointer",
              )}
              initial={false}
              animate={
                reduceMotion
                  ? {
                      x: offset * 102,
                      scale: Math.max(0.84, 1 - abs * 0.08),
                      opacity: abs > 2 ? 0.35 : 1 - abs * 0.16,
                    }
                  : {
                      x: offset * 102,
                      y: abs * 6,
                      scale: Math.max(0.84, 1 - abs * 0.08),
                      rotate: offset * 4.5,
                      opacity: abs > 2 ? 0.35 : 1 - abs * 0.14,
                    }
              }
              whileHover={isFront && !reduceMotion ? { y: -4 } : undefined}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              drag={isFront ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.42}
              onDragEnd={isFront ? handleCardDragEnd : undefined}
              onClick={(e) => {
                if (e.detail > 0) e.currentTarget.blur();
                if (draggedCardRef.current) return;
                if (!isFront) {
                  browseTo(idx);
                } else if (canOpen) {
                  applyPreview();
                }
              }}
              onMouseEnter={() => onHoverChange?.(item.name)}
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
                isFront={isFront}
                canOpen={canOpen}
                openLabel={dict.manifesto.openStyle}
              />
            </motion.div>
          );
        })}
      </div>

      {/* Slider chronologique stylisé (1997 · 2018 · 2024 · 2026) */}
      <div>
        <div
          ref={railRef}
          role="slider"
          tabIndex={0}
          aria-label={dict.manifesto.pick}
          aria-valuemin={0}
          aria-valuemax={skinMeta.length - 1}
          aria-valuenow={previewIdx}
          aria-valuetext={`${dict.skinEras[previewSkin].year} ${dict.skins[previewSkin]}`}
          onPointerDown={handleRailPointerDown}
          onPointerMove={handleRailPointerMove}
          onPointerUp={handleRailPointerUp}
          onPointerCancel={() => setDraggingTrack(false)}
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
                  idx <= previewIdx ? "opacity-0" : "bg-current opacity-30",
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
            animate={{
              left: `calc(8px + (100% - 16px) * ${previewIdx / (skinMeta.length - 1)})`,
            }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 380, damping: 30 }
            }
          />
        </div>

        {/* Repères cliquables alignés pile sous les 4 crans du rail (0%, 33.3%, 66.7%, 100%) */}
        <div className="relative mt-1 h-9 w-full">
          {skinMeta.map((item, idx) => {
            const isSelected = idx === previewIdx;
            const era = dict.skinEras[item.name];
            const last = skinMeta.length - 1;
            const posStyle =
              idx === 0
                ? { left: "0px" }
                : idx === last
                  ? { right: "0px" }
                  : { left: `calc(8px + (100% - 16px) * ${idx / last})` };

            return (
              <button
                key={item.name}
                type="button"
                style={posStyle}
                onClick={() => browseTo(idx)}
                onMouseEnter={() => onHoverChange?.(item.name)}
                onFocus={() => onHoverChange?.(item.name)}
                aria-current={item.name === current ? "true" : undefined}
                className={cn(
                  "absolute top-0 flex flex-col rounded px-0.5 py-0.5 text-[11px] leading-tight whitespace-nowrap transition-colors",
                  idx === 0 && "items-start text-left",
                  idx > 0 &&
                    idx < last &&
                    "-translate-x-1/2 items-center text-center",
                  idx === last && "items-end text-right",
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
