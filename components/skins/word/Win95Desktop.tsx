"use client";

import { useEffect, useState } from "react";
import type { Dictionary, Locale } from "@/content/i18n";
import { useSkinSwitch } from "@/components/skins/SkinTransition";
import { cn } from "@/lib/cn";
import { Minesweeper } from "./Minesweeper";
import { Paint95 } from "./Paint95";
import { Calc95 } from "./Calc95";
import { W95Button, W95Window } from "./Win95UI";
import { useWordConcierge } from "./wordConcierge";
import {
  closeDesktopApp,
  focusDesktopApp,
  openDesktopApp,
  setDesktopWallpaper,
  setWordView,
  switchEraViaMultitask,
  useWordState,
  type DesktopApp,
  type DesktopWallpaper,
} from "./wordStore";

type IconId =
  | "word"
  | "riso"
  | "clean"
  | "markdown"
  | "recycle"
  | "minesweeper"
  | "paint"
  | "calc"
  | "readme";

const RECYCLE_ITEMS = [
  { name: "Portfolio v1", date: "14/06/2020", size: { fr: "842 Ko", en: "842 KB" } },
  { name: "Portfolio v2", date: "03/11/2021", size: { fr: "4,2 Mo", en: "4.2 MB" } },
  { name: "Portfolio v3", date: "22/04/2023", size: { fr: "18,6 Mo", en: "18.6 MB" } },
  { name: "Portfolio v4", date: "09/01/2025", size: { fr: "2,1 Mo", en: "2.1 MB" } },
] as const;

const WALLPAPERS: { id: DesktopWallpaper; fr: string; en: string }[] = [
  { id: "teal", fr: "Sarcelle (défaut)", en: "Teal (default)" },
  { id: "clouds", fr: "Nuages Windows 95", en: "Windows 95 Clouds" },
  { id: "bricks", fr: "Briques", en: "Bricks" },
  { id: "checker", fr: "Damier", en: "Checkerboard" },
];

function formatClock(): { time: string; date97: string } {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const mo = String(now.getMonth() + 1).padStart(2, "0");
  return { time: `${hh}:${mm}`, date97: `${dd}/${mo}/1997` };
}

/**
 * Bureau Windows 95 (#008080 ou papier peint choisi au clic droit) :
 * - 4 CV / époques (Word 97, Graphic, Vercel, .md)
 * - Corbeille fermée par défaut (Portfolio v1 à v4 sobres + BSOD sur « Vider »)
 * - Démineur, Paint 95, Calculatrice, Bloc-notes LISEZMOI.TXT, Propriétés d'affichage
 */
