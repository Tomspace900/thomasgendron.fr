"use client";

import { useCallback } from "react";
import type { Locale } from "@/content/i18n";
import { useConcierge } from "@/lib/concierge/ConciergeContext";
import { claimOnce } from "./wordStore";

export type WordExploration =
  | "desktop"
  | "minesweeper"
  | "calc"
  | "paint"
  | "recycle"
  | "readme"
  | "wallpaper"
  | "floppySave"
  | "comic"
  | "translate1997"
  | "bsod"
  | "wrapPanic";

const DESKTOP_APPS = new Set<WordExploration>([
  "minesweeper",
  "calc",
  "paint",
  "recycle",
  "readme",
  "wallpaper",
]);

const COOLDOWN_MS = 35_000;
let lastSpokenAt = 0;
const exploredAll = new Set<WordExploration>();
const exploredDesktop = new Set<WordExploration>();

/**
 * Le Concierge prend du recul : il ne commente PAS chaque clic ni chaque
 * easter egg (beaucoup se suffisent à eux-mêmes). Il observe en silence et
 * n'intervient que sur un vrai comportement d'ensemble (ex. 3 découvertes
 * ou procrastination sur le bureau) ou un moment fort (BSOD, image déplacée).
 */
export function useWordConcierge(locale: Locale) {
  const { announce } = useConcierge();
  const fr = locale === "fr";

  return useCallback(
    (action: WordExploration) => {
      exploredAll.add(action);
      if (DESKTOP_APPS.has(action)) exploredDesktop.add(action);

      const say = (key: string, frText: string, enText: string, urgent = false) => {
        const now = Date.now();
        if (!urgent && now - lastSpokenAt < COOLDOWN_MS) return;
        if (!claimOnce(`word-concierge:${key}`)) return;
        lastSpokenAt = now;
        announce("skin", fr ? frText : enText);
      };

      // Deux seuls moments forts qui méritent un commentaire direct
      if (action === "bsod") {
        say(
          "bsod",
          "Je vous avais vu venir. On ne vide pas quatre anciens portfolios sans conséquences.",
          "I saw that coming. You cannot empty four old portfolios without consequences.",
          true,
        );
        return;
      }

      if (action === "wrapPanic") {
        say(
          "wrapPanic",
          "Il ne faut jamais toucher une image dans Word. Re-cliquez pour tout remettre droit.",
          "Never move a picture in Word. Click again to put everything back.",
        );
        return;
      }

      // Recul sur le Bureau Win95 : le visiteur lance plusieurs apps au lieu de lire le CV
      if (exploredDesktop.size >= 2) {
        say(
          "desktopProcrastination",
          "Vous passez plus de temps sur le bureau Windows 95 que sur son CV. Je note.",
          "You are spending more time on the Windows 95 desktop than on his resume. Noted.",
        );
        return;
      }

      // Recul global : le visiteur a déjà testé 3 trucs un peu partout
      if (exploredAll.size >= 3) {
        say(
          "curious",
          "Vous testez vraiment tous les boutons. Rassurez-vous, le CV se lit aussi sans rien casser.",
          "You really are clicking every button. Rest assured, the resume works without breaking anything too.",
        );
      }
    },
    [announce, fr],
  );
}
