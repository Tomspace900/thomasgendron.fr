"use client";

import { useState } from "react";
import { locales, type Dictionary, type Locale } from "@/content/i18n";
import { cn } from "@/lib/cn";
import { useCookieSwitch } from "@/lib/hooks/useCookieSwitch";
import { setMarkdownMode, useMarkdownMode } from "./modeStore";

type HeaderBarProps = {
  dict: Dictionary;
  locale: Locale;
  rawMarkdown: string;
  approxTokens: number;
  sizeKb: string;
};

export function HeaderBar({
  dict,
  locale,
  rawMarkdown,
  approxTokens,
  sizeKb,
}: HeaderBarProps) {
  const mode = useMarkdownMode();
  const { apply, isPending } = useCookieSwitch();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(rawMarkdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Presse-papiers indisponible (contexte non sécurisé / refus)
    }
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#e6e2d8] bg-[#f3f0e8]/95 font-geist-m text-xs text-[#6f6b63] backdrop-blur-sm">
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-60 focus:rounded focus:bg-[#1c1b18] focus:px-3 focus:py-1.5 focus:text-[#faf9f6]"
      >
        {dict.header.skipToContent}
      </a>

      <div className="mx-auto flex max-w-[780px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 sm:px-6">
        {/* Identité du fichier + stats */}
        <div className="flex items-center gap-3">
          <a
            href="#top"
            className="font-semibold text-[#1c1b18] transition-colors hover:text-[#1d4ed8]"
          >
            {dict.markdown.fileName}
          </a>
          <span className="hidden text-[11px] text-[#858076] sm:inline">
            ~{approxTokens} {dict.markdown.tokensLabel} · {sizeKb} KB
          </span>
        </div>

        {/* Actions : Brut ↔ Rendu, Copier .md, /llms.txt, FR/EN */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div
            role="group"
            aria-label={locale === "fr" ? "Mode d'affichage" : "View mode"}
            className="inline-flex rounded border border-[#dad5c9] bg-[#faf9f6] p-0.5"
          >
            <button
              type="button"
              onClick={() => setMarkdownMode("raw")}
              aria-pressed={mode === "raw"}
              className={cn(
                "rounded-[3px] px-2 py-0.5 text-[11px] transition-colors",
                mode === "raw"
                  ? "bg-[#1c1b18] font-semibold text-[#faf9f6]"
                  : "text-[#6f6b63] hover:text-[#1c1b18]",
              )}
            >
              {dict.markdown.raw}
            </button>
            <button
              type="button"
              onClick={() => setMarkdownMode("rendered")}
              aria-pressed={mode === "rendered"}
              className={cn(
                "rounded-[3px] px-2 py-0.5 text-[11px] transition-colors",
                mode === "rendered"
                  ? "bg-[#1c1b18] font-semibold text-[#faf9f6]"
                  : "text-[#6f6b63] hover:text-[#1c1b18]",
              )}
            >
              {dict.markdown.rendered}
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="rounded border border-[#dad5c9] bg-[#faf9f6] px-2 py-1 text-[11px] text-[#1c1b18] transition-colors hover:border-[#9a958b] hover:bg-[#eeebe3]"
          >
            {copied ? `${dict.markdown.copied} ✓` : dict.markdown.copy}
          </button>

          <a
            href="/llms.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden text-[11px] text-[#55524b] underline decoration-[#c9c3b6] underline-offset-3 transition-colors hover:text-[#1d4ed8] hover:decoration-[#1d4ed8] sm:inline"
          >
            /llms.txt ↗
          </a>

          <div
            className={cn(
              "inline-flex items-center gap-1 border-l border-[#dad5c9] pl-2 text-[11px]",
              isPending && "opacity-60",
            )}
          >
            {locales.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => item !== locale && apply("locale", item)}
                aria-pressed={item === locale}
                className={cn(
                  "px-1 py-0.5 uppercase transition-colors",
                  item === locale
                    ? "font-bold text-[#1c1b18]"
                    : "text-[#858076] hover:text-[#1c1b18]",
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
