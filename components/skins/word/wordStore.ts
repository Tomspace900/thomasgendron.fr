"use client";

import { useSyncExternalStore } from "react";
import type { Locale } from "@/content/i18n";
import { indexOfSkin, type Skin } from "@/components/skins/meta";

export type WordFont = "times" | "arial" | "courier" | "comic";
export type WordArtPreset = "rainbow" | "chrome" | "fire" | "gold";
export type WordZoom = 90 | 100 | 112;
export type WordModal = null | "f7" | "saveAs" | "print" | "save";
export type WordView = "word" | "desktop" | "bsod";
export type DesktopApp =
  | "recycle"
  | "minesweeper"
  | "readme"
  | "paint"
  | "calc"
  | "display";
export type DesktopWallpaper = "teal" | "clouds" | "bricks" | "checker";

export type ContextMenuState = {
  x: number;
  y: number;
  kind: "typo" | "grammar";
  key: string;
  original: string;
} | null;

export type WordState = {
  font: WordFont;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  highlightMode: boolean;
  showMarks: boolean;
  showRuler: boolean;
  indentPx: number;
  zoom: WordZoom;
  wideSheet: boolean;
  wordArt: WordArtPreset;
  saveStep: number;
  replacements: Record<string, string>;
  ignored: string[];
  grammarFixed: boolean;
  grammarIgnored: boolean;
  wrapPanic: boolean;
  selectedPhoto: string | null;
  modal: WordModal;
  contextMenu: ContextMenuState;
  view: WordView;
  wallpaper: DesktopWallpaper;
  openApps: DesktopApp[];
  activeApp: DesktopApp | null;
  locale: Locale;
};

const INITIAL_STATE: WordState = {
  font: "times",
  bold: false,
  italic: false,
  underline: false,
  highlightMode: false,
  showMarks: false,
  showRuler: true,
  indentPx: 0,
  zoom: 100,
  wideSheet: false,
  wordArt: "rainbow",
  saveStep: 0,
  replacements: {},
  ignored: [],
  grammarFixed: false,
  grammarIgnored: false,
  wrapPanic: false,
  selectedPhoto: null,
  modal: null,
  contextMenu: null,
  view: "word",
  wallpaper: "teal",
  openApps: [],
  activeApp: null,
  locale: "fr",
};

let state: WordState = INITIAL_STATE;
const listeners = new Set<() => void>();
const announcedKeys = new Set<string>();
let panicAt = 0;
let savedScrollY = 0;
let multitaskTimers: number[] = [];

function emit() {
  for (const listener of listeners) listener();
}

function patch(partial: Partial<WordState>) {
  state = { ...state, ...partial };
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useWordState(): WordState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => INITIAL_STATE,
  );
}

export function getWordState(): WordState {
  return state;
}

/** Retourne true une seule fois par clé pendant la session, pour éviter de répéter le concierge. */
export function claimOnce(key: string): boolean {
  if (announcedKeys.has(key)) return false;
  announcedKeys.add(key);
  return true;
}

export function syncWordLocale(locale: Locale) {
  if (state.locale === locale) return;
  patch({
    locale,
    replacements: {},
    ignored: [],
    grammarFixed: false,
    grammarIgnored: false,
  });
}

export function setWordFont(font: WordFont) {
  patch({ font });
}

export function toggleWordStyle(key: "bold" | "italic" | "underline") {
  patch({ [key]: !state[key] });
}

export function toggleHighlightMode() {
  patch({ highlightMode: !state.highlightMode });
}

export function toggleShowMarks() {
  patch({ showMarks: !state.showMarks });
}

export function toggleShowRuler() {
  patch({ showRuler: !state.showRuler });
}

export function setIndentPx(indentPx: number) {
  const clamped = Math.max(0, Math.min(120, Math.round(indentPx)));
  if (clamped === state.indentPx) return;
  patch({ indentPx: clamped });
}

export function setWordZoom(zoom: WordZoom) {
  patch({ zoom });
}

