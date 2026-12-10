"use client";

import { Fragment } from "react";
import type { Locale } from "@/content/i18n";
import {
  getDictRegex,
  getEntryMap,
  GRAMMAR_1997,
  matchCase,
} from "./dictionary1997";
import { setContextMenu, useWordState } from "./wordStore";
import { cn } from "@/lib/cn";

/**
 * Découpe un texte du portfolio et souligne en rouge ondulé les anachronismes
 * post-1997 (clic ou clic droit -> menu contextuel Dictionnaire 1997).
 */
export function WordText({
  text,
  locale,
  withGrammar = false,
}: {
  text: string;
  locale: Locale;
  /** Active le soulignement vert de grammaire Word 97 si le fragment correspond */
  withGrammar?: boolean;
}) {
  const { replacements, ignored, grammarFixed, grammarIgnored, wrapPanic } =
    useWordState();

  if (withGrammar) {
    const grammar = GRAMMAR_1997[locale];
    const idx = text.indexOf(grammar.fragment);
    if (idx !== -1) {
      const before = text.slice(0, idx);
      const after = text.slice(idx + grammar.fragment.length);
      const openGrammar = (e: React.MouseEvent) => {
        if (wrapPanic) return;
        e.preventDefault();
        e.stopPropagation();
        setContextMenu({
          x: e.clientX,
          y: e.clientY,
          kind: "grammar",
          key: "grammar",
          original: grammar.fragment,
        });
      };

      return (
        <>
          {before && <WordText text={before} locale={locale} />}
          {grammarFixed ? (
            <span className="bg-[#dcfce7] px-0.5">{grammar.suggestion}</span>
          ) : grammarIgnored ? (
            grammar.fragment
          ) : (
            <span
              role="button"
              tabIndex={0}
              onClick={openGrammar}
              onContextMenu={openGrammar}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  const r = e.currentTarget.getBoundingClientRect();
                  setContextMenu({
                    x: r.left,
                    y: r.bottom + 4,
                    kind: "grammar",
                    key: "grammar",
                    original: grammar.fragment,
                  });
                }
              }}
              className="word-grammar"
            >
              {grammar.fragment}
            </span>
          )}
          {after && <WordText text={after} locale={locale} />}
        </>
      );
    }
  }

  const rx = getDictRegex(locale);
  const entryMap = getEntryMap(locale);
  const parts = text.split(rx);

  if (parts.length === 1) return <>{text}</>;

  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        const key = part.toLowerCase();
        const entry = entryMap.get(key);
        if (!entry) return <Fragment key={i}>{part}</Fragment>;

        const replaced = replacements[key];
        const isIgnored = ignored.includes(key);

        if (replaced) {
          return (
            <span key={i} className="bg-[#fef9c3] px-0.5">
              {matchCase(part, replaced)}
            </span>
          );
        }

        if (isIgnored) {
          return <Fragment key={i}>{part}</Fragment>;
        }

        const openTypo = (e: React.MouseEvent) => {
          if (wrapPanic) return;
          e.preventDefault();
          e.stopPropagation();
          setContextMenu({
            x: e.clientX,
            y: e.clientY,
            kind: "typo",
            key,
            original: part,
          });
        };

        return (
          <span
            key={i}
            role="button"
            tabIndex={0}
            onClick={openTypo}
            onContextMenu={openTypo}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                const r = e.currentTarget.getBoundingClientRect();
                setContextMenu({
                  x: r.left,
                  y: r.bottom + 4,
                  kind: "typo",
                  key,
                  original: part,
                });
              }
            }}
            className={cn("word-typo")}
          >
            {part}
          </span>
        );
      })}
    </>
  );
}