export function Win95Desktop({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const state = useWordState();
  const { switchSkin } = useSkinSwitch();
  const remark = useWordConcierge(locale);
  const [selectedIcon, setSelectedIcon] = useState<IconId | null>(null);
  const [startOpen, setStartOpen] = useState(false);
  const [deskMenu, setDeskMenu] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [clock, setClock] = useState({ time: "", date97: "" });
  const fr = locale === "fr";

  useEffect(() => {
    const html = document.documentElement;
    if (state.view === "word") {
      delete html.dataset.wordDesktop;
      return;
    }
    html.dataset.wordDesktop = state.view;
    window.scrollTo({ top: 0, behavior: "instant" });
    return () => {
      delete html.dataset.wordDesktop;
    };
  }, [state.view]);

  useEffect(() => {
    if (state.view !== "desktop") return;
    const sync = () => setClock(formatClock());
    const raf = window.requestAnimationFrame(sync);
    const id = window.setInterval(sync, 30_000);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearInterval(id);
    };
  }, [state.view]);

  // Ferme le menu Démarrer et le menu clic droit sur Échap
  useEffect(() => {
    if (!startOpen && !deskMenu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setStartOpen(false);
        setDeskMenu(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [startOpen, deskMenu]);

  // Sortir du BSOD sur une touche non-modificatrice
  useEffect(() => {
    if (state.view !== "bsod") return;
    const ignored = new Set(["Meta", "Control", "Alt", "Shift", "Tab"]);
    const onKey = (e: KeyboardEvent) => {
      if (ignored.has(e.key)) return;
      setWordView("desktop");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.view]);

  if (state.view === "word") return null;

  // Écran bleu BSOD Windows 95 caché (uniquement via « Vider la Corbeille »)
  if (state.view === "bsod") {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => setWordView("desktop")}
        className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#0000aa] px-6 font-mono text-[14px] leading-relaxed text-white select-none sm:text-[15px]"
      >
        <div className="max-w-xl space-y-5">
          <div className="text-center">
            <span className="bg-[#c0c0c0] px-3 py-0.5 font-bold text-[#0000aa]">
              Windows
            </span>
          </div>
          {fr ? (
            <>
              <p>
                Une erreur fatale 0E s&apos;est produite à 0028:C0011E36 dans le
                VXD VMM(01) + 00010E36. L&apos;application en cours va être
                terminée.
              </p>
              <ul className="list-disc space-y-1 pl-6">
                <li>
                  Appuyez sur une touche pour revenir sur le bureau Windows 95.
                </li>
                <li>
                  Toute tentative de suppression définitive des anciens
                  portfolios v1 à v4 est bloquée par le noyau.
                </li>
              </ul>
              <p className="pt-4 text-center">
                Appuyez sur une touche ou cliquez pour continuer{" "}
                <span className="animate-pulse">_</span>
              </p>
            </>
          ) : (
            <>
              <p>
                A fatal exception 0E has occurred at 0028:C0011E36 in VXD
                VMM(01) + 00010E36. The current application will be terminated.
              </p>
              <ul className="list-disc space-y-1 pl-6">
                <li>Press any key to return to the Windows 95 desktop.</li>
                <li>
                  Permanent deletion of archived portfolios v1 to v4 is blocked
                  by the kernel.
                </li>
              </ul>
              <p className="pt-4 text-center">
                Press any key or click to continue{" "}
                <span className="animate-pulse">_</span>
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  function openApp(app: DesktopApp) {
    setStartOpen(false);
    setDeskMenu(null);
    openDesktopApp(app);
    if (
      app === "minesweeper" ||
      app === "paint" ||
      app === "calc" ||
      app === "recycle" ||
      app === "readme"
    ) {
      remark(app);
    }
  }

  function activateIcon(id: IconId) {
    setStartOpen(false);
    setDeskMenu(null);
    if (id === "word") setWordView("word");
    else if (id === "riso") switchEraViaMultitask("riso", switchSkin);
    else if (id === "clean") switchEraViaMultitask("clean", switchSkin);
    else if (id === "markdown") switchEraViaMultitask("markdown", switchSkin);
    else openApp(id);
  }

  function handleIconPointer(
    e: React.PointerEvent<HTMLButtonElement>,
    id: IconId,
  ) {
    e.stopPropagation();
    setStartOpen(false);
    setDeskMenu(null);
    if (e.pointerType === "touch") {
      activateIcon(id);
    } else {
      setSelectedIcon(id);
    }
  }

  function handleDesktopContextMenu(e: React.MouseEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("[data-win95-window]")) return;
    e.preventDefault();
    setStartOpen(false);
    const maxW = typeof window !== "undefined" ? window.innerWidth : 1024;
    const maxH = typeof window !== "undefined" ? window.innerHeight : 768;
    setDeskMenu({
      x: Math.min(e.clientX, maxW - 180),
      y: Math.min(e.clientY, maxH - 110),
    });
  }

  function handleWallpaperChange(wp: DesktopWallpaper) {
    setDesktopWallpaper(wp);
    if (wp !== "teal") remark("wallpaper");
  }

  function triggerBsod() {
    setWordView("bsod");
    remark("bsod");
  }

  const iconSvgClass =
    "size-11 shrink-0 transition-transform duration-150 group-hover:scale-110 group-active:scale-95 sm:size-[52px]";

  const icons: {
    id: IconId;
    label: string;
    sub?: string;
    svg: React.ReactNode;
  }[] = [
    {
      id: "word",
      label: fr ? "CV_1997.doc" : "Resume_1997.doc",
      sub: dict.skins.word,
      svg: (
        <svg viewBox="0 0 36 36" aria-hidden="true" className={iconSvgClass}>
          <rect
            x="5"
            y="3"
            width="24"
            height="30"
            fill="#ffffff"
            stroke="#000000"
            strokeWidth="1.5"
          />
          <path
            d="M21 3 L29 11 L21 11 Z"
            fill="#c0c0c0"
            stroke="#000000"
            strokeWidth="1.2"
          />
          <rect x="8" y="13" width="18" height="14" fill="#000080" />
          <text
            x="17"
            y="24"
            textAnchor="middle"
            fill="#ffffff"
            fontFamily="Times New Roman, serif"
            fontWeight="bold"
            fontSize="13"
          >
            W
          </text>
        </svg>
      ),
    },
    {
      id: "riso",
      label: fr ? "CV_2018.riso" : "Resume_2018.riso",
      sub: dict.skins.riso,
      svg: (
        <svg viewBox="0 0 36 36" aria-hidden="true" className={iconSvgClass}>
          <rect
            x="3"
            y="4"
            width="30"
            height="28"
            fill="#f3ecdd"
            stroke="#000000"
            strokeWidth="1.5"
          />
          <circle cx="14" cy="18" r="7" fill="#ff4fa3" opacity="0.85" />
          <circle cx="22" cy="18" r="7" fill="#0078bf" opacity="0.85" />
        </svg>
      ),
    },
    {
      id: "clean",
      label: fr ? "CV_2024.tsx" : "Resume_2024.tsx",
      sub: dict.skins.clean,
      svg: (
        <svg viewBox="0 0 36 36" aria-hidden="true" className={iconSvgClass}>
          <rect
            x="3"
            y="4"
            width="30"
            height="28"
            fill="#0a0a0a"
            stroke="#ffffff"
            strokeWidth="1.2"
          />
          <polygon points="18,9 28,26 8,26" fill="#ffffff" />
        </svg>
      ),
    },
    {
      id: "markdown",
      label: fr ? "CV_2026.md" : "Resume_2026.md",
      sub: dict.skins.markdown,
      svg: (
        <svg viewBox="0 0 36 36" aria-hidden="true" className={iconSvgClass}>
          <rect
            x="4"
            y="3"
            width="28"
            height="30"
            fill="#faf9f6"
            stroke="#000000"
            strokeWidth="1.5"
          />
          <text
            x="18"
            y="22.5"
            textAnchor="middle"
            fill="#00875a"
            fontFamily="monospace"
            fontWeight="bold"
            fontSize="13"
          >
            .md
          </text>
        </svg>
      ),
    },
    {
      id: "recycle",
      label: fr ? "Corbeille" : "Recycle Bin",
      svg: (
        <svg viewBox="0 0 36 36" aria-hidden="true" className={iconSvgClass}>
          <path
            d="M8 10 L11 32 L25 32 L28 10 Z"
            fill="#d4d4d8"
            stroke="#000000"
            strokeWidth="1.5"
          />
          <ellipse
            cx="18"
            cy="10"
            rx="10"
            ry="3"
            fill="#e5e7eb"
            stroke="#000000"
            strokeWidth="1.3"
          />
          <circle cx="15" cy="9" r="2.8" fill="#ffffff" stroke="#666666" />
          <circle cx="21" cy="8" r="2.6" fill="#fef08a" stroke="#666666" />
          <path
            d="M13 15 L14 29 M18 15 L18 29 M23 15 L22 29"
            stroke="#71717a"
            strokeWidth="1.3"
          />
        </svg>
      ),
    },
    {
      id: "minesweeper",
      label: fr ? "Démineur" : "Minesweeper",
      svg: (
        <svg viewBox="0 0 36 36" aria-hidden="true" className={iconSvgClass}>
          <rect
            x="4"
            y="4"
            width="28"
            height="28"
            fill="#c0c0c0"
            stroke="#000000"
            strokeWidth="1.5"
          />
          <circle cx="18" cy="18" r="7" fill="#111111" />
          <path
            d="M18 7 V29 M7 18 H29 M11 11 L25 25 M25 11 L11 25"
            stroke="#111111"
            strokeWidth="2.2"
          />
          <circle cx="15.5" cy="15.5" r="2" fill="#ffffff" />
        </svg>
      ),
    },
    {
      id: "paint",
      label: "Paint",
      svg: (
        <svg viewBox="0 0 36 36" aria-hidden="true" className={iconSvgClass}>
          <rect
            x="5"
            y="6"
            width="26"
            height="24"
            fill="#ffffff"
            stroke="#000000"
            strokeWidth="1.5"
          />
          <circle cx="13" cy="14" r="3.5" fill="#ff0000" />
          <circle
            cx="21"
            cy="14"
            r="3.5"
            fill="#ffff00"
            stroke="#808000"
            strokeWidth="0.7"
          />
          <circle cx="17" cy="22" r="3.5" fill="#0000ff" />
          <path
            d="M23 26 L31 12"
            stroke="#804000"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
    {
      id: "calc",
      label: fr ? "Calculatrice" : "Calculator",
      svg: (
        <svg viewBox="0 0 36 36" aria-hidden="true" className={iconSvgClass}>
          <rect
            x="6"
            y="3"
            width="24"
            height="30"
            fill="#c0c0c0"
            stroke="#000000"
            strokeWidth="1.5"
          />
          <rect
            x="9"
            y="6"
            width="18"
            height="7"
            fill="#ffffff"
            stroke="#404040"
            strokeWidth="1"
          />
          <rect x="9" y="16" width="4" height="4" fill="#000080" />
          <rect x="16" y="16" width="4" height="4" fill="#000080" />
          <rect x="23" y="16" width="4" height="4" fill="#b91c1c" />
          <rect x="9" y="23" width="4" height="4" fill="#000080" />
          <rect x="16" y="23" width="4" height="4" fill="#000080" />
          <rect x="23" y="23" width="4" height="4" fill="#b91c1c" />
        </svg>
      ),
    },
    {
      id: "readme",
      label: fr ? "LISEZMOI.TXT" : "README.TXT",
      svg: (
        <svg viewBox="0 0 36 36" aria-hidden="true" className={iconSvgClass}>
          <rect
            x="5"
            y="4"
            width="26"
            height="29"
            fill="#ffffff"
            stroke="#000000"
            strokeWidth="1.5"
          />
          <rect
            x="5"
            y="4"
            width="26"
            height="6"
            fill="#008080"
            stroke="#000000"
            strokeWidth="1.2"
          />
          <path
            d="M9 15 H27 M9 20 H27 M9 25 H21"
            stroke="#404040"
            strokeWidth="1.5"
          />
        </svg>
      ),
    },
  ];

  const appLabels: Record<DesktopApp, string> = {
    recycle: fr ? "Corbeille" : "Recycle Bin",
    minesweeper: fr ? "Démineur" : "Minesweeper",
    paint: "Paint",
    calc: fr ? "Calculatrice" : "Calculator",
    readme: fr ? "LISEZMOI.TXT - Bloc-notes" : "README.TXT - Notepad",
    display: fr ? "Propriétés d'affichage" : "Display Properties",
  };

  const iconMap = new Map(icons.map((ic) => [ic.id, ic]));

  function renderIcon(id: IconId) {
    const icon = iconMap.get(id);
    if (!icon) return null;
    const isSelected = selectedIcon === icon.id;
    return (
      <button
        key={icon.id}
        type="button"
        title={fr ? "Double-cliquer pour ouvrir" : "Double-click to open"}
        onClick={(e) => e.stopPropagation()}
        onPointerUp={(e) => handleIconPointer(e, icon.id)}
        onDoubleClick={(e) => {
          e.stopPropagation();
          activateIcon(icon.id);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            activateIcon(icon.id);
          }
        }}
        className={cn(
          "group flex w-[98px] flex-col items-center gap-1.5 border border-dotted border-transparent px-1.5 py-2 text-center text-[12px] leading-tight text-white transition-colors duration-150 [text-shadow:1px_1px_0_rgba(0,0,0,0.85)] hover:border-white/55 hover:bg-[#000080]/30 sm:w-[114px] sm:text-[13px]",
          isSelected && "win95-icon-pop border-[#ffff00] bg-[#000080]/65",
        )}
      >
        {icon.svg}
        <span>{icon.label}</span>
        {icon.sub && (
          <span className="text-[10.5px] opacity-90 sm:text-[11px]">
            ({icon.sub})
          </span>
        )}
      </button>
    );
  }

  return (
    <div
      onClick={() => {
        setSelectedIcon(null);
        setStartOpen(false);
        setDeskMenu(null);
      }}
      onContextMenu={handleDesktopContextMenu}
      className={cn(
        "fixed inset-0 z-[70] flex flex-col overflow-hidden font-[Arial,Helvetica,sans-serif] text-[12px] text-black select-none",
        `win95-wall-${state.wallpaper}`,
      )}
    >
      {/* Zone bureau + fenêtres (toujours strictement au-dessus du dock) */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        {/* Icônes réparties sur les coins du bureau (dégage la pilule en bas au centre) */}
        <div className="relative size-full p-3 sm:p-5">
          {/* Haut gauche : les 4 CV d'époques */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 sm:top-5 sm:left-6 sm:gap-3">
            {renderIcon("word")}
            {renderIcon("riso")}
            {renderIcon("clean")}
            {renderIcon("markdown")}
          </div>

          {/* Haut droite : Démineur, Paint et Calculatrice regroupés */}
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 sm:top-5 sm:right-6 sm:gap-3">
            {renderIcon("minesweeper")}
            {renderIcon("paint")}
            {renderIcon("calc")}
          </div>

          {/* Bas gauche : LISEZMOI.TXT */}
          <div className="absolute bottom-[68px] left-2.5 sm:bottom-10 sm:left-6">
            {renderIcon("readme")}
          </div>

          {/* Bas droite : Corbeille seule */}
          <div className="absolute right-2.5 bottom-[68px] sm:right-6 sm:bottom-10">
            {renderIcon("recycle")}
          </div>
        </div>

      {/* Menu contextuel clic droit sur le Bureau */}
      {deskMenu && (
        <div
          role="menu"
          onClick={(e) => e.stopPropagation()}
          style={{ left: deskMenu.x, top: deskMenu.y }}
          className="w95-raised fixed z-50 w-[170px] p-0.5 shadow-[2px_2px_0_rgba(0,0,0,0.4)]"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => setDeskMenu(null)}
            className="block w-full px-2.5 py-1 text-left hover:bg-[#000080] hover:text-white"
          >
            {fr ? "Actualiser" : "Refresh"}
          </button>
          <div
            role="separator"
            className="my-1 border-t border-[#808080] border-b border-b-white"
          />
          <button
            type="button"
            role="menuitem"
            onClick={() => openApp("display")}
            className="block w-full px-2.5 py-1 text-left font-bold hover:bg-[#000080] hover:text-white"
          >
            {fr ? "Propriétés" : "Properties"}
          </button>
        </div>
      )}

      {/* Fenêtre Corbeille (grande sur mobile, flottante sur desktop) */}
      {state.openApps.includes("recycle") && (
        <W95Window
          title={appLabels.recycle}
          active={state.activeApp === "recycle"}
          onFocus={() => focusDesktopApp("recycle")}
          onClose={() => closeDesktopApp("recycle")}
          closeLabel={dict.projects.close}
          desktopClassName="sm:top-14 sm:left-36 sm:w-[440px]"
          footer={
            <div className="flex items-center justify-between border-t border-[#808080] px-2 pt-2 pb-1 text-[11.5px] text-[#333]">
              <span>
                {fr ? "4 objet(s) · 25,7 Mo" : "4 object(s) · 25.7 MB"}
              </span>
              <W95Button onClick={triggerBsod}>
                {fr ? "Vider la Corbeille" : "Empty Recycle Bin"}
              </W95Button>
            </div>
          }
        >
          <div className="w95-sunken m-1.5 bg-white">
            <table className="w-full border-collapse text-[13px] sm:text-[12px]">
              <thead>
                <tr className="bg-[#c0c0c0] text-left">
                  <th className="border border-[#fff_#808080_#808080_#fff] px-2.5 py-1 font-normal">
                    {fr ? "Nom" : "Name"}
                  </th>
                  <th className="border border-[#fff_#808080_#808080_#fff] px-2.5 py-1 font-normal">
                    {fr ? "Suppression" : "Deleted"}
                  </th>
                  <th className="border border-[#fff_#808080_#808080_#fff] px-2.5 py-1 font-normal">
                    {fr ? "Taille" : "Size"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {RECYCLE_ITEMS.map((item) => (
                  <tr
                    key={item.name}
                    className="hover:bg-[#000080] hover:text-white"
                  >
                    <td className="border-b border-black/5 px-2.5 py-2 sm:py-1.5">
                      📁 {item.name}
                    </td>
                    <td className="border-b border-black/5 px-2.5 py-2 sm:py-1.5">
                      {item.date}
                    </td>
                    <td className="border-b border-black/5 px-2.5 py-2 sm:py-1.5">
                      {item.size[locale]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </W95Window>
      )}

      {/* Fenêtre Démineur */}
      {state.openApps.includes("minesweeper") && (
        <W95Window
          title={appLabels.minesweeper}
          active={state.activeApp === "minesweeper"}
          onFocus={() => focusDesktopApp("minesweeper")}
          onClose={() => closeDesktopApp("minesweeper")}
          closeLabel={dict.projects.close}
          desktopClassName="sm:top-14 sm:right-20 sm:w-auto"
          bodyClassName="flex items-center justify-center"
        >
          <Minesweeper locale={locale} />
        </W95Window>
      )}

      {/* Fenêtre Paint 95 */}
      {state.openApps.includes("paint") && (
        <W95Window
          title={fr ? "Sans titre - Paint" : "untitled - Paint"}
          active={state.activeApp === "paint"}
          onFocus={() => focusDesktopApp("paint")}
          onClose={() => closeDesktopApp("paint")}
          closeLabel={dict.projects.close}
          desktopClassName="sm:top-16 sm:left-40 sm:w-auto"
          bodyClassName="flex flex-col"
        >
          <Paint95 locale={locale} />
        </W95Window>
      )}

      {/* Fenêtre Calculatrice 95 */}
      {state.openApps.includes("calc") && (
        <W95Window
          title={appLabels.calc}
          active={state.activeApp === "calc"}
          onFocus={() => focusDesktopApp("calc")}
          onClose={() => closeDesktopApp("calc")}
          closeLabel={dict.projects.close}
          desktopClassName="sm:top-20 sm:right-28 sm:w-auto"
          bodyClassName="flex items-center justify-center"
        >
          <Calc95 locale={locale} />
        </W95Window>
      )}

      {/* Fenêtre Propriétés d'affichage */}
      {state.openApps.includes("display") && (
        <W95Window
          title={appLabels.display}
          active={state.activeApp === "display"}
          onFocus={() => focusDesktopApp("display")}
          onClose={() => closeDesktopApp("display")}
          closeLabel={dict.projects.close}
          desktopClassName="sm:top-20 sm:left-56 sm:w-[340px]"
          footer={
            <div className="flex justify-end border-t border-[#808080] px-2 pt-2 pb-1">
              <W95Button
                primary
                onClick={() => closeDesktopApp("display")}
                className="px-5"
              >
                {dict.word.okButton}
              </W95Button>
            </div>
          }
        >
          <div className="p-3">
            {/* Mini écran CRT d'aperçu */}
            <div className="mx-auto mb-4 w-[180px]">
              <div className="w95-raised rounded-sm p-2">
                <div
                  className={cn(
                    "w95-sunken h-[100px] w-full",
                    `win95-wall-${state.wallpaper}`,
                  )}
                />
              </div>
              <div className="mx-auto h-3 w-12 bg-[#808080]" />
              <div className="w95-raised mx-auto h-2.5 w-24" />
            </div>

            <p className="mb-1.5 text-[12px] font-bold">
              {fr ? "Papier peint :" : "Wallpaper:"}
            </p>
            <div className="w95-sunken bg-white p-0.5">
              {WALLPAPERS.map((wp) => (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => handleWallpaperChange(wp.id)}
                  className={cn(
                    "block w-full px-2.5 py-2 text-left text-[13px] sm:py-1.5 sm:text-[12px]",
                    state.wallpaper === wp.id
                      ? "bg-[#000080] font-bold text-white"
                      : "text-black hover:bg-[#000080]/15",
                  )}
                >
                  {fr ? wp.fr : wp.en}
                </button>
              ))}
            </div>
          </div>
        </W95Window>
      )}

      {/* Fenêtre Bloc-notes LISEZMOI.TXT */}
      {state.openApps.includes("readme") && (
        <W95Window
          title={appLabels.readme}
          active={state.activeApp === "readme"}
          onFocus={() => focusDesktopApp("readme")}
          onClose={() => closeDesktopApp("readme")}
          closeLabel={dict.projects.close}
          desktopClassName="sm:top-20 sm:left-48 sm:w-[440px]"
          bodyClassName="flex flex-col"
        >
          <pre className="w95-sunken m-1.5 max-h-[280px] overflow-y-auto bg-white p-3 font-mono text-[12px] leading-relaxed whitespace-pre-wrap text-black sm:max-h-[300px] sm:text-[11.5px]">
            {fr
              ? `========================================
  PORTFOLIO v5.0 - NOTES DE VERSION
  Thomas Gendron (Edition 1997)
========================================

NOUVEAUTES DE LA v5.0 :
- Un seul contenu, quatre epoques au choix
  (1997 Word 97, 2018 Graphic, 2024 Vercel,
  2026 Pur .md).
- Les versions v1 a v4 ont ete deplacees
  dans la Corbeille. Ne pas vider.

ASTUCES DANS WORD 97 :
- F7     : Traduire les mots de 2026 en 1997
- Ctrl+S : Sauvegarde sur disquette 3,5" (A:)
- Regle  : Glisser le triangle de marge
- Photos : Ne surtout pas les deplacer

ASTUCES SUR LE BUREAU :
- Clic droit sur le fond -> Proprietes
- Demineur, Paint et Calculatrice inclus.

Merci de votre visite !`
              : `========================================
  PORTFOLIO v5.0 - RELEASE NOTES
  Thomas Gendron (1997 Edition)
========================================

WHAT'S NEW IN v5.0:
- One portfolio, four eras to switch between
  (1997 Word 97, 2018 Graphic, 2024 Vercel,
  2026 Plain .md).
- Versions v1 through v4 have been moved
  to the Recycle Bin. Do not empty.

WORD 97 SHORTCUTS:
- F7     : Translate 2026 jargon into 1997
- Ctrl+S : Save to 3.5" floppy disk (A:)
- Ruler  : Drag the left margin marker
- Photos : Whatever you do, do not drag them

DESKTOP EXTRAS:
- Right-click the wallpaper -> Properties
- Minesweeper, Paint and Calculator included.

Thanks for stopping by!`}
          </pre>
        </W95Window>
      )}

      {/* Menu Démarrer Windows 95 (ancré juste au-dessus du dock) */}
      {startOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          role="menu"
          className="w95-raised absolute bottom-1 left-1 z-40 flex w-[235px] shadow-[3px_3px_0_rgba(0,0,0,0.45)]"
        >
          <div
            aria-hidden="true"
            className="flex w-7 shrink-0 items-end justify-center bg-[#000080] py-2"
          >
            <span className="origin-center -rotate-90 font-bold tracking-wider whitespace-nowrap text-[#c0c0c0]">
              Windows <span className="font-normal text-white">95</span>
            </span>
          </div>
          <div className="flex-1 p-0.5 text-[12.5px]">
            <button
              type="button"
              role="menuitem"
              onClick={() => setWordView("word")}
              className="block w-full px-2.5 py-1.5 text-left font-bold hover:bg-[#000080] hover:text-white"
            >
              📄 Microsoft Word 97
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => openApp("minesweeper")}
              className="block w-full px-2.5 py-1.5 text-left hover:bg-[#000080] hover:text-white"
            >
              ✹ {fr ? "Démineur" : "Minesweeper"}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => openApp("paint")}
              className="block w-full px-2.5 py-1.5 text-left hover:bg-[#000080] hover:text-white"
            >
              🎨 Paint
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => openApp("calc")}
              className="block w-full px-2.5 py-1.5 text-left hover:bg-[#000080] hover:text-white"
            >
              🧮 {fr ? "Calculatrice" : "Calculator"}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => openApp("readme")}
              className="block w-full px-2.5 py-1.5 text-left hover:bg-[#000080] hover:text-white"
            >
              📝 {fr ? "Bloc-notes" : "Notepad"}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => openApp("recycle")}
              className="block w-full px-2.5 py-1.5 text-left hover:bg-[#000080] hover:text-white"
            >
              🗑️ {fr ? "Corbeille" : "Recycle Bin"}
            </button>
            <div
              role="separator"
              className="my-1 border-t border-[#808080] border-b border-b-white"
            />
            <button
              type="button"
              role="menuitem"
              onClick={() => openApp("display")}
              className="block w-full px-2.5 py-1.5 text-left hover:bg-[#000080] hover:text-white"
            >
              🖥️ {fr ? "Propriétés d'affichage" : "Display Properties"}
            </button>
          </div>
        </div>
      )}

      </div>

      {/* Barre des tâches Windows 95 agrandie (en flux flex : ne recouvre jamais les fenêtres) */}
      <div className="relative z-40 flex min-h-10 shrink-0 items-center justify-between gap-1.5 border-t-2 border-white bg-[#c0c0c0] px-1.5 pt-1 pb-[max(4px,env(safe-area-inset-bottom))] sm:min-h-11 sm:gap-2">
        <W95Button
          size="dock"
          active={startOpen}
          aria-expanded={startOpen}
          onClick={(e) => {
            e.stopPropagation();
            setDeskMenu(null);
            setStartOpen((o) => !o);
          }}
          className="shrink-0 px-2.5 text-[13px] font-bold sm:px-3"
        >
          <span
            aria-hidden="true"
            className="grid size-4 shrink-0 grid-cols-2 gap-[1.5px]"
          >
            <span className="bg-[#dc2626]" />
            <span className="bg-[#16a34a]" />
            <span className="bg-[#2563eb]" />
            <span className="bg-[#eab308]" />
          </span>
          {fr ? "Démarrer" : "Start"}
        </W95Button>

        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden sm:gap-1.5">
          <W95Button
            size="dock"
            onClick={() => setWordView("word")}
            className="min-w-0 max-w-[165px] flex-1 justify-start"
          >
            <span className="truncate">📄 Microsoft Word</span>
          </W95Button>

          {state.openApps.map((app) => (
            <W95Button
              key={app}
              size="dock"
              active={state.activeApp === app}
              onClick={(e) => {
                e.stopPropagation();
                focusDesktopApp(app);
              }}
              className="min-w-0 max-w-[165px] flex-1 justify-start"
            >
              <span className="truncate">{appLabels[app]}</span>
            </W95Button>
          ))}
        </div>

        <div
          title={clock.date97}
          className="flex h-8 shrink-0 items-center border border-[#808080_#fff_#fff_#808080] px-2 text-[12px] leading-none sm:px-2.5 sm:text-[12.5px]"
        >
          {clock.time}
        </div>
      </div>
    </div>
  );
}
