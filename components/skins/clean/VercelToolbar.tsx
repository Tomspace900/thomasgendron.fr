"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/content/i18n";
import { useConcierge } from "@/lib/concierge/ConciergeContext";
import { cn } from "@/lib/cn";
import {
  cleanCopy,
  PREVIEW_NOTES_COUNT,
  type CleanAccent,
  type CleanBeamLevel,
  type CleanContrastLevel,
  type CleanFontStyle,
} from "./copy";
import { markCleanBooted, pushCleanLog, useCleanLogs } from "./runtime";
import {
  BlueprintIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CommentIcon,
  TerminalIcon,
} from "./ui/icons";

type ActivePanel = "xray" | "tint" | "vitals" | null;

const ACCENT_SWATCH: Record<CleanAccent, string> = {
  blue: "#0070f3",
  cyan: "#06b6d4",
  violet: "#8b5cf6",
  emerald: "#10b981",
};

const BEAM_LEVELS: CleanBeamLevel[] = ["normal", "vivid", "max"];
const CONTRAST_LEVELS: CleanContrastLevel[] = ["normal", "high"];
const FONT_STYLES: CleanFontStyle[] = ["sans", "mono"];

const COMMIT_SHA =
  process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local";

function breakpointOf(w: number): string {
  if (w >= 1280) return "xl";
  if (w >= 1024) return "lg";
  if (w >= 768) return "md";
  if (w >= 640) return "sm";
  return "xs";
}

