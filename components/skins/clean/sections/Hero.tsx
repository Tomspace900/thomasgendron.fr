"use client";

import { useRef } from "react";
import type { Dictionary, Locale } from "@/content/i18n";
import { cleanCopy } from "../copy";
import { PreviewPin } from "../PreviewPin";

export function Hero({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const stageRef = useRef<HTMLElement>(null);
  const copy = cleanCopy[locale].hero;

  return (
    <section
      id="top"
      ref={stageRef}
      data-spec="Hero · conic-beam"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const el = stageRef.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--hero-mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--hero-my", `${e.clientY - r.top}px`);
      }}
      className="c-hero relative bg-c-bg px-5 pt-32 pb-24 text-center sm:px-6 sm:pt-44 sm:pb-32"
    >
      <span aria-hidden className="c-cross -bottom-[6px] -left-[6px]" />
      <span aria-hidden className="c-cross -right-[6px] -bottom-[6px]" />

      {/* Conteneur de fond clippé : évite de rogner les croix + aux coins inférieurs */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="c-hero-grid" />
        <div data-preview-hide className="c-hero-glow" />
        <div className="c-hero-beam" />
      </div>

      <PreviewPin
        noteKey="hero"
        locale={locale}
        className="top-20 left-4 sm:top-24 sm:left-10"
      />

      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center">
        <h1
          data-typo="Geist 700 · clamp(3rem,8vw,5.25rem) · -0.045em"
          className="text-5xl font-bold sm:text-7xl md:text-[calc(84px*var(--c-font-scale,1))]"
        >
          {/* Le dégradé `background-clip: text` vit sur le span interne pour ne
              jamais entrer en conflit avec `::before` / `data-typo` en X-Ray */}
          <span className="c-hero-title block">Thomas Gendron</span>
        </h1>

        <p
          data-typo="Geist Mono · 13px · tracking 0.14em"
          className="mt-5 font-geist-m text-xs tracking-[0.14em] text-c-muted uppercase sm:text-[13px]"
        >
          {copy.meta}
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#projects"
            className="c-radius-cta inline-flex h-10 items-center gap-2 bg-c-fg px-5 text-sm font-medium text-c-bg transition-colors hover:bg-c-fg-hover"
          >
            {copy.primaryCta}
            <span aria-hidden>→</span>
          </a>
          <a
            href="#contact"
            className="c-radius-cta inline-flex h-10 items-center gap-2 border border-[var(--c-border-strong)] bg-c-card/85 px-5 text-sm font-medium text-c-fg backdrop-blur-md transition-colors hover:border-c-fg"
          >
            {copy.secondaryCta}
          </a>
        </div>

        {/* Conservé uniquement pour la lecture d'accessibilité sans encombrer le visuel */}
        <span className="sr-only">{dict.hero.tagline}</span>
      </div>
    </section>
  );
}
