"use client";

import { useState } from "react";
import Image from "next/image";
import { photos } from "@/content/photos";
import type { Dictionary, Locale } from "@/content/i18n";
import { useExpandable } from "@/lib/hooks/useExpandable";
import type { MarkdownMode } from "./modeStore";

const INITIAL_COUNT = 6;

export function PhotosSection({
  dict,
  locale,
  mode,
}: {
  dict: Dictionary;
  locale: Locale;
  mode: MarkdownMode;
}) {
  const { expanded, toggle, anchorRef } = useExpandable("tg:gallery-expanded");
  const [showInlineImages, setShowInlineImages] = useState(false);

  const visible = expanded ? photos : photos.slice(0, INITIAL_COUNT);
  const hiddenCount = photos.length - INITIAL_COUNT;

  if (mode === "rendered") {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {visible.map((photo) => (
            <figure
              key={photo.file}
              className="overflow-hidden rounded-md border border-[#e6e2d8] bg-[#f3f0e8]/50"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#eeebe3]">
                <Image
                  src={photo.file}
                  alt={photo.alt[locale]}
                  fill
                  sizes="(max-width: 640px) 100vw, 340px"
                  className="object-cover"
                />
              </div>
              <figcaption className="flex items-baseline justify-between gap-2 px-3 py-2 font-geist-m text-[11px] text-[#6f6b63]">
                <span className="truncate text-[#1c1b18]">
                  {photo.alt[locale]}
                </span>
                <span className="shrink-0 text-[#858076]">
                  {photo.date?.slice(0, 4)}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div ref={anchorRef}>
          <button
            type="button"
            onClick={toggle}
            aria-expanded={expanded}
            className="rounded border border-[#dad5c9] bg-[#f3f0e8] px-3 py-1.5 font-geist-m text-xs text-[#1c1b18] transition-colors hover:border-[#9a958b] hover:bg-[#eae6dc]"
          >
            {expanded
              ? dict.photos.showLess
              : `${dict.photos.showMore} (+${hiddenCount})`}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <button
          type="button"
          onClick={() => setShowInlineImages((v) => !v)}
          aria-pressed={showInlineImages}
          className="rounded border border-[#dad5c9] bg-[#f3f0e8] px-2.5 py-1 text-[11px] text-[#1c1b18] transition-colors hover:border-[#9a958b] hover:bg-[#eae6dc]"
        >
          {showInlineImages
            ? `[×] ${dict.markdown.hideImages}`
            : `[+] ${dict.markdown.showImages}`}
        </button>
      </div>

      <ul className="space-y-3">
        {visible.map((photo) => {
          const year = photo.date?.slice(0, 4);
          return (
            <li key={photo.file} className="space-y-2">
              <div className="break-words text-[13px] leading-6">
                <span className="text-[#9a958b]">![</span>
                <span className="text-[#1c1b18]">{photo.alt[locale]}</span>
                <span className="text-[#9a958b]">](</span>
                <a
                  href={photo.file}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#00875a] underline decoration-[#00875a]/30 underline-offset-3 hover:decoration-[#00875a]"
                >
                  {photo.file}
                </a>
                <span className="text-[#9a958b]">)</span>{" "}
                <span className="text-xs text-[#858076]">
                  &lt;!-- {photo.location}
                  {year ? ` · ${year}` : ""} --&gt;
                </span>
              </div>

              {showInlineImages && (
                <div className="relative aspect-[4/3] max-w-sm overflow-hidden rounded border border-[#e6e2d8] bg-[#eeebe3]">
                  <Image
                    src={photo.file}
                    alt={photo.alt[locale]}
                    fill
                    sizes="(max-width: 640px) 100vw, 384px"
                    className="object-cover"
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div ref={anchorRef} className="pt-1">
        <button
          type="button"
          onClick={toggle}
          aria-expanded={expanded}
          className="text-xs text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
        >
          [
          {expanded
            ? dict.photos.showLess
            : `${dict.photos.showMore} (+${hiddenCount})`}
          ]
        </button>
      </div>
    </div>
  );
}