export function VercelToolbar({ locale }: { locale: Locale }) {
  const copy = cleanCopy[locale].toolbar;
  const conciergeCopy = cleanCopy[locale].concierge;
  const { announce } = useConcierge();
  const logs = useCleanLogs();

  const toolbarRef = useRef<HTMLDivElement>(null);

  // Fermée par défaut sur mobile (< 640px), ouverte sur desktop
  const [collapsed, setCollapsed] = useState(false);
  const [panel, setPanel] = useState<ActivePanel>(null);

  // États des modes
  const [xray, setXray] = useState(false);
  const [notes, setNotes] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [accent, setAccent] = useState<CleanAccent>("blue");
  const [beam, setBeam] = useState<CleanBeamLevel>("normal");
  const [contrast, setContrast] = useState<CleanContrastLevel>("normal");
  const [radius, setRadius] = useState(12);
  const [fontStyle, setFontStyle] = useState<CleanFontStyle>("sans");

  // Calques X-Ray (personnalisables sur desktop uniquement)
  const [layerSpecs, setLayerSpecs] = useState(true);
  const [layerTypo, setLayerTypo] = useState(true);
  const [layerBox, setLayerBox] = useState(true);
  const [layerGuides, setLayerGuides] = useState(true);

  // Télémétrie live
  const [viewport, setViewport] = useState("--");
  const [hoverDim, setHoverDim] = useState<string | null>(null);
  const [domMs, setDomMs] = useState<string>("--");
  const [lcpMs, setLcpMs] = useState<string>("--");
  const [clsVal, setClsVal] = useState<string>("0.000");

  // Références pour axes curseur X-Ray sans re-render React
  const axisXRef = useRef<HTMLDivElement>(null);
  const axisYRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const lastDimRef = useRef<string | null>(null);
  const trackingDim = panel === "xray";

  // Annonces Concierge uniques par session
  const announcedXray = useRef(false);
  const announcedNotes = useRef(false);

  // Clic en dehors ou touche Échap : ferme la pop-up active
  useEffect(() => {
    if (!panel) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!toolbarRef.current?.contains(e.target as Node)) {
        setPanel(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanel(null);
    };
    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [panel]);

  // Log initial unique + mesure Speed Insights réelle + repli par défaut sur mobile
  useEffect(() => {
    const updateVp = () => {
      setViewport(
        `${window.innerWidth}×${window.innerHeight} · ${breakpointOf(window.innerWidth)}`,
      );
    };

    const raf = window.requestAnimationFrame(() => {
      if (window.innerWidth < 640) {
        setCollapsed(true);
      }
      const nav = performance.getEntriesByType(
        "navigation",
      )[0] as PerformanceNavigationTiming | undefined;
      const ms = nav
        ? Math.max(1, Math.round(nav.domInteractive || nav.responseEnd))
        : 24;
      setDomMs(`${ms} ms`);
      markCleanBooted(ms);
      updateVp();
    });
    window.addEventListener("resize", updateVp);

    let lcpObserver: PerformanceObserver | null = null;
    let clsObserver: PerformanceObserver | null = null;
    let clsTotal = 0;

    if (typeof PerformanceObserver !== "undefined") {
      try {
        lcpObserver = new PerformanceObserver((list) => {
          const last = list.getEntries().at(-1);
          if (last) setLcpMs(`${Math.round(last.startTime)} ms`);
        });
        lcpObserver.observe({
          type: "largest-contentful-paint",
          buffered: true,
        });
      } catch {
        /* non supporté */
      }

      try {
        clsObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const shift = entry as PerformanceEntry & {
              value?: number;
              hadRecentInput?: boolean;
            };
            if (!shift.hadRecentInput && typeof shift.value === "number") {
              clsTotal += shift.value;
            }
          }
          setClsVal(clsTotal.toFixed(3));
        });
        clsObserver.observe({ type: "layout-shift", buffered: true });
      } catch {
        /* non supporté */
      }
    }

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateVp);
      lcpObserver?.disconnect();
      clsObserver?.disconnect();
    };
  }, []);

  // Synchronisation des attributs data-* sur <html> (uniquement quand actifs)
  useEffect(() => {
    const root = document.documentElement;
    if (xray) {
      root.dataset.xray = "true";
      root.dataset.xraySpecs = layerSpecs ? "on" : "off";
      root.dataset.xrayTypo = layerTypo ? "on" : "off";
      root.dataset.xrayBox = layerBox ? "on" : "off";
    } else {
      delete root.dataset.xray;
      delete root.dataset.xraySpecs;
      delete root.dataset.xrayTypo;
      delete root.dataset.xrayBox;
    }

    if (notes) root.dataset.cleanNotes = "true";
    else delete root.dataset.cleanNotes;

    if (accent === "blue") delete root.dataset.cleanAccent;
    else root.dataset.cleanAccent = accent;

    if (beam === "normal") delete root.dataset.cleanBeam;
    else root.dataset.cleanBeam = beam;

    if (radius === 12) root.style.removeProperty("--c-radius");
    else root.style.setProperty("--c-radius", `${radius}px`);

    if (fontStyle === "sans") delete root.dataset.cleanFont;
    else root.dataset.cleanFont = fontStyle;

    if (contrast === "high") root.dataset.cleanContrast = "high";
    else delete root.dataset.cleanContrast;
  }, [
    xray,
    layerSpecs,
    layerTypo,
    layerBox,
    notes,
    accent,
    beam,
    contrast,
    radius,
    fontStyle,
  ]);

  useEffect(() => {
    return () => {
      const root = document.documentElement;
      delete root.dataset.xray;
      delete root.dataset.xraySpecs;
      delete root.dataset.xrayTypo;
      delete root.dataset.xrayBox;
      delete root.dataset.cleanNotes;
      delete root.dataset.cleanAccent;
      delete root.dataset.cleanBeam;
      delete root.dataset.cleanFont;
      delete root.dataset.cleanContrast;
      root.style.removeProperty("--c-radius");
    };
  }, []);

  // Axes curseur temps réel sur desktop quand X-Ray est actif
  useEffect(() => {
    if (!xray) return;

    const hideGuides = () => {
      if (axisXRef.current) axisXRef.current.style.display = "none";
      if (axisYRef.current) axisYRef.current.style.display = "none";
      if (pillRef.current) pillRef.current.style.display = "none";
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (layerGuides && axisXRef.current && axisYRef.current) {
        axisXRef.current.style.display = "block";
        axisYRef.current.style.display = "block";
        axisXRef.current.style.top = `${e.clientY}px`;
        axisYRef.current.style.left = `${e.clientX}px`;
      }

      const target = (e.target as Element | null)?.closest?.(
        "#stage [data-spec]",
      ) as HTMLElement | null;
      const nextDim = target
        ? (() => {
            const r = target.getBoundingClientRect();
            return `${Math.round(r.width)} × ${Math.round(r.height)} px`;
          })()
        : null;

      if (trackingDim && lastDimRef.current !== nextDim) {
        lastDimRef.current = nextDim;
        setHoverDim(nextDim);
      }

      if (pillRef.current) {
        pillRef.current.textContent =
          nextDim ?? `x:${Math.round(e.clientX)} · y:${Math.round(e.clientY)}`;
        pillRef.current.style.left = `${Math.min(window.innerWidth - 130, e.clientX + 12)}px`;
        pillRef.current.style.top = `${Math.min(
          window.innerHeight - 28,
          Math.max(64, e.clientY + 12),
        )}px`;
        pillRef.current.style.display = "block";
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", hideGuides);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", hideGuides);
    };
  }, [xray, layerGuides, trackingDim]);

  const toggleXray = () => {
    const next = !xray;
    setXray(next);
    pushCleanLog("XRAY", next ? "blueprint -> on" : "blueprint -> off", "accent");
    if (next) {
      // Sur mobile (< 640px), X-Ray est un pur ON/OFF sans pop-up de configuration
      if (window.innerWidth >= 640) {
        setPanel("xray");
      } else {
        setPanel(null);
      }
      if (!announcedXray.current) {
        announcedXray.current = true;
        announce("skin", conciergeCopy.xrayOpen);
      }
    } else {
      if (panel === "xray") setPanel(null);
      lastDimRef.current = null;
      setHoverDim(null);
    }
  };

  const toggleNotes = () => {
    const next = !notes;
    setNotes(next);
    pushCleanLog(
      "NOTES",
      next ? `comments -> on (${PREVIEW_NOTES_COUNT})` : "comments -> off",
      "accent",
    );
    if (next && !announcedNotes.current) {
      announcedNotes.current = true;
      announce("skin", conciergeCopy.notesOpen);
    }
  };

  const toggleLogs = () => {
    const next = !showLogs;
    setShowLogs(next);
    pushCleanLog("LOGS", next ? "hud -> on" : "hud -> off", "info");
  };

  const togglePanel = (target: Exclude<ActivePanel, null>) => {
    const next = panel === target ? null : target;
    setPanel(next);
    if (next) pushCleanLog("TOOLBAR", `open ${target}`, "info");
  };

  return (
    <div data-preview-hide>
      {/* Règle supérieure & axes curseur X-Ray (desktop uniquement, masqués jusqu'au 1er mouvement) */}
      {xray && layerGuides && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[60] hidden sm:block"
        >
          <div className="c-xray-ruler" />
          <div
            ref={axisXRef}
            style={{ display: "none" }}
            className="fixed inset-x-0 h-px border-t border-dotted border-[#0070f3]/50"
          />
          <div
            ref={axisYRef}
            style={{ display: "none" }}
            className="fixed inset-y-0 w-px border-l border-dotted border-[#0070f3]/50"
          />
          <div
            ref={pillRef}
            style={{ display: "none" }}
            className="fixed z-[62] rounded bg-[#0070f3] px-1.5 py-0.5 font-geist-m text-[10px] whitespace-nowrap text-white shadow-lg"
          />
        </div>
      )}

      {/* Edge Runtime Logs en surimpression minimaliste (HUD non-bloquant en bas à gauche) */}
      {showLogs && (
        <aside
          aria-label={copy.logsTitle}
          className="pointer-events-none fixed bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] left-3 z-[240] w-[min(340px,calc(100vw-72px))] min-[1120px]:bottom-4 min-[1120px]:left-4"
        >
          <div
            className="flex flex-col-reverse gap-1 font-geist-m text-[10.5px] leading-4"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, #000 28%, #000 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, #000 28%, #000 100%)",
            }}
          >
            {logs.length === 0 ? (
              <div className="w-fit rounded-md border border-c-border/70 bg-c-bg/70 px-2 py-1 text-c-muted backdrop-blur-md">
                {copy.logsEmpty}
              </div>
            ) : (
              logs.slice(0, 7).map((entry) => (
                <div
                  key={entry.id}
                  className="flex w-fit max-w-full items-baseline gap-2 rounded-md border border-c-border/70 bg-c-bg/72 px-2 py-1 backdrop-blur-md"
                >
                  <span className="shrink-0 text-[var(--c-subtle)]">
                    {entry.time}
                  </span>
                  <span
                    className={cn(
                      "shrink-0 font-semibold",
                      entry.tone === "ok"
                        ? "text-[var(--c-ok)]"
                        : entry.tone === "accent"
                          ? "text-c-accent"
                          : "text-c-muted",
                    )}
                  >
                    {entry.tag}
                  </span>
                  <span className="min-w-0 truncate text-c-fg">
                    {entry.message}
                  </span>
                </div>
              ))
            )}
          </div>
        </aside>
      )}

      {/* Vercel Preview Toolbar flottante tout en bas à droite :
          - < 1120px : capsule verticale posée tout en bas à droite (zéro collision
            avec la pilule centrale 2024), pop-ups alignées à gauche, flèche haut/bas.
          - >= 1120px : pilule horizontale tout en bas à droite, pop-ups au-dessus,
            flèche gauche/droite. */}
      <div
        ref={toolbarRef}
        className="fixed right-3 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-[250] flex flex-row-reverse items-end gap-2 min-[1120px]:right-4 min-[1120px]:bottom-4 min-[1120px]:flex-col"
      >
        {/* Capsule flottante */}
        <div className="flex flex-col items-center gap-0.5 rounded-full border border-[#2e2e2e] bg-[#111111]/95 p-1 text-white shadow-2xl backdrop-blur-xl min-[1120px]:flex-row">
          {collapsed ? (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label={copy.expand}
              title={copy.expand}
              className="flex flex-col items-center justify-center gap-1 rounded-full px-2 py-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white min-[1120px]:flex-row min-[1120px]:gap-1.5 min-[1120px]:px-2.5 min-[1120px]:py-1.5"
            >
              <span aria-hidden className="relative flex size-2">
                <span
                  className="c-pulse-dot absolute inline-flex size-full rounded-full"
                  style={{ background: ACCENT_SWATCH[accent] }}
                />
                <span
                  className="relative inline-flex size-2 rounded-full"
                  style={{ background: ACCENT_SWATCH[accent] }}
                />
              </span>
              <ChevronUpIcon size={13} className="min-[1120px]:hidden" />
              <ChevronLeftIcon size={13} className="hidden min-[1120px]:block" />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={toggleXray}
                aria-pressed={xray}
                aria-label={copy.xray}
                title={copy.xray}
                className={cn(
                  "flex size-8 items-center justify-center gap-1.5 rounded-full font-geist-m text-[11px] transition-colors min-[1120px]:h-7 min-[1120px]:w-auto min-[1120px]:px-2.5",
                  xray
                    ? "bg-[#0070f3] text-white"
                    : "text-white/85 hover:bg-white/10 hover:text-white",
                )}
              >
                <BlueprintIcon size={14} className="shrink-0" />
                <span className="hidden min-[1120px]:inline">{copy.xray}</span>
              </button>

              <button
                type="button"
                onClick={toggleNotes}
                aria-pressed={notes}
                aria-label={copy.notes}
                title={copy.notes}
                className={cn(
                  "relative flex size-8 items-center justify-center gap-1.5 rounded-full font-geist-m text-[11px] transition-colors min-[1120px]:h-7 min-[1120px]:w-auto min-[1120px]:px-2.5",
                  notes
                    ? "bg-[#0070f3] text-white"
                    : "text-white/85 hover:bg-white/10 hover:text-white",
                )}
              >
                <CommentIcon size={14} className="shrink-0" />
                <span className="hidden min-[1120px]:inline">{copy.notes}</span>
                <span className="absolute -top-0.5 -right-0.5 grid size-3.5 place-items-center rounded-full bg-white/20 text-[9px] min-[1120px]:static min-[1120px]:inline min-[1120px]:size-auto min-[1120px]:bg-white/15 min-[1120px]:px-1.5 min-[1120px]:text-[10px]">
                  {PREVIEW_NOTES_COUNT}
                </span>
              </button>

              <button
                type="button"
                onClick={() => togglePanel("tint")}
                aria-expanded={panel === "tint"}
                aria-label={copy.tint}
                title={copy.tint}
                className={cn(
                  "flex size-8 items-center justify-center gap-1.5 rounded-full font-geist-m text-[11px] transition-colors min-[1120px]:h-7 min-[1120px]:w-auto min-[1120px]:px-2.5",
                  panel === "tint"
                    ? "bg-white/15 text-white"
                    : "text-white/85 hover:bg-white/10 hover:text-white",
                )}
              >
                <span
                  aria-hidden
                  className="size-3 shrink-0 rounded-full ring-2 ring-white/25"
                  style={{ background: ACCENT_SWATCH[accent] }}
                />
                <span className="hidden min-[1120px]:inline">{copy.tint}</span>
              </button>

              <button
                type="button"
                onClick={toggleLogs}
                aria-pressed={showLogs}
                aria-label={copy.logs}
                title={copy.logs}
                className={cn(
                  "flex size-8 items-center justify-center gap-1.5 rounded-full font-geist-m text-[11px] transition-colors min-[1120px]:h-7 min-[1120px]:w-auto min-[1120px]:px-2.5",
                  showLogs
                    ? "bg-[#0070f3] text-white"
                    : "text-white/85 hover:bg-white/10 hover:text-white",
                )}
              >
                <TerminalIcon size={14} className="shrink-0" />
                <span className="hidden min-[1120px]:inline">{copy.logs}</span>
              </button>

              <button
                type="button"
                onClick={() => togglePanel("vitals")}
                aria-expanded={panel === "vitals"}
                aria-label={copy.vitalsTitle}
                title={copy.vitalsTitle}
                className={cn(
                  "flex size-8 items-center justify-center gap-1 rounded-full font-geist-m text-[10px] transition-colors min-[1120px]:h-7 min-[1120px]:w-auto min-[1120px]:gap-1.5 min-[1120px]:px-2.5 min-[1120px]:text-[11px]",
                  panel === "vitals"
                    ? "bg-white/15 text-white"
                    : "text-white/85 hover:bg-white/10 hover:text-white",
                )}
              >
                <span className="hidden size-1.5 rounded-full bg-emerald-400 min-[1120px]:inline-block" />
                <span className="text-emerald-400 min-[1120px]:text-current">
                  100
                </span>
              </button>

              <span
                aria-hidden
                className="my-0.5 h-px w-4 bg-white/15 min-[1120px]:mx-0.5 min-[1120px]:my-0 min-[1120px]:h-3.5 min-[1120px]:w-px"
              />

              <button
                type="button"
                onClick={() => {
                  setPanel(null);
                  setCollapsed(true);
                }}
                aria-label={copy.collapse}
                title={copy.collapse}
                className="grid size-8 place-items-center rounded-full text-white/55 transition-colors hover:bg-white/10 hover:text-white min-[1120px]:size-7"
              >
                <ChevronDownIcon size={14} className="min-[1120px]:hidden" />
                <ChevronRightIcon
                  size={14}
                  className="hidden min-[1120px]:block"
                />
              </button>
            </>
          )}
        </div>

        {/* Pop-up 1 : Config X-Ray (desktop >= 640px uniquement, sur mobile X-Ray est un pur ON/OFF) */}
        {!collapsed && panel === "xray" && (
          <div className="mb-16 hidden w-[300px] rounded-xl border border-[#2c2c2c] bg-[#0f0f0f]/95 p-3.5 text-xs text-[#ededed] shadow-2xl backdrop-blur-xl sm:block min-[1120px]:order-first min-[1120px]:mb-0">
            <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
              <span className="flex items-center gap-1.5 font-semibold">
                <span className="size-2 rounded-full bg-[#0070f3]" />
                {copy.xrayTitle}
              </span>
              <span className="font-geist-m text-[10px] text-blue-400">
                {viewport}
              </span>
            </div>
            <div className="mb-2.5 flex items-center justify-between gap-2 text-[11px]">
              <span className="text-white/55">{copy.xrayHoverLabel}</span>
              <span className="font-geist-m text-emerald-400">
                {hoverDim ?? copy.xrayHoverIdle}
              </span>
            </div>
            <div className="space-y-1.5 border-t border-white/10 pt-2.5 font-geist-m text-[11px]">
              <label className="flex items-center justify-between">
                <span className="text-white/80">{copy.layerSpecs}</span>
                <input
                  type="checkbox"
                  checked={layerSpecs}
                  onChange={(e) => setLayerSpecs(e.target.checked)}
                  className="accent-[#0070f3]"
                />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-white/80">{copy.layerTypo}</span>
                <input
                  type="checkbox"
                  checked={layerTypo}
                  onChange={(e) => setLayerTypo(e.target.checked)}
                  className="accent-[#0070f3]"
                />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-white/80">{copy.layerBox}</span>
                <input
                  type="checkbox"
                  checked={layerBox}
                  onChange={(e) => setLayerBox(e.target.checked)}
                  className="accent-[#0070f3]"
                />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-white/80">{copy.layerGuides}</span>
                <input
                  type="checkbox"
                  checked={layerGuides}
                  onChange={(e) => setLayerGuides(e.target.checked)}
                  className="accent-[#0070f3]"
                />
              </label>
            </div>
          </div>
        )}

        {/* Pop-up 2 : Teinte & Style (sur < 1120px, mb-16 dégage entièrement la pilule multitâche) */}
        {!collapsed && panel === "tint" && (
          <div className="mb-16 w-[min(276px,calc(100vw-72px))] rounded-xl border border-[#2c2c2c] bg-[#0f0f0f]/95 p-3.5 text-xs text-[#ededed] shadow-2xl backdrop-blur-xl min-[1120px]:order-first min-[1120px]:mb-0 min-[1120px]:w-[296px]">
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-semibold">{copy.tintTitle}</span>
              <span
                aria-hidden
                className="size-2 rounded-full"
                style={{ background: ACCENT_SWATCH[accent] }}
              />
            </div>

            <div className="space-y-3">
              <div>
                <p className="mb-2 font-geist-m text-[11px] text-white/60">
                  {copy.tintAccent}
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {(Object.keys(ACCENT_SWATCH) as CleanAccent[]).map((key) => {
                    const active = accent === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setAccent(key);
                          pushCleanLog("TINT", `accent -> ${key}`, "accent");
                        }}
                        className={cn(
                          "flex flex-col items-center gap-1.5 rounded-lg border py-2 font-geist-m text-[10px] transition-colors",
                          active
                            ? "border-white/50 bg-white/12 text-white"
                            : "border-white/10 text-white/60 hover:border-white/25 hover:text-white",
                        )}
                      >
                        <span
                          aria-hidden
                          className="size-3.5 rounded-full"
                          style={{ background: ACCENT_SWATCH[key] }}
                        />
                        {copy.accents[key]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-white/10 pt-2.5">
                <p className="mb-1.5 font-geist-m text-[11px] text-white/60">
                  {copy.tintBeam}
                </p>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-white/5 p-0.5 font-geist-m text-[10.5px]">
                  {BEAM_LEVELS.map((level) => {
                    const active = beam === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setBeam(level);
                          pushCleanLog("TINT", `beam -> ${level}`, "accent");
                        }}
                        className={cn(
                          "rounded-md py-1 transition-colors",
                          active
                            ? "bg-white/18 text-white"
                            : "text-white/55 hover:text-white",
                        )}
                      >
                        {copy.beamLevels[level]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-white/10 pt-2.5">
                <p className="mb-1.5 font-geist-m text-[11px] text-white/60">
                  {copy.tintContrast}
                </p>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-white/5 p-0.5 font-geist-m text-[10.5px]">
                  {CONTRAST_LEVELS.map((level) => {
                    const active = contrast === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setContrast(level);
                          pushCleanLog("STYLE", `contrast -> ${level}`, "accent");
                        }}
                        className={cn(
                          "rounded-md py-1 transition-colors",
                          active
                            ? "bg-white/18 text-white"
                            : "text-white/55 hover:text-white",
                        )}
                      >
                        {copy.contrastLevels[level]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-white/10 pt-2.5">
                <div className="mb-1.5 flex items-center justify-between font-geist-m text-[11px]">
                  <label htmlFor="clean-radius-slider" className="text-white/60">
                    {copy.tintRadius}
                  </label>
                  <span className="text-white/85 tabular-nums">{radius}px</span>
                </div>
                <input
                  id="clean-radius-slider"
                  type="range"
                  min={0}
                  max={28}
                  step={2}
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  onPointerUp={() =>
                    pushCleanLog("STYLE", `radius -> ${radius}px`, "info")
                  }
                  className="w-full accent-[#0070f3]"
                />
              </div>

              <div className="border-t border-white/10 pt-2.5">
                <p className="mb-1.5 font-geist-m text-[11px] text-white/60">
                  {copy.tintFont}
                </p>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-white/5 p-0.5 font-geist-m text-[10.5px]">
                  {FONT_STYLES.map((style) => {
                    const active = fontStyle === style;
                    return (
                      <button
                        key={style}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setFontStyle(style);
                          pushCleanLog("STYLE", `font -> ${style}`, "info");
                        }}
                        className={cn(
                          "rounded-md py-1 transition-colors",
                          active
                            ? "bg-white/18 text-white"
                            : "text-white/55 hover:text-white",
                        )}
                      >
                        {copy.fontStyles[style]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Pop-up 3 : Speed Insights & Deploy live */}
        {!collapsed && panel === "vitals" && (
          <div className="mb-16 w-[min(276px,calc(100vw-72px))] rounded-xl border border-[#2c2c2c] bg-[#0f0f0f]/95 p-3.5 text-xs text-[#ededed] shadow-2xl backdrop-blur-xl min-[1120px]:order-first min-[1120px]:mb-0 min-[1120px]:w-[300px]">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div>
                <p className="font-semibold">{copy.vitalsTitle}</p>
                <p className="font-geist-m text-[10px] text-white/50">
                  {copy.vitalsRuntime}
                </p>
              </div>
              <div className="relative grid size-10 place-items-center">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 36 36"
                  className="size-10 -rotate-90"
                >
                  <circle
                    cx="18"
                    cy="18"
                    r="15"
                    fill="none"
                    stroke="rgba(16,185,129,0.2)"
                    strokeWidth="3"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="15"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3"
                    strokeDasharray="94.2"
                    strokeDashoffset="0"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute font-geist-m text-[11px] font-bold text-emerald-400">
                  100
                </span>
              </div>
            </div>
            <dl className="mt-2.5 grid grid-cols-2 gap-2 font-geist-m text-[11px]">
              <div className="rounded-lg bg-white/5 p-2">
                <dt className="text-[10px] text-white/55">{copy.vitalsDom}</dt>
                <dd className="mt-0.5 text-emerald-400">{domMs}</dd>
              </div>
              <div className="rounded-lg bg-white/5 p-2">
                <dt className="text-[10px] text-white/55">{copy.vitalsLcp}</dt>
                <dd className="mt-0.5 text-emerald-400">{lcpMs}</dd>
              </div>
              <div className="rounded-lg bg-white/5 p-2">
                <dt className="text-[10px] text-white/55">{copy.vitalsCls}</dt>
                <dd className="mt-0.5 text-emerald-400">{clsVal}</dd>
              </div>
              <div className="rounded-lg bg-white/5 p-2">
                <dt className="text-[10px] text-white/55">
                  {copy.vitalsCommit}
                </dt>
                <dd className="mt-0.5 text-white">{COMMIT_SHA}</dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