export function toggleWideSheet() {
  patch({ wideSheet: !state.wideSheet });
}

export function setWordArt(wordArt: WordArtPreset) {
  patch({ wordArt });
}

const WORD_ART_ORDER: WordArtPreset[] = ["rainbow", "chrome", "fire", "gold"];

export function cycleWordArt() {
  const next =
    WORD_ART_ORDER[
      (WORD_ART_ORDER.indexOf(state.wordArt) + 1) % WORD_ART_ORDER.length
    ];
  patch({ wordArt: next });
}

export function openFloppySave() {
  patch({ modal: "save", contextMenu: null });
}

export function completeFloppySave() {
  patch({
    saveStep: Math.min(state.saveStep + 1, 3),
    modal: null,
  });
}

export function setWordModal(modal: WordModal) {
  patch({ modal, contextMenu: null });
}

export function setContextMenu(contextMenu: ContextMenuState) {
  patch({ contextMenu });
}

export function replaceWord(key: string, replacement: string) {
  patch({
    replacements: { ...state.replacements, [key]: replacement },
    ignored: state.ignored.filter((k) => k !== key),
    contextMenu: null,
  });
}

export function ignoreWord(key: string) {
  if (state.ignored.includes(key)) {
    patch({ contextMenu: null });
    return;
  }
  patch({
    ignored: [...state.ignored, key],
    contextMenu: null,
  });
}

export function replaceAllWords(map: Record<string, string>) {
  patch({
    replacements: { ...state.replacements, ...map },
    ignored: [],
    contextMenu: null,
  });
}

export function fixGrammar() {
  patch({ grammarFixed: true, grammarIgnored: false, contextMenu: null });
}

export function ignoreGrammar() {
  patch({ grammarIgnored: true, contextMenu: null });
}

export function undoAll1997() {
  patch({
    replacements: {},
    ignored: [],
    grammarFixed: false,
    grammarIgnored: false,
    wrapPanic: false,
    contextMenu: null,
  });
}

export function selectPhoto(file: string | null) {
  patch({ selectedPhoto: file });
}

export function triggerWrapPanic() {
  panicAt = Date.now();
  patch({ wrapPanic: true, contextMenu: null });
}

export function resetWrapPanic(respectCooldown = false) {
  if (!state.wrapPanic) return;
  if (respectCooldown && Date.now() - panicAt < 320) return;
  patch({ wrapPanic: false, selectedPhoto: null });
}

export function setWordView(view: WordView) {
  if (view === "desktop") {
    if (state.view === "word" && typeof window !== "undefined") {
      savedScrollY = window.scrollY;
    }
    // Le Bureau Win95 s'ouvre propre, sans fenêtre ouverte par défaut
    patch({
      view: "desktop",
      openApps: [],
      activeApp: null,
      modal: null,
      contextMenu: null,
      wrapPanic: false,
    });
    return;
  }
  const returningToWord = view === "word" && state.view !== "word";
  patch({ view, modal: null, contextMenu: null });
  if (returningToWord && typeof window !== "undefined") {
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: savedScrollY, behavior: "instant" });
    });
  }
}

export function setDesktopWallpaper(wallpaper: DesktopWallpaper) {
  patch({ wallpaper });
}

export function openDesktopApp(app: DesktopApp) {
  const openApps = state.openApps.includes(app)
    ? state.openApps
    : [...state.openApps, app];
  patch({ openApps, activeApp: app });
}

export function focusDesktopApp(app: DesktopApp) {
  patch({ activeApp: app });
}

export function closeDesktopApp(app: DesktopApp) {
  const openApps = state.openApps.filter((a) => a !== app);
  const activeApp =
    state.activeApp === app
      ? (openApps[openApps.length - 1] ?? null)
      : state.activeApp;
  patch({ openApps, activeApp });
}

