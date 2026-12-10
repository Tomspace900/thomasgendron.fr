"use client";

import { useEffect, useRef, useState } from "react";
import { LocaleSwitcher } from "./Switchers";
import type { HeaderProps } from "../types";
import { cn } from "@/lib/cn";
import { W95Button, WinGlyph } from "./Win95UI";
import { useWordConcierge } from "./wordConcierge";
import {
  buildAll1997Replacements,
  countRemainingMainAnachronisms,
} from "./dictionary1997";
import {
  getDocTitle,
  getWordState,
  openFloppySave,
  replaceAllWords,
  resetDocument,
  resetWrapPanic,
  setContextMenu,
  setWordArt,
  setWordFont,
  setWordModal,
  setWordView,
  setWordZoom,
  syncWordLocale,
  toggleHighlightMode,
  toggleShowMarks,
  toggleShowRuler,
  toggleWideSheet,
  toggleWordStyle,
  undoAll1997,
  useWordState,
  type WordArtPreset,
  type WordFont,
  type WordZoom,
} from "./wordStore";

type MenuId = "file" | "edit" | "view" | "insert" | "format" | "tools" | "help";

type MenuEntry =
  | { sep: true }
  | {
      label: string;
      shortcut?: string;
      checked?: boolean;
      onSelect: () => void;
    };

const MENU_ORDER: MenuId[] = [
  "file",
  "edit",
  "view",
  "insert",
  "format",
  "tools",
  "help",
];

/**
 * Fenêtre Word 97 : barre de titre Win95 interactive ([_] [□] [✕]),
 * vraie barre de menus déroulants et barre d'outils homogène W95Button.
 */
