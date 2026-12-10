"use client";

import { useRef } from "react";
import Image from "next/image";
import type { Dictionary, Locale } from "@/content/i18n";
import { isLandscape } from "@/content/photos";
import { usePhotoGallery } from "@/lib/hooks/usePhotoGallery";
import { cn } from "@/lib/cn";
import { W95Button } from "./Win95UI";
import { useWordConcierge } from "./wordConcierge";
import {
  resetWrapPanic,
  selectPhoto,
  triggerWrapPanic,
  useWordState,
} from "./wordStore";

const HANDLE_POSITIONS = [
  "-top-1 -left-1",
  "-top-1 left-1/2 -translate-x-1/2",
  "-top-1 -right-1",
  "top-1/2 -right-1 -translate-y-1/2",
  "-bottom-1 -right-1",
  "-bottom-1 left-1/2 -translate-x-1/2",
  "-bottom-1 -left-1",
  "top-1/2 -left-1 -translate-y-1/2",
] as const;

/**
 * Collage brut : clic = sélection Word 97 (8 poignées noires).
 * Cliquer-glisser une image casse toute la mise en page ; re-cliquer remet tout en ordre.
 */
export function PhotoCollage({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const { visible, expanded, hiddenCount, spanLast, toggle, anchorRef } =
    usePhotoGallery("(min-width: 640px)");
  const { selectedPhoto, wrapPanic } = useWordState();
  const remark = useWordConcierge(locale);
  const dragRef = useRef<{ x: number; y: number; triggered: boolean } | null>(
    null,
  );
  const swallowClickRef = useRef(false);

  function handlePointerDown(
    e: React.PointerEvent<HTMLDivElement>,
    file: string,
  ) {
    // Souris uniquement : sur mobile/tactile on laisse le scroll 100 % natif
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    if (wrapPanic) {
      e.stopPropagation();
      resetWrapPanic(false);
      return;
    }
    e.stopPropagation();
    selectPhoto(file);
    dragRef.current = { x: e.clientX, y: e.clientY, triggered: false };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture indisponible */
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d || d.triggered) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) >= 6) {
      d.triggered = true;
      swallowClickRef.current = true;
      triggerWrapPanic();
      remark("wrapPanic");
    }
  }

  function endDrag() {
    dragRef.current = null;
  }

  return (
    <div>
      {/* Hauteur de rangée fixe pour un collage sans décrochage */}
      <div className="grid auto-rows-[180px] grid-flow-dense grid-cols-2 gap-1 sm:auto-rows-[240px] sm:grid-cols-3">
        {visible.map((photo, i) => {
          const isWide =
            isLandscape(photo) || (spanLast && i === visible.length - 1);
          const isSelected = selectedPhoto === photo.file;

          return (
            <div
              key={photo.file}
              data-word-photo
              data-selected={isSelected ? "true" : undefined}
              onPointerDown={(e) => handlePointerDown(e, photo.file)}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onClick={(e) => {
                if (swallowClickRef.current) {
                  swallowClickRef.current = false;
                  e.stopPropagation();
                }
              }}
              className={cn(
                "word-photo-item relative select-none transition-transform duration-300",
                isWide && "col-span-2",
                isSelected && "z-10 outline-1 outline-dashed outline-black outline-offset-1",
              )}
            >
              <Image
                src={photo.file}
                alt={`${dict.word.figure} ${i + 1} - ${photo.alt[locale]}`}
                title={
                  photo.date
                    ? `${photo.location} (${photo.date.slice(0, 4)})`
                    : photo.location
                }
                width={photo.width}
                height={photo.height}
                draggable={false}
                sizes={
                  isWide
                    ? "(min-width: 640px) 66vw, 100vw"
                    : "(min-width: 640px) 33vw, 50vw"
                }
                className="pointer-events-none size-full border border-black object-cover"
              />
              {isSelected &&
                HANDLE_POSITIONS.map((pos, idx) => (
                  <span
                    key={idx}
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute z-20 size-[7px] border border-white bg-black",
                      pos,
                    )}
                  />
                ))}
            </div>
          );
        })}
      </div>

      {hiddenCount > 0 && (
        <p
          ref={anchorRef}
          className="mt-3 text-center font-[Arial,Helvetica,sans-serif]"
        >
          <W95Button className="font-bold" onClick={toggle}>
            {expanded
              ? dict.photos.showLess
              : `${dict.photos.showMore} (+${hiddenCount})`}
          </W95Button>
        </p>
      )}
    </div>
  );
}
