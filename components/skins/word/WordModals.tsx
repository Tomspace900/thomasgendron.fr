"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary, Locale } from "@/content/i18n";
import { useSkinSwitch } from "@/components/skins/SkinTransition";
import { W95Button, WinGlyph } from "./Win95UI";
import { useWordConcierge } from "./wordConcierge";
import {
  buildAll1997Replacements,
  DICT_1997,
  getEntryMap,
  GRAMMAR_1997,
} from "./dictionary1997";
import {
  completeFloppySave,
  fixGrammar,
  getDocTitle,
  ignoreGrammar,
  ignoreWord,
  replaceAllWords,
  replaceWord,
  setContextMenu,
  setWordModal,
  switchEraViaMultitask,
  undoAll1997,
  useWordState,
} from "./wordStore";

function FloppySaveDialogBody({
  locale,
  saveStep,
}: {
  locale: Locale;
  saveStep: number;
}) {
  const fr = locale === "fr";
  const [step, setStep] = useState(0);

  const estimates = fr
    ? [
        "3 secondes",
        "47 minutes",
        "14 jours",
        "2 secondes",
        "1 seconde",
        "Terminé !",
      ]
    : [
        "3 seconds",
        "47 minutes",
        "14 days",
        "2 seconds",
        "1 second",
        "Done!",
      ];

  useEffect(() => {
    const timers: number[] = [];
    const delays = [280, 700, 1180, 1620, 2000, 2320];
    delays.forEach((ms, i) => {
      timers.push(
        window.setTimeout(() => {
          if (i === delays.length - 1) {
            completeFloppySave();
          } else {
            setStep(i + 1);
          }
        }, ms),
      );
    });
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, []);

  const blocks = Math.min(18, Math.round(((step + 1) / 6) * 18));
  const nextTitle = getDocTitle(locale, Math.min(saveStep + 1, 3)).replace(
    "Microsoft Word - ",
    "",
  );

  return (
    <div className="w95-raised p-1 font-[Arial,Helvetica,sans-serif] text-[12px] text-black shadow-[4px_4px_0_rgba(0,0,0,0.45)]">
      <div className="flex items-center justify-between gap-2 bg-[linear-gradient(90deg,#000080_0%,#1084d0_100%)] px-2 py-1 text-white">
        <h2 id="word-modal-title" className="truncate text-xs font-bold">
          {fr
            ? "Enregistrement sur Disquette 3,5 pouces (A:)"
            : "Saving to 3.5 Floppy (A:)"}
        </h2>
        <W95Button
          size="icon"
          onClick={() => setWordModal(null)}
          aria-label={fr ? "Annuler" : "Cancel"}
        >
          <WinGlyph kind="close" />
        </W95Button>
      </div>

      <div className="p-3">
        {/* Animation Win95 : document qui vole vers la disquette A:\ */}
        <div className="mb-3 flex items-center justify-between gap-2 px-4 py-2">
          {/* Document source */}
          <svg width="36" height="40" viewBox="0 0 36 40" aria-hidden="true">
            <rect
              x="4"
              y="3"
              width="26"
              height="34"
              fill="#ffffff"
              stroke="#000000"
              strokeWidth="1.5"
            />
            <path
              d="M22 3 L30 11 L22 11 Z"
              fill="#c0c0c0"
              stroke="#000000"
              strokeWidth="1.2"
            />
            <path
              d="M9 17 H25 M9 22 H25 M9 27 H20"
              stroke="#000080"
              strokeWidth="1.5"
            />
          </svg>

          {/* Feuille volante */}
          <div className="relative h-8 flex-1 overflow-hidden">
            <div className="word-floppy-fly absolute top-1 left-0">
              <svg width="20" height="24" viewBox="0 0 20 24" aria-hidden="true">
                <rect
                  x="2"
                  y="2"
                  width="16"
                  height="20"
                  fill="#ffffff"
                  stroke="#000000"
                  strokeWidth="1.2"
                />
                <path
                  d="M5 8 H15 M5 12 H15 M5 16 H11"
                  stroke="#666666"
                  strokeWidth="1.2"
                />
              </svg>
            </div>
          </div>

          {/* Disquette 3,5" cible */}
          <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
            <rect
              x="4"
              y="4"
              width="32"
              height="32"
              fill="#1d4ed8"
              stroke="#000000"
              strokeWidth="1.5"
            />
            <rect
              x="10"
              y="4"
              width="18"
              height="12"
              fill="#e5e7eb"
              stroke="#000000"
              strokeWidth="1.2"
            />
            <rect x="21" y="6" width="4" height="8" fill="#1d4ed8" />
            <rect
              x="9"
              y="22"
              width="22"
              height="14"
              fill="#ffffff"
              stroke="#000000"
              strokeWidth="1.2"
            />
            <path d="M12 26 H28 M12 30 H24" stroke="#808080" strokeWidth="1.2" />
          </svg>
        </div>

        <p className="mb-1 truncate text-[11.5px]">
          {fr ? "Copie de " : "Copying "}
          <strong>{nextTitle}</strong>
          {fr ? " vers A:\\" : " to A:\\"}
        </p>

        {/* Barre de progression bleue en blocs Win95 */}
        <div className="w95-sunken flex h-5 items-center gap-[3px] overflow-hidden bg-white p-[2px]">
          {Array.from({ length: blocks }).map((_, idx) => (
            <span
              key={idx}
              className="h-full w-3 shrink-0 bg-[#000080]"
            />
          ))}
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#333]">
          <span>
            {fr ? "Temps restant estimé : " : "Time remaining: "}
            <strong>{estimates[Math.min(step, estimates.length - 1)]}</strong>
          </span>
          <W95Button size="sm" onClick={() => setWordModal(null)} className="px-3">
            {fr ? "Annuler" : "Cancel"}
          </W95Button>
        </div>
      </div>
    </div>
  );
}

function SaveAsDialogBody({
  dict,
  fr,
}: {
  dict: Dictionary;
  fr: boolean;
}) {
  const { switchSkin } = useSkinSwitch();

  return (
    <div className="w95-raised p-1 font-[Arial,Helvetica,sans-serif] text-[12px] text-black shadow-[4px_4px_0_rgba(0,0,0,0.45)]">
      <div className="flex items-center justify-between gap-2 bg-[linear-gradient(90deg,#000080_0%,#1084d0_100%)] px-2 py-1 text-white">
        <h2 id="word-modal-title" className="truncate text-xs font-bold">
          {fr ? "Enregistrer sous" : "Save As"}
        </h2>
        <W95Button
          size="icon"
          onClick={() => setWordModal(null)}
          aria-label={dict.projects.close}
        >
          <WinGlyph kind="close" />
        </W95Button>
      </div>

      <div className="p-3">
        <p className="mb-2">
          {fr
            ? "Convertir ce document vers une autre époque :"
            : "Convert this document to another era:"}
        </p>
        <div className="w95-sunken bg-white p-1">
          {(
            [
              {
                skin: "riso" as const,
                label: `${dict.skins.riso} (${dict.skinEras.riso.year})`,
                ext: "*.riso",
              },
              {
                skin: "clean" as const,
                label: `${dict.skins.clean} (${dict.skinEras.clean.year})`,
                ext: "*.tsx",
              },
              {
                skin: "markdown" as const,
                label: `${dict.skins.markdown} (${dict.skinEras.markdown.year})`,
                ext: "*.md",
              },
            ] as const
          ).map((item, i) => (
            <button
              key={item.skin}
              type="button"
              autoFocus={i === 0}
              onClick={() => {
                setWordModal(null);
                switchEraViaMultitask(item.skin, switchSkin);
              }}
              className="flex w-full items-center justify-between px-2 py-1.5 text-left text-black hover:bg-[#000080] hover:text-white"
            >
              <span className="font-bold">{item.label}</span>
              <span className="font-mono text-[11px] opacity-80">
                {item.ext}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-3 flex justify-end">
          <W95Button onClick={() => setWordModal(null)}>
            {fr ? "Annuler" : "Cancel"}
          </W95Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Menu contextuel Win95 (orthographe 1997 + grammaire) et modales natives
 * <dialog> : F7, Enregistrer sous (conversion d'époque), Imprimer (HP 690C).
 */
export function WordModals({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const state = useWordState();
  const remark = useWordConcierge(locale);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const ctxRef = useRef<HTMLDivElement>(null);
  const printTimersRef = useRef<number[]>([]);
  const [printing, setPrinting] = useState(false);
  const fr = locale === "fr";

  const clearPrintTimers = () => {
    for (const id of printTimersRef.current) window.clearTimeout(id);
    printTimersRef.current = [];
  };

  useEffect(() => clearPrintTimers, []);

  // Synchronise la modale active avec <dialog>.showModal() / close()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (state.modal) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [state.modal]);

  // Fallback light-dismiss pour Safari si `closedby="any"` n'est pas supporté
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = dialog.open && isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && dialog.open && isOutside(e)) setWordModal(null);
      pressedOutside = false;
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  // Ferme le menu contextuel au clic extérieur, scroll ou Échap, et focus le 1er item
  useEffect(() => {
    if (!state.contextMenu) return;
    window.requestAnimationFrame(() => {
      ctxRef.current
        ?.querySelector<HTMLButtonElement>("[role='menuitem']")
        ?.focus();
    });
    const close = () => setContextMenu(null);
    const onDown = (e: PointerEvent) => {
      if (!ctxRef.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close);
    };
  }, [state.contextMenu]);

  function handleTranslateAll() {
    replaceAllWords(buildAll1997Replacements(locale));
    setWordModal(null);
    remark("translate1997");
  }

  function handlePrint() {
    clearPrintTimers();
    setPrinting(true);
    const t1 = window.setTimeout(() => {
      printTimersRef.current = [];
      setPrinting(false);
      setWordModal(null);
      // Volontairement hors printTimersRef : fermer la modale démonte WordModals avant 60 ms
      window.setTimeout(() => window.print(), 60);
    }, 650);
    printTimersRef.current.push(t1);
  }

  function handleCtxKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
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

  // Calcul des coordonnées bornées dans le viewport pour le menu contextuel
  const ctx = state.contextMenu;
  const ctxLeft = ctx
    ? Math.min(ctx.x, (typeof window !== "undefined" ? window.innerWidth : 1024) - 245)
    : 0;
  const ctxTop = ctx
    ? Math.min(ctx.y, (typeof window !== "undefined" ? window.innerHeight : 768) - 230)
    : 0;

  const entryMap = getEntryMap(locale);
  const ctxEntry = ctx && ctx.kind === "typo" ? entryMap.get(ctx.key) : null;
  const grammar = GRAMMAR_1997[locale];

  const unresolvedMain = DICT_1997[locale].filter((e) => {
    if (!e.onMainPage) return false;
    const k = e.term.toLowerCase();
    return !state.replacements[k] && !state.ignored.includes(k);
  });

  return (
    <div data-preview-hide>
      {/* Menu contextuel Dictionnaire 1997 / Grammaire */}
      {ctx && (
        <div
          ref={ctxRef}
          role="menu"
          aria-label={fr ? "Suggestions du correcteur" : "Spellcheck suggestions"}
          onKeyDown={handleCtxKeyDown}
          style={{ left: Math.max(8, ctxLeft), top: Math.max(8, ctxTop) }}
          className="w95-raised fixed z-[325] w-[235px] p-0.5 font-[Arial,Helvetica,sans-serif] text-[12px] text-black shadow-[2px_2px_0_rgba(0,0,0,0.4)]"
        >
          {ctx.kind === "typo" && ctxEntry ? (
            <>
              <p className="px-2.5 py-1 text-[11px] text-[#404040] italic">
                {ctxEntry.note}
              </p>
              {ctxEntry.suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  role="menuitem"
                  onClick={() => replaceWord(ctx.key, suggestion)}
                  className="block w-full px-2.5 py-1 text-left font-bold text-black hover:bg-[#000080] hover:text-white"
                >
                  {suggestion}
                </button>
              ))}
              <div
                role="separator"
                className="my-1 border-t border-[#808080] border-b border-b-white"
              />
              <button
                type="button"
                role="menuitem"
                onClick={() => ignoreWord(ctx.key)}
                className="block w-full px-2.5 py-1 text-left text-black hover:bg-[#000080] hover:text-white"
              >
                {fr ? "Ignorer tout" : "Ignore All"}
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => ignoreWord(ctx.key)}
                className="block w-full px-2.5 py-1 text-left text-black hover:bg-[#000080] hover:text-white"
              >
                {fr
                  ? `Ajouter à PERSO.DIC`
                  : `Add to CUSTOM.DIC`}
              </button>
            </>
          ) : (
            <>
              <p className="px-2.5 py-1 text-[11px] text-[#404040] italic">
                {grammar.note}
              </p>
              <button
                type="button"
                role="menuitem"
                onClick={fixGrammar}
                className="block w-full px-2.5 py-1 text-left font-bold text-black hover:bg-[#000080] hover:text-white"
              >
                {grammar.suggestion}
              </button>
              <div
                role="separator"
                className="my-1 border-t border-[#808080] border-b border-b-white"
              />
              <button
                type="button"
                role="menuitem"
                onClick={ignoreGrammar}
                className="block w-full px-2.5 py-1 text-left text-black hover:bg-[#000080] hover:text-white"
              >
                {fr ? "Ignorer une fois" : "Ignore Once"}
              </button>
            </>
          )}
        </div>
      )}

      {/* Modale native <dialog> Win95 */}
      <dialog
        ref={dialogRef}
        onClose={() => {
          clearPrintTimers();
          setPrinting(false);
          setWordModal(null);
        }}
        aria-labelledby="word-modal-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-auto w-[min(460px,calc(100vw-24px))] overflow-visible border-0 bg-transparent p-0 backdrop:bg-black/30"
      >
        {state.modal === "f7" && (
          <div className="w95-raised p-1 font-[Arial,Helvetica,sans-serif] text-[12px] text-black shadow-[4px_4px_0_rgba(0,0,0,0.45)]">
            <div className="flex items-center justify-between gap-2 bg-[linear-gradient(90deg,#000080_0%,#1084d0_100%)] px-2 py-1 text-white">
              <h2 id="word-modal-title" className="truncate text-xs font-bold">
                {fr
                  ? "Grammaire et orthographe : Français (Dictionnaire 1997)"
                  : "Spelling and Grammar: English (1997 Dictionary)"}
              </h2>
              <W95Button
                size="icon"
                onClick={() => setWordModal(null)}
                aria-label={dict.projects.close}
              >
                <WinGlyph kind="close" />
              </W95Button>
            </div>

            <div className="p-3">
              <p className="mb-2">
                {unresolvedMain.length > 0 ? (
                  fr ? (
                    <>
                      <strong>{unresolvedMain.length} anachronismes</strong> absents
                      du dictionnaire Office 97 :
                    </>
                  ) : (
                    <>
                      <strong>{unresolvedMain.length} anachronisms</strong> missing
                      from the Office 97 dictionary:
                    </>
                  )
                ) : (
                  <span className="font-bold text-[#15803d]">
                    {fr
                      ? "✓ Aucun mot post-1997 restant dans le document."
                      : "✓ No post-1997 words left in this document."}
                  </span>
                )}
              </p>

              <div className="w95-sunken max-h-[200px] overflow-y-auto bg-white">
                {unresolvedMain.length > 0 ? (
                  unresolvedMain.map((entry) => (
                    <div
                      key={entry.term}
                      className="flex items-center justify-between gap-2 border-b border-black/10 px-2 py-1 last:border-b-0"
                    >
                      <span className="font-bold text-[#dc2626]">
                        {entry.term}
                      </span>
                      <span className="text-right">
                        → <strong>{entry.suggestions[0]}</strong>
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="p-3 text-[11.5px] text-[#404040]">
                    {fr
                      ? "Document certifié compatible Windows 95."
                      : "Document certified Windows 95 compatible."}
                  </p>
                )}
              </div>

              <div className="mt-3 flex flex-wrap justify-end gap-2">
                {unresolvedMain.length > 0 && (
                  <W95Button
                    primary
                    autoFocus
                    onClick={handleTranslateAll}
                  >
                    {fr ? "Tout traduire en 1997" : "Translate all to 1997"}
                  </W95Button>
                )}
                {(Object.keys(state.replacements).length > 0 ||
                  state.grammarFixed) && (
                  <W95Button
                    onClick={() => {
                      undoAll1997();
                      setWordModal(null);
                    }}
                  >
                    {fr ? "Annuler (revenir en 2026)" : "Undo (back to 2026)"}
                  </W95Button>
                )}
                <W95Button onClick={() => setWordModal(null)}>
                  {dict.projects.close}
                </W95Button>
              </div>
            </div>
          </div>
        )}

        {state.modal === "saveAs" && (
          <SaveAsDialogBody dict={dict} fr={fr} />
        )}

        {state.modal === "save" && (
          <FloppySaveDialogBody locale={locale} saveStep={state.saveStep} />
        )}

        {state.modal === "print" && (
          <div className="w95-raised p-1 font-[Arial,Helvetica,sans-serif] text-[12px] text-black shadow-[4px_4px_0_rgba(0,0,0,0.45)]">
            <div className="flex items-center justify-between gap-2 bg-[linear-gradient(90deg,#000080_0%,#1084d0_100%)] px-2 py-1 text-white">
              <h2 id="word-modal-title" className="truncate text-xs font-bold">
                {fr ? "Imprimer" : "Print"}
              </h2>
              <W95Button
                size="icon"
                onClick={() => setWordModal(null)}
                aria-label={dict.projects.close}
              >
                <WinGlyph kind="close" />
              </W95Button>
            </div>

            <div className="p-3">
              <fieldset className="border border-[#808080] p-2.5">
                <legend className="px-1 text-[11px] font-bold">
                  {fr ? "Imprimante" : "Printer"}
                </legend>
                <div className="flex items-center gap-3">
                  <div
                    aria-hidden="true"
                    className="w95-sunken grid size-10 shrink-0 place-items-center bg-white"
                  >
                    <svg width="24" height="24" viewBox="0 0 16 16">
                      <rect x="4" y="2" width="8" height="4" fill="#fff" stroke="#000" />
                      <rect x="2" y="5" width="12" height="6" fill="#9ca3af" stroke="#000" />
                      <rect x="4" y="9" width="8" height="5" fill="#fff" stroke="#000" />
                      <circle cx="12" cy="7.5" r="0.8" fill="#16a34a" />
                    </svg>
                  </div>
                  <div className="text-[11.5px] leading-snug">
                    <p className="font-bold">HP DeskJet 690C</p>
                    <p className="text-[#404040]">
                      {fr
                        ? "Port : LPT1: · État : Prête"
                        : "Port: LPT1: · Status: Ready"}
                    </p>
                  </div>
                </div>
              </fieldset>

              {printing && (
                <div className="mt-2.5">
                  <p className="mb-1 text-[11px]">
                    {fr
                      ? "Envoi de la page 1 sur 1 vers HP DeskJet 690C…"
                      : "Spooling page 1 of 1 to HP DeskJet 690C…"}
                  </p>
                  <div className="w95-sunken h-3.5 overflow-hidden bg-white p-0.5">
                    <div className="h-full w-full animate-pulse bg-[repeating-linear-gradient(90deg,#000080_0_8px,transparent_8px_10px)]" />
                  </div>
                </div>
              )}

              <div className="mt-3 flex justify-end gap-2">
                <W95Button
                  primary
                  autoFocus
                  disabled={printing}
                  onClick={handlePrint}
                  className="px-5 disabled:opacity-60"
                >
                  {dict.word.okButton}
                </W95Button>
                <W95Button onClick={() => setWordModal(null)}>
                  {fr ? "Annuler" : "Cancel"}
                </W95Button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
