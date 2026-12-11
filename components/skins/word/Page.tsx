"use client";

import { Fragment, useRef, useState } from "react";
import { DocHeading } from "./DocHeading";
import { Debrief } from "./Debrief";
import { PhotoCollage } from "./PhotoCollage";
import { ProjectsList } from "./ProjectsList";
import { WordText } from "./WordText";
import type { PageProps } from "../types";
import { AddToContacts } from "@/components/system/AddToContacts";
import { experience } from "@/content/experience";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import {
  cycleWordArt,
  resetWrapPanic,
  selectPhoto,
  setIndentPx,
  useWordState,
} from "./wordStore";

const RULER_TICKS = Array.from({ length: 16 }, (_, i) => i + 1);

/**
 * Tout le site est un seul document : une feuille blanche posée sur le gris
 * de l'espace de travail Word 97, précédée de sa règle en cm et de ses 4
 * repères de marges en L.
 */
export function Page({ dict, locale, personas, contactQr }: PageProps) {
  const state = useWordState();
  const [draggingRuler, setDraggingRuler] = useState(false);
  const rulerDragRef = useRef<{ startX: number; startIndent: number } | null>(
    null,
  );
  const marqueeText =
    Array(6).fill(dict.contact.marquee).join(" ✳\uFE0E ") + " ✳\uFE0E\u00A0";

  function handleRulerPointerDown(e: React.PointerEvent<HTMLButtonElement>) {
    e.stopPropagation();
    rulerDragRef.current = { startX: e.clientX, startIndent: state.indentPx };
    setDraggingRuler(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture indisponible */
    }
  }

  function handleRulerPointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    const drag = rulerDragRef.current;
    if (!drag) return;
    setIndentPx(drag.startIndent + (e.clientX - drag.startX) / (state.zoom / 100));
  }

  function handleRulerPointerEnd() {
    rulerDragRef.current = null;
    setDraggingRuler(false);
  }

  const has1997Banner =
    Object.keys(state.replacements).length > 0 || state.grammarFixed;

  function handleSheetClick(e: React.MouseEvent<HTMLDivElement>) {
    if (state.wrapPanic) {
      resetWrapPanic(true);
      return;
    }

    const target = e.target as HTMLElement | null;
    if (!target?.closest("[data-word-photo]")) {
      if (state.selectedPhoto) selectPhoto(null);
    }

    if (state.highlightMode && !target?.closest("a, button, [role='button']")) {
      const block = target?.closest("p, td");
      if (block) {
        block.toggleAttribute("data-word-hl");
      }
    }
  }

  return (
    <div
      className={cn(
        "word-workspace overflow-x-clip px-2 pb-16 sm:px-6",
        state.view !== "word" && "hidden",
        has1997Banner ? "pt-[116px] md:pt-[134px]" : "pt-[76px] md:pt-[104px]",
      )}
    >
      <div
        style={state.zoom !== 100 ? { zoom: state.zoom / 100 } : undefined}
        className={cn(
          "word-zoom-wrap mx-auto",
          state.zoom === 112
            ? state.wideSheet
              ? "max-w-[min(960px,calc((100vw-48px)/1.12))]"
              : "max-w-[min(820px,calc((100vw-48px)/1.12))]"
            : state.wideSheet
              ? "max-w-[960px]"
              : "max-w-[820px]",
        )}
      >
        {/* Règle graduée en cm interactive en haut de feuille */}
        {state.showRuler && (
          <div className="word-ruler relative flex h-6 items-center overflow-visible border border-b-0 border-black/45 bg-[#c0c0c0] font-[Arial,Helvetica,sans-serif] text-[9px] text-[#222] select-none">
            <div className="h-full w-5 shrink-0 border-r border-[#555] bg-[#9a9a9a] sm:w-16" />
            <div className="relative flex h-4 flex-1 items-center border-t border-[#808080] border-b border-b-white bg-white">
              {RULER_TICKS.map((cm) => (
                <span
                  key={cm}
                  aria-hidden="true"
                  className="relative flex h-full flex-1 items-center justify-center before:absolute before:top-0.5 before:bottom-0.5 before:left-0 before:w-px before:bg-[#888] before:content-['']"
                >
                  {cm}
                </span>
              ))}

              {/* Triangle de retrait draggable */}
              <button
                type="button"
                aria-label={
                  locale === "fr"
                    ? "Glisser pour modifier le retrait de marge (double-clic pour réinitialiser)"
                    : "Drag to adjust left margin indent (double-click to reset)"
                }
                title={
                  locale === "fr"
                    ? "Glisser pour déplacer la marge (double-clic : réinitialiser)"
                    : "Drag to adjust margin (double-click to reset)"
                }
                style={{ left: `${state.indentPx - 6}px` }}
                onPointerDown={handleRulerPointerDown}
                onPointerMove={handleRulerPointerMove}
                onPointerUp={handleRulerPointerEnd}
                onPointerCancel={handleRulerPointerEnd}
                onDoubleClick={() => setIndentPx(0)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") {
                    e.preventDefault();
                    setIndentPx(state.indentPx + 8);
                  } else if (e.key === "ArrowLeft") {
                    e.preventDefault();
                    setIndentPx(state.indentPx - 8);
                  } else if (e.key === "Home") {
                    e.preventDefault();
                    setIndentPx(0);
                  }
                }}
                className="absolute -top-1 z-20 flex size-3.5 cursor-ew-resize items-start justify-center bg-transparent p-0 touch-none"
              >
                <span className="size-0 border-x-[6px] border-t-[8px] border-x-transparent border-t-[#303030]" />
              </button>

              {/* Trait guide vertical pointillé pendant le glissement */}
              {draggingRuler && (
                <span
                  aria-hidden="true"
                  style={{ left: `${state.indentPx}px` }}
                  className="pointer-events-none absolute top-4 z-30 h-[80vh] border-l border-dashed border-[#000080]/70"
                />
              )}
            </div>
            <div className="h-full w-5 shrink-0 border-l border-[#555] bg-[#9a9a9a] sm:w-16" />
          </div>
        )}

        {/* Feuille A4 blanche */}
        <div
          onClick={handleSheetClick}
          style={
            state.indentPx > 0
              ? ({ "--word-indent": `${state.indentPx}px` } as React.CSSProperties)
              : undefined
          }
          className={cn(
            "word-sheet relative border border-black/35 bg-white px-5 py-10 text-[15px] leading-relaxed shadow-[3px_3px_8px_rgba(0,0,0,0.45)] sm:px-16 sm:py-12",
            state.font === "arial" && "word-font-arial",
            state.font === "courier" && "word-font-courier",
            state.font === "comic" && "word-font-comic",
            state.bold && "word-doc-bold",
            state.italic && "word-doc-italic",
            state.underline && "word-doc-underline",
            state.highlightMode && "word-highlight-mode",
            state.showMarks && "word-show-marks",
            state.wrapPanic && "word-wrap-panic",
          )}
        >
          {/* 4 repères de marges en L gris clair aux coins de la feuille */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-5 left-2.5 size-4 border-r border-b border-[#b5b5b5] sm:top-7 sm:left-11"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-5 right-2.5 size-4 border-b border-l border-[#b5b5b5] sm:top-7 sm:right-11"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 left-2.5 size-4 border-t border-r border-[#b5b5b5] sm:bottom-7 sm:left-11"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 bottom-5 size-4 border-t border-l border-[#b5b5b5] sm:right-11 sm:bottom-7"
          />

          {/* --- En-tête du document : direct sur le WordArt Thomas Gendron --- */}
          <section id="top" className="text-center">
            <h1
              role="button"
              tabIndex={0}
              onClick={(e) => {
                if (state.wrapPanic) return;
                e.stopPropagation();
                cycleWordArt();
              }}
              onKeyDown={(e) => {
                if (state.wrapPanic) return;
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  cycleWordArt();
                }
              }}
              title={
                locale === "fr"
                  ? "Cliquer pour changer de style WordArt"
                  : "Click to switch WordArt style"
              }
              className={cn(
                "inline-block cursor-pointer py-3 text-[13vw] leading-none select-none sm:text-7xl",
                state.wordArt === "rainbow" && "wordart",
                state.wordArt === "chrome" && "wordart-chrome",
                state.wordArt === "fire" && "wordart-fire",
                state.wordArt === "gold" && "wordart-gold",
              )}
            >
              Thomas Gendron
            </h1>
          </section>

          <div aria-hidden="true" className="word-section-break">
            {locale === "fr"
              ? "Saut de section (continu)"
              : "Section Break (Continuous)"}
          </div>

          {/* --- 1. En bref --- */}
          <section>
            <DocHeading
              id="about"
              number={dict.about.number}
              title={dict.about.title}
            />
            {dict.about.body.map((paragraph, i) => (
              <p
                key={i}
                className="word-doc-p mb-2 text-justify indent-8 last:mb-0"
              >
                <WordText text={paragraph} locale={locale} />
              </p>
            ))}
          </section>

          <div aria-hidden="true" className="word-section-break">
            {locale === "fr"
              ? "Saut de section (continu)"
              : "Section Break (Continuous)"}
          </div>

          {/* --- 2. Projets --- */}
          <section>
            <DocHeading
              id="projects"
              number={dict.projects.number}
              title={dict.projects.title}
            />
            <ProjectsList dict={dict} locale={locale} />
          </section>

          <div aria-hidden="true" className="word-section-break">
            {locale === "fr"
              ? "Saut de section (continu)"
              : "Section Break (Continuous)"}
          </div>

          {/* --- 3. Parcours --- */}
          <section>
            <DocHeading
              id="experience"
              number={dict.experience.number}
              title={dict.experience.title}
            />
            <div className="overflow-x-auto">
              <table className="word-exp-table w-full border-collapse text-[14px]">
                <tbody>
                  {experience.map((entry) => (
                    <Fragment key={entry.slug}>
                      <tr>
                        <td className="border border-black px-2 py-1.5 align-top font-bold sm:whitespace-nowrap">
                          {entry.period[locale]}
                        </td>
                        <td className="border border-black px-2 py-1.5 align-top">
                          <WordText
                            text={entry.title[locale]}
                            locale={locale}
                          />
                        </td>
                        <td className="border border-black px-2 py-1.5 align-top italic">
                          {entry.place[locale]}
                        </td>
                      </tr>
                      <tr>
                        <td
                          colSpan={3}
                          className="border border-black px-2 py-1.5 text-[13px]"
                        >
                          <WordText
                            text={entry.description[locale]}
                            locale={locale}
                          />
                        </td>
                      </tr>
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[14px]">
              <a
                href={site.cvPath}
                download="Thomas_Gendron_CV_2026.pdf"
                className="word-link"
              >
                {dict.contact.cvButton}
              </a>{" "}
              <span className="text-[13px] italic">(.pdf, 1 page)</span>
            </p>
          </section>

          <div aria-hidden="true" className="word-section-break">
            {locale === "fr"
              ? "Saut de section (continu)"
              : "Section Break (Continuous)"}
          </div>

          {/* --- 4. Photos : collage brut, sélection 8 poignées + drag-to-break --- */}
          <section>
            <DocHeading
              id="photos"
              number={dict.photos.number}
              title={dict.photos.title}
            />
            <PhotoCollage dict={dict} locale={locale} />
          </section>

          <div aria-hidden="true" className="word-section-break">
            {locale === "fr"
              ? "Saut de section (continu)"
              : "Section Break (Continuous)"}
          </div>

          {/* --- 5. Le mot de la fin, écrit d'après la visite --- */}
          <section>
            <DocHeading
              id="debrief"
              number={dict.debrief.number}
              title={dict.debrief.title}
            />
            <Debrief dict={dict} />
          </section>

          <div aria-hidden="true" className="word-section-break">
            {locale === "fr"
              ? "Saut de section (continu)"
              : "Section Break (Continuous)"}
          </div>

          {/* --- 6. Contact --- */}
          <section>
            <DocHeading
              id="contact"
              number={dict.contact.number}
              title={dict.contact.title}
            />
            <p className="word-doc-p">
              <WordText
                text={dict.contact.catch}
                locale={locale}
                withGrammar
              />
            </p>
            <ul className="mt-2 list-disc pl-8">
              <li className="mb-1">
                <a href={`mailto:${site.email}`} className="word-link">
                  {dict.contact.emailButton}
                </a>
              </li>
              <li className="mb-1">
                <a
                  href={site.cvPath}
                  download="Thomas_Gendron_CV_2026.pdf"
                  className="word-link"
                >
                  {dict.contact.cvButton}
                </a>{" "}
                <span className="text-[13px] italic">(.pdf, 1 page)</span>
              </li>
              <li className="mb-1">
                <AddToContacts
                  locale={locale}
                  qrSvg={contactQr}
                  qrHint={dict.contact.qrHint}
                  className="word-link"
                  panelClassName="w95-raised font-[Arial,Helvetica,sans-serif] text-[12px] text-black"
                >
                  {dict.contact.addContact}
                </AddToContacts>{" "}
                <span className="text-[13px] italic">(.vcf)</span>
              </li>
              {personas.map((p) => (
                <li key={p.key} className="mb-1">
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noreferrer"
                    className="word-link"
                  >
                    {p.label}
                  </a>{" "}
                  - {p.tagline}
                </li>
              ))}
            </ul>
          </section>

          {/* --- Objet inséré : la balise <marquee>, dans son habitat naturel --- */}
          <div className="mt-8 overflow-hidden border-2 border-black bg-[#c0c0c0] py-1">
            <div className="flex w-max animate-marquee text-[13px] font-bold whitespace-nowrap">
              <span>{marqueeText}</span>
              <span aria-hidden="true">{marqueeText}</span>
            </div>
          </div>

          {/* --- Fin du document --- */}
          <hr className="mt-10 border-t border-black" />
          <p className="mt-3 text-center text-[13px] italic">
            © {new Date().getFullYear()} - {dict.footer.credits}
          </p>
        </div>
      </div>
    </div>
  );
}