export function resetDocument() {
  if (typeof document !== "undefined") {
    document
      .querySelectorAll("[data-word-hl]")
      .forEach((el) => el.removeAttribute("data-word-hl"));
  }
  patch({
    ...INITIAL_STATE,
    locale: state.locale,
    wallpaper: state.wallpaper,
  });
}

/**
 * Réinitialise les overlays/vues transitoires lorsqu'on quitte le skin Word 97
 * afin de toujours rouvrir sur la feuille Word si on y revient plus tard.
 */
export function resetTransientWordState() {
  for (const id of multitaskTimers) window.clearTimeout(id);
  multitaskTimers = [];
  if (
    state.view === "word" &&
    state.modal === null &&
    state.contextMenu === null &&
    !state.wrapPanic &&
    state.selectedPhoto === null
  ) {
    return;
  }
  patch({
    view: "word",
    modal: null,
    contextMenu: null,
    wrapPanic: false,
    selectedPhoto: null,
    openApps: [],
    activeApp: null,
  });
}

const SAVE_FILENAMES: Record<Locale, readonly string[]> = {
  fr: [
    "Microsoft Word - thomasgendron_CV_FINAL_v5(1).doc",
    "Microsoft Word - thomasgendron_CV_FINAL_v5(2).doc",
    "Microsoft Word - thomasgendron_CV_VRAIMENT_FINAL.doc",
    "Microsoft Word - thomasgendron_CV_FINAL_DEF_OK.doc",
  ],
  en: [
    "Microsoft Word - thomasgendron_Resume_FINAL_v5(1).doc",
    "Microsoft Word - thomasgendron_Resume_FINAL_v5(2).doc",
    "Microsoft Word - thomasgendron_Resume_REALLY_FINAL.doc",
    "Microsoft Word - thomasgendron_Resume_FINAL_OK.doc",
  ],
};

export function getDocTitle(locale: Locale, saveStep: number): string {
  const names = SAVE_FILENAMES[locale];
  return names[Math.min(saveStep, names.length - 1)];
}

/**
 * Ouvre le multitâche système, fait défiler doucement vers la carte de
 * l'époque cible, puis l'ouvre avec la vraie transition FLIP.
 * Repli direct sur `fallback` si la pilule est absente.
 */
export function switchEraViaMultitask(
  target: Skin,
  fallback: (skin: Skin) => void,
) {
  for (const id of multitaskTimers) window.clearTimeout(id);
  multitaskTimers = [];

  const bar = document.querySelector<HTMLButtonElement>(".sys-bar");
  const switcher = document.querySelector<HTMLElement>(".sys-switcher");
  if (!bar) {
    fallback(target);
    return;
  }
  const targetIdx = indexOfSkin(target);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const alreadyOpen = switcher?.classList.contains("on") ?? false;
  if (!alreadyOpen) bar.click();

  const clickTargetCard = () => {
    const sw = document.querySelector<HTMLElement>(".sys-switcher");
    if (sw && !sw.classList.contains("on")) return;
    const card =
      document.querySelectorAll<HTMLButtonElement>(".sys-card")[targetIdx];
    if (card) {
      card.classList.remove("hov");
      card.click();
    } else {
      fallback(target);
    }
  };

  if (reduced) {
    multitaskTimers.push(window.setTimeout(clickTargetCard, 40));
    return;
  }

  // 1) Laisse le multitâche finir son ouverture, puis glisse vers la carte cible
  multitaskTimers.push(
    window.setTimeout(() => {
      const sw = document.querySelector<HTMLElement>(".sys-switcher");
      if (sw && !sw.classList.contains("on")) return;
      const card =
        document.querySelectorAll<HTMLButtonElement>(".sys-card")[targetIdx];
      if (!card) {
        fallback(target);
        return;
      }
      card.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
      card.classList.add("hov");
      // 2) Une fois centrée et visible, ouvre la carte cible
      multitaskTimers.push(window.setTimeout(clickTargetCard, 480));
    }, alreadyOpen ? 60 : 440),
  );
}
