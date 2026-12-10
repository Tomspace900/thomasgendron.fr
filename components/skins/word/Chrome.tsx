"use client";

import { useEffect, useState } from "react";
import type { Dictionary, Locale } from "@/content/i18n";
import { countRemainingMainAnachronisms } from "./dictionary1997";
import { resetTransientWordState, setWordModal, useWordState } from "./wordStore";
import { WordModals } from "./WordModals";
import { Win95Desktop } from "./Win95Desktop";

function localeFromDict(dict: Dictionary): Locale {
  return dict.word.menus[0] === "Fichier" ? "fr" : "en";
}

/**
 * Barre d'état Win95 vivante au scroll + modales Word 97 + Bureau Windows 95.
 * La barre occupe le bas de l'écran à partir de `sm` (`--system-bottom: 24px`).
 */
export function Chrome({ dict }: { dict: Dictionary }) {
  const state = useWordState();
  const locale = localeFromDict(dict);
  const fr = locale === "fr";
  const [scrollPos, setScrollPos] = useState({ cm: 2.5, line: 1 });

  // Réinitialise l'état transitoire (Bureau Win95, BSOD, modales) quand on quitte le skin Word
  useEffect(() => {
    return () => {
      resetTransientWordState();
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, window.scrollY / max));
      setScrollPos({
        cm: Number((2.5 + pct * 24.2).toFixed(1)),
        line: Math.max(1, Math.round(1 + pct * 62)),
      });
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const remaining = countRemainingMainAnachronisms(
    locale,
    state.replacements,
    state.ignored,
  );
  const cmFormatted = fr
    ? scrollPos.cm.toFixed(1).replace(".", ",")
    : scrollPos.cm.toFixed(1);
  const pagesTotal = state.wrapPanic ? 47 : 1;

  return (
    <>
      {state.view === "word" && (
        <div className="word-chrome w95-raised fixed inset-x-0 bottom-0 z-50 hidden h-6 items-center gap-1 border-b-0 px-1.5 font-[Arial,Helvetica,sans-serif] text-[11px] text-black select-none sm:flex">
          <span className="word-status-cell">
            {fr ? `Page 1 sur ${pagesTotal}` : `Page 1 of ${pagesTotal}`}
          </span>
          <span className="word-status-cell">Sec 1</span>
          <span className="word-status-cell">
            {fr ? `À ${cmFormatted} cm` : `At ${cmFormatted} cm`}
          </span>
          <span className="word-status-cell">
            {fr ? `Li ${scrollPos.line}` : `Ln ${scrollPos.line}`}
          </span>
          <span className="word-status-cell">Col 1</span>
          <span className="word-status-cell text-[#404040]">
            {fr ? "FR (France)" : "EN (US)"}
          </span>

          <button
            type="button"
            onClick={() => setWordModal("f7")}
            title={
              fr
                ? "Lancer le Dictionnaire 1997 (F7)"
                : "Run 1997 Spellcheck (F7)"
            }
            className="word-status-cell inline-flex items-center gap-1 bg-[#c0c0c0]"
          >
            <span aria-hidden="true">📖</span>
            <span
              className={
                remaining === 0
                  ? "font-bold text-[#15803d]"
                  : "font-bold text-[#dc2626]"
              }
            >
              {remaining === 0 ? "✓" : "✗"}
            </span>
          </button>
        </div>
      )}

      {(state.modal !== null || state.contextMenu !== null) && (
        <WordModals dict={dict} locale={locale} />
      )}
      {state.view !== "word" && <Win95Desktop dict={dict} locale={locale} />}
    </>
  );
}