export function Header({ dict, locale }: HeaderProps) {
  const state = useWordState();
  const remark = useWordConcierge(locale);
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [rovingIdx, setRovingIdx] = useState(0);
  const menubarRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const hoverSwitchedAtRef = useRef(0);
  const fr = locale === "fr";

  useEffect(() => {
    syncWordLocale(locale);
  }, [locale]);

  // Charge Comic Neue à la demande pour un rendu fidèle sur mobile (iOS/Android)
  useEffect(() => {
    if (state.font !== "comic") return;
    const id = "word97-comic-neue";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Comic+Neue:ital,wght@0,400;0,700;1,400;1,700&display=swap";
    document.head.appendChild(link);
  }, [state.font]);

  // Ferme les menus déroulants au clic extérieur ou Échap
  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!menubarRef.current?.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        triggerRefs.current[rovingIdx]?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu, rovingIdx]);

  // Raccourcis clavier Word 97 : F7, Ctrl+S, Ctrl+P, Ctrl+Z
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const cur = getWordState();
      if (cur.view !== "word") return;
      if (cur.modal !== null) return;
      if (e.key === "F7") {
        e.preventDefault();
        setWordModal("f7");
        return;
      }
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        openFloppySave();
        remark("floppySave");
        return;
      }
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setWordModal("print");
        return;
      }
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        if (cur.wrapPanic) {
          e.preventDefault();
          resetWrapPanic(false);
        } else if (
          Object.keys(cur.replacements).length > 0 ||
          cur.grammarFixed
        ) {
          e.preventDefault();
          undoAll1997();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [remark]);

  if (state.view !== "word") return null;

  const remaining = countRemainingMainAnachronisms(
    locale,
    state.replacements,
    state.ignored,
  );
  const has1997Changes =
    Object.keys(state.replacements).length > 0 || state.grammarFixed;

  const docTitle = getDocTitle(locale, state.saveStep);

  function handleFontChange(font: WordFont) {
    setWordFont(font);
    if (font === "comic") remark("comic");
  }

  function handleTranslateAll() {
    replaceAllWords(buildAll1997Replacements(locale));
    remark("translate1997");
  }

  function handleFloppySave() {
    openFloppySave();
    remark("floppySave");
  }

  function handleOpenDesktop() {
    setWordView("desktop");
    remark("desktop");
  }

  function runAndClose(fn: () => void) {
    setOpenMenu(null);
    setContextMenu(null);
    fn();
  }

  const menuItems: Record<MenuId, MenuEntry[]> = {
    file: [
      {
        label: fr ? "Enregistrer" : "Save",
        shortcut: "Ctrl+S",
        onSelect: () => runAndClose(handleFloppySave),
      },
      {
        label: fr ? "Enregistrer sous…" : "Save As…",
        onSelect: () => runAndClose(() => setWordModal("saveAs")),
      },
      { sep: true },
      {
        label: fr ? "Imprimer…" : "Print…",
        shortcut: "Ctrl+P",
        onSelect: () => runAndClose(() => setWordModal("print")),
      },
      { sep: true },
      {
        label: fr ? "Quitter" : "Exit",
        shortcut: "Alt+F4",
        onSelect: () => runAndClose(handleOpenDesktop),
      },
    ],
    edit: [
      {
        label: fr ? "Annuler (revenir en 2026)" : "Undo (back to 2026)",
        shortcut: "Ctrl+Z",
        onSelect: () => runAndClose(undoAll1997),
      },
      {
        label: fr ? "Tout traduire en 1997" : "Translate all to 1997",
        onSelect: () => runAndClose(handleTranslateAll),
      },
    ],
    view: [
      {
        label: fr ? "Caractères invisibles (¶)" : "Formatting marks (¶)",
        checked: state.showMarks,
        onSelect: () => runAndClose(toggleShowMarks),
      },
      {
        label: fr ? "Règle" : "Ruler",
        checked: state.showRuler,
        onSelect: () => runAndClose(toggleShowRuler),
      },
      { sep: true },
      ...([90, 100, 112] as WordZoom[]).map((z) => ({
        label: fr ? `Zoom ${z} %` : `Zoom ${z}%`,
        checked: state.zoom === z,
        onSelect: () => runAndClose(() => setWordZoom(z)),
      })),
    ],
    insert: (
      [
        ["rainbow", fr ? "WordArt : Arc-en-ciel 97" : "WordArt: Rainbow 97"],
        ["chrome", fr ? "WordArt : Chrome 3D Bleu" : "WordArt: 3D Blue Chrome"],
        ["fire", fr ? "WordArt : Flamme Italique" : "WordArt: Italic Flame"],
        ["gold", fr ? "WordArt : Or Métallique" : "WordArt: Metallic Gold"],
      ] as [WordArtPreset, string][]
    ).map(([preset, label]) => ({
      label,
      checked: state.wordArt === preset,
      onSelect: () => runAndClose(() => setWordArt(preset)),
    })),
    format: [
      ...(
        [
          ["times", "Times New Roman"],
          ["arial", "Arial"],
          ["courier", "Courier New"],
          ["comic", "Comic Sans MS"],
        ] as [WordFont, string][]
      ).map(([font, label]) => ({
        label,
        checked: state.font === font,
        onSelect: () => runAndClose(() => handleFontChange(font)),
      })),
      { sep: true },
      {
        label: fr ? "Surligneur jaune fluo" : "Yellow highlighter",
        checked: state.highlightMode,
        onSelect: () => runAndClose(toggleHighlightMode),
      },
    ],
    tools: [
      {
        label: fr ? "Grammaire et orthographe…" : "Spelling and Grammar…",
        shortcut: "F7",
        onSelect: () => runAndClose(() => setWordModal("f7")),
      },
    ],
    help: [
      {
        label: fr ? "Correcteur 1997 (F7)" : "1997 Spellcheck (F7)",
        shortcut: "F7",
        onSelect: () => runAndClose(() => setWordModal("f7")),
      },
      {
        label: fr ? "Réinitialiser la mise en page" : "Reset document",
        onSelect: () => runAndClose(resetDocument),
      },
    ],
  };

  function handleMenubarKeyDown(e: React.KeyboardEvent, idx: number) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const delta = e.key === "ArrowRight" ? 1 : -1;
      const next = (idx + delta + MENU_ORDER.length) % MENU_ORDER.length;
      setRovingIdx(next);
      triggerRefs.current[next]?.focus();
      if (openMenu) setOpenMenu(MENU_ORDER[next]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpenMenu(MENU_ORDER[idx]);
      window.requestAnimationFrame(() => {
        const first = menubarRef.current?.querySelector<HTMLButtonElement>(
          "[role='menu'] [role='menuitem']",
        );
        first?.focus();
      });
    }
  }

  function handleDropdownKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLButtonElement>("[role='menuitem']"),
    );
    if (items.length === 0) return;
    e.preventDefault();
    const cur = items.indexOf(document.activeElement as HTMLButtonElement);
    const delta = e.key === "ArrowDown" ? 1 : -1;
    const next = cur < 0 ? 0 : (cur + delta + items.length) % items.length;
    items[next]?.focus();
  }

  const floppyIcon = (
    <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="2" y="2" width="12" height="12" fill="#1d4ed8" stroke="#000" />
      <rect
        x="4"
        y="2"
        width="7"
        height="5"
        fill="#e5e7eb"
        stroke="#000"
        strokeWidth="0.7"
      />
      <rect x="8" y="3" width="2" height="3" fill="#1d4ed8" />
      <rect
        x="4"
        y="9"
        width="8"
        height="5"
        fill="#fff"
        stroke="#000"
        strokeWidth="0.7"
      />
    </svg>
  );

  return (
    <header className="word-chrome fixed inset-x-0 top-0 z-50 font-[Arial,Helvetica,sans-serif] text-[12px] text-black select-none">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-1 focus:left-1 focus:z-60 focus:bg-[#000080] focus:px-2 focus:py-1 focus:text-white"
      >
        {dict.header.skipToContent}
      </a>

      {/* Barre de titre Win95 */}
      <div className="flex h-7 items-center justify-between gap-2 bg-[linear-gradient(90deg,#000080_0%,#1084d0_100%)] pr-1 pl-2 text-white">
        <a
          href="#top"
          aria-label={dict.system.scrollTop}
          className="flex min-w-0 items-center gap-1.5 font-bold text-white"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 16 16"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="1"
              y="1"
              width="14"
              height="14"
              fill="#ffffff"
              stroke="#000080"
              strokeWidth="1"
            />
            <path
              d="M3 4h2l1.2 5.2L7.7 4h1.1l1.5 5.2L11.5 4H13l-2 8H9.8L8.2 6.8 6.6 12H5.2L3 4z"
              fill="#000080"
            />
          </svg>
          <span className="truncate">{docTitle}</span>
        </a>

        <span className="flex shrink-0 gap-0.5">
          <W95Button
            size="icon"
            onClick={handleOpenDesktop}
            aria-label={fr ? "Réduire vers le bureau" : "Minimize to desktop"}
            title={fr ? "Réduire" : "Minimize"}
          >
            <WinGlyph kind="min" />
          </W95Button>
          <W95Button
            size="icon"
            onClick={toggleWideSheet}
            aria-label={fr ? "Agrandir ou restaurer" : "Maximize or restore"}
            title={fr ? "Agrandir / Restaurer" : "Maximize / Restore"}
          >
            <WinGlyph kind="max" />
          </W95Button>
          <W95Button
            size="icon"
            onClick={handleOpenDesktop}
            aria-label={fr ? "Fermer Microsoft Word" : "Close Microsoft Word"}
            title={fr ? "Fermer" : "Close"}
          >
            <WinGlyph kind="close" />
          </W95Button>
        </span>
      </div>

      {/* Barre de menus Win95 (desktop) + barre outils compacte (mobile) */}
      <div
        ref={menubarRef}
        className="flex items-center justify-between gap-1 border-b border-[#808080] bg-[#c0c0c0] px-1 py-1 md:py-0.5"
      >
        <div
          role="menubar"
          aria-label={fr ? "Menus Microsoft Word" : "Microsoft Word menus"}
          className="hidden items-center md:flex"
        >
          {MENU_ORDER.map((id, idx) => {
            const label = dict.word.menus[idx] ?? id;
            const isOpen = openMenu === id;
            return (
              <div key={id} className="relative">
                <button
                  ref={(el) => {
                    triggerRefs.current[idx] = el;
                  }}
                  type="button"
                  role="menuitem"
                  tabIndex={idx === rovingIdx ? 0 : -1}
                  aria-haspopup="menu"
                  aria-expanded={isOpen}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => {
                    setRovingIdx(idx);
                    if (isOpen && Date.now() - hoverSwitchedAtRef.current < 350) {
                      return;
                    }
                    setOpenMenu(isOpen ? null : id);
                  }}
                  onPointerEnter={() => {
                    if (openMenu && openMenu !== id) {
                      hoverSwitchedAtRef.current = Date.now();
                      setRovingIdx(idx);
                      setOpenMenu(id);
                    }
                  }}
                  onKeyDown={(e) => handleMenubarKeyDown(e, idx)}
                  className={cn(
                    "px-2 py-0.5 text-black",
                    isOpen
                      ? "bg-[#000080] text-white"
                      : "hover:bg-[#000080] hover:text-white",
                  )}
                >
                  {label}
                </button>

                {isOpen && (
                  <div
                    role="menu"
                    aria-label={label}
                    onKeyDown={handleDropdownKeyDown}
                    className="w95-raised absolute top-full left-0 z-50 min-w-[220px] p-0.5 shadow-[2px_2px_0_rgba(0,0,0,0.35)]"
                  >
                    {menuItems[id].map((entry, i) =>
                      "sep" in entry ? (
                        <div
                          key={`sep-${i}`}
                          role="separator"
                          className="my-1 border-t border-[#808080] border-b border-b-white"
                        />
                      ) : (
                        <button
                          key={entry.label}
                          type="button"
                          role="menuitem"
                          onClick={entry.onSelect}
                          className="flex w-full items-center justify-between gap-4 px-2.5 py-1 text-left text-[12px] text-black hover:bg-[#000080] hover:text-white"
                        >
                          <span className="flex items-center gap-1.5">
                            <span className="inline-block w-3 text-[11px]">
                              {entry.checked ? "✓" : ""}
                            </span>
                            <span>{entry.label}</span>
                          </span>
                          {entry.shortcut && (
                            <span className="text-[11px] opacity-75">
                              {entry.shortcut}
                            </span>
                          )}
                        </button>
                      ),
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Raccourcis compacts mobile (<md) : boutons plats compacts `tool` */}
        <div className="flex min-w-0 items-center gap-0.5 md:hidden">
          <W95Button
            size="tool"
            onClick={handleFloppySave}
            aria-label={fr ? "Enregistrer" : "Save"}
            title={fr ? "Enregistrer" : "Save"}
            className="shrink-0"
          >
            {floppyIcon}
          </W95Button>

          <W95Button
            size="tool"
            onClick={() => setWordModal("f7")}
            aria-label={fr ? "Dictionnaire 1997 (F7)" : "1997 Spellcheck (F7)"}
            title={fr ? "Dictionnaire 1997 (F7)" : "1997 Spellcheck (F7)"}
            className="shrink-0 gap-0.5 px-1"
          >
            <span className="text-[9.5px] font-bold tracking-tighter">ABC</span>
            <span className="text-[10.5px] font-bold text-[#15803d]">✓</span>
            <span
              className={cn(
                "inline-flex h-[13px] min-w-[13px] items-center justify-center rounded-full px-1 text-[9px] leading-none font-bold text-white",
                remaining === 0 ? "bg-[#15803d]" : "bg-[#dc2626]",
              )}
            >
              {remaining}
            </span>
          </W95Button>

          <select
            aria-label={fr ? "Police du document" : "Document font"}
            value={state.font}
            onChange={(e) => handleFontChange(e.target.value as WordFont)}
            className="w95-sunken h-[22px] max-w-[88px] truncate bg-white px-0.5 py-0 font-[Arial,sans-serif] text-[11px] leading-none whitespace-nowrap text-black"
          >
            <option value="times">Times</option>
            <option value="arial">Arial</option>
            <option value="courier">Courier</option>
            <option value="comic">Comic Sans</option>
          </select>

          <W95Button
            size="tool"
            active={state.bold}
            onClick={() => toggleWordStyle("bold")}
            aria-label={fr ? "Gras" : "Bold"}
            className="shrink-0 font-serif font-black"
          >
            {fr ? "G" : "B"}
          </W95Button>
          <W95Button
            size="tool"
            active={state.italic}
            onClick={() => toggleWordStyle("italic")}
            aria-label={fr ? "Italique" : "Italic"}
            className="shrink-0 font-serif font-bold italic"
          >
            I
          </W95Button>
          <W95Button
            size="tool"
            active={state.underline}
            onClick={() => toggleWordStyle("underline")}
            aria-label={fr ? "Souligné" : "Underline"}
            className="shrink-0 font-serif font-bold underline"
          >
            {fr ? "S" : "U"}
          </W95Button>
          <W95Button
            size="tool"
            active={state.showMarks}
            onClick={toggleShowMarks}
            aria-label={
              fr
                ? "Afficher les caractères invisibles"
                : "Toggle formatting marks"
            }
            className="shrink-0 text-[13px] font-bold"
          >
            ¶
          </W95Button>
        </div>

        <span className="ml-auto flex shrink-0 items-center">
          <LocaleSwitcher current={locale} />
        </span>
      </div>

      {/* Barre d'outils Word 97 sur 1 ligne (desktop md+) : boutons plats `tool` */}
      <div className="hidden items-center gap-0.5 border-t border-white border-b border-b-[#404040] bg-[#c0c0c0] px-1.5 py-0.5 md:flex">
        <W95Button
          size="tool"
          onClick={handleFloppySave}
          title={fr ? "Enregistrer sur disquette (Ctrl+S)" : "Save to floppy (Ctrl+S)"}
          aria-label={fr ? "Enregistrer" : "Save"}
        >
          {floppyIcon}
        </W95Button>

        <W95Button
          size="tool"
          onClick={() => setWordModal("print")}
          title={fr ? "Imprimer…" : "Print…"}
          aria-label={fr ? "Imprimer" : "Print"}
        >
          <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
            <rect x="4" y="2" width="8" height="4" fill="#fff" stroke="#000" />
            <rect x="2" y="5" width="12" height="6" fill="#9ca3af" stroke="#000" />
            <rect x="4" y="9" width="8" height="5" fill="#fff" stroke="#000" />
            <circle cx="12" cy="7.5" r="0.8" fill="#16a34a" />
          </svg>
        </W95Button>

        <W95Button
          size="tool"
          onClick={() => setWordModal("f7")}
          aria-label={fr ? "Dictionnaire 1997 (F7)" : "1997 Spellcheck (F7)"}
          title={fr ? "Dictionnaire 1997 (F7)" : "1997 Spellcheck (F7)"}
          className="gap-1 px-1.5"
        >
          <span className="text-[10px] font-bold tracking-tighter">ABC</span>
          <span className="font-bold text-[#15803d]">✓</span>
          <span
            className={cn(
              "inline-flex h-[15px] min-w-[15px] items-center justify-center rounded-full px-1 text-[10px] leading-none font-bold text-white",
              remaining === 0 ? "bg-[#15803d]" : "bg-[#dc2626]",
            )}
          >
            {remaining}
          </span>
        </W95Button>

        <span aria-hidden="true" className="word-tool-sep" />

        <select
          aria-label={fr ? "Police du document" : "Document font"}
          value={state.font}
          onChange={(e) => handleFontChange(e.target.value as WordFont)}
          className="w95-sunken h-[22px] bg-white px-1 font-[Arial,sans-serif] text-[11px] text-black"
        >
          <option value="times">Times New Roman</option>
          <option value="arial">Arial</option>
          <option value="courier">Courier New</option>
          <option value="comic">Comic Sans MS</option>
        </select>

        <W95Button
          size="tool"
          active={state.bold}
          onClick={() => toggleWordStyle("bold")}
          aria-label={fr ? "Gras" : "Bold"}
          title={fr ? "Gras" : "Bold"}
          className="font-serif font-black"
        >
          {fr ? "G" : "B"}
        </W95Button>
        <W95Button
          size="tool"
          active={state.italic}
          onClick={() => toggleWordStyle("italic")}
          aria-label={fr ? "Italique" : "Italic"}
          title={fr ? "Italique" : "Italic"}
          className="font-serif font-bold italic"
        >
          I
        </W95Button>
        <W95Button
          size="tool"
          active={state.underline}
          onClick={() => toggleWordStyle("underline")}
          aria-label={fr ? "Souligné" : "Underline"}
          title={fr ? "Souligné" : "Underline"}
          className="font-serif font-bold underline"
        >
          {fr ? "S" : "U"}
        </W95Button>

        <span aria-hidden="true" className="word-tool-sep" />

        <W95Button
          size="tool"
          active={state.highlightMode}
          onClick={toggleHighlightMode}
          aria-label={fr ? "Surligneur jaune fluo" : "Yellow highlighter"}
          title={
            fr
              ? "Surligneur jaune fluo (cliquer sur un paragraphe)"
              : "Yellow highlighter (click any paragraph)"
          }
          className="px-1"
        >
          <span className="border border-black bg-[#ffff00] px-0.5 text-[10px] leading-tight font-bold text-black">
            ab
          </span>
        </W95Button>

        <W95Button
          size="tool"
          active={state.showMarks}
          onClick={toggleShowMarks}
          aria-label={
            fr ? "Afficher les marques de formatage" : "Toggle formatting marks"
          }
          title={
            fr
              ? "Afficher / masquer les marques de formatage (¶)"
              : "Show / hide formatting marks (¶)"
          }
          className="text-[13px] font-bold"
        >
          ¶
        </W95Button>

        <span aria-hidden="true" className="word-tool-sep" />

        <select
          aria-label="Zoom"
          value={String(state.zoom)}
          onChange={(e) => setWordZoom(Number(e.target.value) as WordZoom)}
          className="w95-sunken h-[22px] bg-white px-1 font-[Arial,sans-serif] text-[11px] text-black"
        >
          <option value="90">{fr ? "90 %" : "90%"}</option>
          <option value="100">{fr ? "100 %" : "100%"}</option>
          <option value="112">{fr ? "112 %" : "112%"}</option>
        </select>
      </div>

      {/* Bandeau de retour 2026 dès qu'un anachronisme est traduit en 1997 */}
      {has1997Changes && (
        <div
          data-preview-hide
          className="flex flex-wrap items-center justify-between gap-2 border-b border-[#808080] bg-[#ffffcc] px-3 py-1 text-[11.5px] text-black"
        >
          <span>
            <strong>
              {fr ? "Dictionnaire 1997 actif :" : "1997 Dictionary active:"}
            </strong>{" "}
            {fr
              ? "les mots post-1997 ont été adaptés pour Windows 95."
              : "post-1997 terms have been adapted for Windows 95."}
          </span>
          <W95Button size="sm" onClick={undoAll1997} className="px-2 font-bold">
            {fr ? "Annuler (revenir en 2026)" : "Undo (back to 2026)"}
          </W95Button>
        </div>
      )}
    </header>
  );
}
