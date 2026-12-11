"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { SectionShell } from "../SectionShell";
import { PreviewPin } from "../PreviewPin";
import { Button } from "../ui/button";
import { CameraIcon, MapPinIcon } from "../ui/icons";
import type { Dictionary, Locale } from "@/content/i18n";
import { isLandscape, type Photo } from "@/content/photos";
import { usePhotoGallery } from "@/lib/hooks/usePhotoGallery";
import { cn } from "@/lib/cn";
import { cleanCopy } from "../copy";
import { pushCleanLog, updateSpotlightGroup } from "../runtime";

/**
 * Mosaïque Geist : paysages sur deux colonnes, bordure spotlight 1px,
 * métadonnées boîtier en Geist Mono et lightbox <dialog> native au clic.
 */
export function Photos({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const copy = cleanCopy[locale].photos;
  const gridRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);
  const [lightbox, setLightbox] = useState<Photo | null>(null);
  const { visible, expanded, hiddenCount, spanLast, toggle, anchorRef } =
    usePhotoGallery();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (lightbox && !dialog.open) {
      dialog.showModal();
    } else if (!lightbox && dialog.open) {
      dialog.close();
    }
  }, [lightbox]);

  return (
    <SectionShell
      id="photos"
      icon={<CameraIcon size={17} />}
      number={dict.photos.number}
      title={dict.photos.title}
      spec="SectionShell#photos · dense-grid"
      pin={
        <PreviewPin
          noteKey="photos"
          locale={locale}
          align="right"
          className="top-14 right-4 sm:top-16 sm:right-6"
        />
      }
    >
      <div
        ref={gridRef}
        onPointerMove={(e) => updateSpotlightGroup(gridRef.current, e)}
        className="c-spot-group grid auto-rows-[210px] grid-flow-dense grid-cols-2 gap-4 sm:auto-rows-[260px] lg:auto-rows-[300px] lg:grid-cols-3"
      >
        {visible.map((photo, i) => {
          const wide =
            isLandscape(photo) || (spanLast && i === visible.length - 1);
          const orientation = isLandscape(photo)
            ? copy.landscape
            : copy.portrait;
          return (
            <figure
              key={photo.file}
              data-spec={`Photo · ${wide ? "2col" : "1col"} · ${photo.width}×${photo.height}`}
              className={cn("c-spot-card", wide && "col-span-2")}
            >
              <button
                type="button"
                onClick={() => {
                  setLightbox(photo);
                  pushCleanLog("PHOTO", `lightbox -> ${photo.location}`, "info");
                }}
                aria-label={`${photo.location}${photo.date ? ` (${photo.date.slice(0, 4)})` : ""} : ${dict.projects.zoomImage}`}
                className="c-spot-inner group relative block size-full text-left"
              >
                <Image
                  src={photo.file}
                  alt={photo.alt[locale]}
                  width={photo.width}
                  height={photo.height}
                  sizes={
                    wide
                      ? "(min-width: 1024px) 66vw, 100vw"
                      : "(min-width: 1024px) 33vw, 50vw"
                  }
                  className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 border-t border-white/10 bg-black/55 px-3 py-2 text-xs text-white backdrop-blur-md">
                  <span className="flex min-w-0 items-center gap-1.5 truncate font-medium">
                    <MapPinIcon size={13} className="shrink-0 text-white/70" />
                    <span className="truncate">{photo.location}</span>
                    {photo.date && (
                      <span className="shrink-0 text-white/65">
                        · {photo.date.slice(0, 4)}
                      </span>
                    )}
                  </span>
                  <span className="hidden shrink-0 font-geist-m text-[10px] text-white/60 sm:inline">
                    {orientation}
                  </span>
                </figcaption>
              </button>
            </figure>
          );
        })}
      </div>

      {hiddenCount > 0 && (
        <div ref={anchorRef} className="mt-6 text-center">
          <Button
            type="button"
            variant="outline"
            onClick={toggle}
            aria-expanded={expanded}
          >
            {expanded
              ? dict.photos.showLess
              : `${dict.photos.showMore} (+${hiddenCount})`}
          </Button>
        </div>
      )}

      {/* Lightbox Geist native <dialog> avec fallback Safari fiable (pointerdown + pointerup hors contenu) */}
      <dialog
        ref={dialogRef}
        onClose={() => setLightbox(null)}
        onPointerDown={(e) => {
          pressedOutsideRef.current = e.target === dialogRef.current;
        }}
        onPointerUp={(e) => {
          if (pressedOutsideRef.current && e.target === dialogRef.current) {
            setLightbox(null);
          }
          pressedOutsideRef.current = false;
        }}
        aria-label={lightbox?.location ?? dict.photos.title}
        {...({ closedby: "any" } as Record<string, string>)}
        className="c-radius m-auto max-h-[92dvh] max-w-[min(92vw,1080px)] overflow-hidden border border-[#2c2c2c] bg-[#0a0a0a] p-0 text-[#ededed] shadow-2xl backdrop:bg-black/80 backdrop:backdrop-blur-md"
      >
        {lightbox && (
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 text-xs">
              <div className="flex items-center gap-2 font-geist-m text-white/80">
                <MapPinIcon size={13} className="text-white/55" />
                <span>{lightbox.location}</span>
                {lightbox.date && (
                  <span className="text-white/50">
                    · {lightbox.date.slice(0, 4)}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                autoFocus
                aria-label={copy.close}
                className="grid size-7 place-items-center rounded-md border border-white/15 bg-white/5 text-white/85 transition-colors hover:bg-white/15"
              >
                ✕
              </button>
            </div>
            <div className="relative flex max-h-[78dvh] items-center justify-center bg-black p-2 sm:p-4">
              <Image
                src={lightbox.file}
                alt={lightbox.alt[locale]}
                width={lightbox.width}
                height={lightbox.height}
                sizes="92vw"
                className="max-h-[74dvh] w-auto rounded-lg object-contain"
              />
            </div>
            <p className="border-t border-white/10 px-4 py-2.5 text-xs text-white/65">
              {lightbox.alt[locale]}
            </p>
          </div>
        )}
      </dialog>
    </SectionShell>
  );
}
