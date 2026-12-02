"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type TouchEvent,
} from "react";
import Image from "next/image";
import type { Dictionary, Locale } from "@/content/i18n";
import type { Project, ProjectMedia } from "@/content/projects";
import type { Skin } from "./meta";
import { cn } from "@/lib/cn";

const MOBILE_QUERY = "(max-width: 639px)";

function subscribeViewport(cb: () => void) {
  const mql = window.matchMedia(MOBILE_QUERY);
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}

function getIsMobileViewport() {
  return window.matchMedia(MOBILE_QUERY).matches;
}

function useIsMobileViewport() {
  return useSyncExternalStore(
    subscribeViewport,
    getIsMobileViewport,
    () => false,
  );
}

/**
 * Vignette de carte projet :
 * - Desktop (`sm:+`) : vignette 16:10 (triptyque, duo ou vue large).
 * - Mobile (`< sm`) : capture mobile unique si fournie (non rognée), sinon vue 16:10.
 */
export function ProjectCardCover({
  name,
  media,
  className,
  imageClassName,
}: {
  name: string;
  media: ProjectMedia;
  className?: string;
  imageClassName?: string;
}) {
  return (
    <div
      className={cn("relative w-full overflow-hidden", className)}
      style={{ backgroundColor: media.backdrop }}
    >
      {media.coverMobile ? (
        <>
          <div className="flex aspect-[4/5] w-full items-center justify-center p-2.5 sm:hidden">
            <Image
              src={media.coverMobile.src}
              alt={name}
              width={media.coverMobile.width}
              height={media.coverMobile.height}
              sizes="90vw"
              className={cn(
                "h-full w-auto rounded-xl object-contain shadow-md",
                imageClassName,
              )}
            />
          </div>
          <div className="hidden aspect-[16/10] w-full sm:block">
            <Image
              src={media.coverDesktop.src}
              alt={name}
              width={media.coverDesktop.width}
              height={media.coverDesktop.height}
              sizes="(min-width: 768px) 50vw, 100vw"
              className={cn(
                "size-full object-cover object-top",
                imageClassName,
              )}
            />
          </div>
        </>
      ) : (
        <div className="aspect-[16/10] w-full">
          <Image
            src={media.coverDesktop.src}
            alt={name}
            width={media.coverDesktop.width}
            height={media.coverDesktop.height}
            sizes="(min-width: 768px) 50vw, 100vw"
            className={cn("size-full object-cover object-top", imageClassName)}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Galerie projet unifiée Desktop + Mobile :
 * - Bande horizontale défilable à hauteur uniforme : plusieurs écrans mobiles
 *   s'affichent côte à côte (ou un écran desktop + un écran mobile), sans aucune
 *   marge vide artificielle, avec petite légende discrète sous chaque capture.
 * - Sur desktop, boutons ‹ › discrets pour faire défiler la bande à la souris.
 * - Clic / tap sur n'importe quelle capture → visionneuse plein écran (<dialog>
 *   empilé) avec bande de vignettes, clavier ←/→, swipe horizontal & swipe bas.
 */
type GalleryLabels = Pick<
  Dictionary["projects"],
  "prevImage" | "nextImage" | "zoomImage" | "close" | "captures"
>;

export function ProjectGallery({
  project,
  locale,
  skin,
  labels,
}: {
  project: Project;
  locale: Locale;
  skin: Skin;
  labels: GalleryLabels;
}) {
  const media = project.media;
  const isMobile = useIsMobileViewport();
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [chromeHidden, setChromeHidden] = useState(false);

  const lightboxRef = useRef<HTMLDialogElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const activeThumbRef = useRef<HTMLButtonElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const slides = media?.slides ?? [];
  const total = slides.length;
  const safeIndex = total > 0 ? Math.min(index, total - 1) : 0;

  const prev = useCallback(() => {
    setIndex((i) => (i - 1 + total) % total);
  }, [total]);

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % total);
  }, [total]);

  const scrollStrip = useCallback((dir: -1 | 1) => {
    const strip = stripRef.current;
    if (!strip) return;
    const step = Math.max(260, Math.round(strip.clientWidth * 0.72));
    strip.scrollBy({ left: dir * step, behavior: "smooth" });
  }, []);

  const openLightboxAt = useCallback((slideIndex: number) => {
    setIndex(slideIndex);
    setChromeHidden(false);
    setLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    const dialog = lightboxRef.current;
    if (dialog?.open) dialog.close();
    else setLightboxOpen(false);
  }, []);

  // Synchronise <dialog> natif pour la visionneuse plein écran
  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog) return;
    if (lightboxOpen && !dialog.open) {
      dialog.showModal();
    } else if (!lightboxOpen && dialog.open) {
      dialog.close();
    }
  }, [lightboxOpen]);

  // Centre la vignette active dans la bande inférieure de la visionneuse
  useEffect(() => {
    if (!lightboxOpen) return;
    activeThumbRef.current?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [lightboxOpen, safeIndex]);

  // Navigation clavier ← / → quand la visionneuse plein écran est ouverte
  useEffect(() => {
    if (!lightboxOpen || total <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, total, next, prev]);

  // Gestes tactiles dans la visionneuse : swipe horizontal = slide, swipe bas = fermer
  const handleLightboxTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const handleLightboxTouchEnd = (e: TouchEvent) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    if (!t) {
      touchStart.current = null;
      return;
    }
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;

    if (dy > 75 && Math.abs(dy) > Math.abs(dx) * 1.4) {
      closeLightbox();
      return;
    }
    if (total > 1 && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next();
      else prev();
    }
  };

  if (!media || total === 0) return null;

  const current = slides[safeIndex];
  const currentCaption = current.label[locale];
  const currentIsPortrait = current.height > current.width;

  const cardBorderClass = {
    riso: "border-2 border-ink shadow-[4px_4px_0_var(--color-ink)]",
    clean: "border border-c-border shadow-sm",
    word: "border border-black",
    markdown: "border border-[#dad5c9]",
  }[skin];

  const navBtnClass = {
    riso: "cursor-pointer border-2 border-ink bg-paper px-2.5 py-0.5 font-mono text-xs font-bold text-ink shadow-[2px_2px_0_var(--color-ink)] transition-transform hover:translate-x-px hover:translate-y-px",
    clean:
      "rounded-md border border-c-border bg-c-card px-2.5 py-0.5 text-xs font-medium text-c-fg transition-colors hover:border-c-muted",
    word: "w95-btn px-2.5 py-0.5 text-xs font-bold",
    markdown:
      "rounded border border-[#dad5c9] bg-[#f3f0e8] px-2.5 py-0.5 font-geist-m text-xs text-[#1c1b18] transition-colors hover:bg-[#eae6dc]",
  }[skin];

  const captionClass = {
    riso: "font-mono text-[11px] opacity-75",
    clean: "text-[11px] text-c-muted",
    word: "font-[Arial,Helvetica,sans-serif] text-[11px] text-[#404040]",
    markdown: "font-geist-m text-[11px] text-[#6f6b63]",
  }[skin];

  const counterClass = {
    riso: "font-mono text-xs font-bold opacity-70",
    clean: "font-geist-m text-xs text-c-muted",
    word: "font-[Arial,Helvetica,sans-serif] text-xs text-[#404040]",
    markdown: "font-geist-m text-xs text-[#858076]",
  }[skin];

  const stripBleedClass = {
    riso: "-mx-4 px-4 scroll-px-4 sm:-mx-6 sm:px-6 sm:scroll-px-6",
    clean: "-mx-4 px-4 scroll-px-4 sm:-mx-6 sm:px-6 sm:scroll-px-6",
    word: "-mx-4 px-4 scroll-px-4",
    markdown: "-mx-4 px-4 scroll-px-4 sm:-mx-5 sm:px-5 sm:scroll-px-5",
  }[skin];

  return (
    <div className="space-y-2">
      {/* Bande horizontale unifiée Desktop + Mobile (bord-à-bord dans la fiche) */}
      <div
        ref={stripRef}
        className={cn(
          "no-scrollbar flex snap-x snap-mandatory items-center gap-3 overflow-x-auto pt-1 pb-2 sm:items-start sm:gap-4",
          stripBleedClass,
        )}
      >
        {slides.map((slide, i) => {
          const portrait = slide.height > slide.width;
          const slideLabel = slide.label[locale];
          return (
            <figure
              key={slide.src}
              className="flex shrink-0 snap-start flex-col gap-1.5"
            >
              <button
                type="button"
                onClick={() => openLightboxAt(i)}
                aria-label={`${labels.zoomImage} : ${slideLabel}`}
                className={cn(
                  "group relative block shrink-0 cursor-zoom-in overflow-hidden transition-transform duration-150 hover:-translate-y-0.5",
                  portrait
                    ? "h-[min(400px,50dvh)] rounded-2xl sm:h-[380px]"
                    : "aspect-[16/10] w-[86vw] rounded-xl sm:h-[380px] sm:w-auto",
                  cardBorderClass,
                )}
                style={{ backgroundColor: media.backdrop }}
              >
                <Image
                  src={slide.src}
                  alt={`${project.name} - ${slideLabel}`}
                  width={slide.width}
                  height={slide.height}
                  sizes={
                    portrait
                      ? "(min-width: 640px) 220px, 60vw"
                      : "(min-width: 640px) 620px, 86vw"
                  }
                  className={cn(
                    portrait
                      ? "h-full w-auto max-w-none object-contain"
                      : "size-full object-cover object-top",
                  )}
                />
              </button>

              <figcaption
                className={cn(
                  "truncate px-0.5",
                  portrait ? "max-w-[175px]" : "max-w-[82vw] sm:max-w-[580px]",
                  captionClass,
                )}
              >
                {slideLabel}
              </figcaption>
            </figure>
          );
        })}
      </div>

      {/* Contrôles discrets desktop uniquement (souris sans trackpad horizontal) */}
      {total > 1 && (
        <div className="hidden items-center justify-between gap-3 sm:flex">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollStrip(-1)}
              aria-label={labels.prevImage}
              className={navBtnClass}
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => scrollStrip(1)}
              aria-label={labels.nextImage}
              className={navBtnClass}
            >
              ›
            </button>
          </div>
          <span className={cn("tabular-nums", counterClass)}>
            {total} {labels.captures}
          </span>
        </div>
      )}

      {/* =================================================================
          VISIONNEUSE PLEIN ÉCRAN (<dialog> natif empilé au-dessus de la fiche)
          ================================================================= */}
      <dialog
        ref={lightboxRef}
        onClose={() => setLightboxOpen(false)}
        aria-label={`${project.name} - ${currentCaption}`}
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-0 h-dvh max-h-none w-dvw max-w-none overflow-hidden border-0 bg-transparent p-0 backdrop:bg-black/95 backdrop:backdrop-blur-md"
      >
        {lightboxOpen && (
          <div
            className="flex h-dvh w-dvw flex-col bg-black/95 text-white select-none"
            onTouchStart={handleLightboxTouchStart}
            onTouchEnd={handleLightboxTouchEnd}
          >
            {/* Barre du haut (masquable au tap sur mobile pour immersion totale) */}
            <div
              className={cn(
                "flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3 transition-opacity duration-200 sm:px-6",
                chromeHidden &&
                  "pointer-events-none opacity-0 sm:pointer-events-auto sm:opacity-100",
              )}
            >
              <div className="flex min-w-0 items-baseline gap-2">
                <span className="hidden shrink-0 text-sm font-semibold text-white sm:inline">
                  {project.name}
                </span>
                <span aria-hidden className="hidden text-white/30 sm:inline">
                  ·
                </span>
                <span className="truncate text-xs text-white/80 sm:text-sm">
                  {currentCaption}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span className="font-mono text-xs text-white/60 tabular-nums">
                  {safeIndex + 1} / {total}
                </span>
                <button
                  type="button"
                  onClick={closeLightbox}
                  autoFocus
                  aria-label={labels.close}
                  className="grid size-8 cursor-pointer place-items-center rounded-full border border-white/20 bg-white/10 text-xs font-medium text-white transition-colors hover:bg-white/20"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Image plein écran */}
            <div
              className="relative flex min-h-0 flex-1 items-center justify-center px-1 py-2 sm:px-16 sm:py-4"
              onClick={(e) => {
                if (e.target === e.currentTarget) closeLightbox();
              }}
            >
              {total > 1 && (
                <button
                  type="button"
                  onClick={prev}
                  aria-label={labels.prevImage}
                  className="absolute left-3 z-10 hidden size-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/60 text-xl text-white transition-colors hover:bg-white/20 sm:flex"
                >
                  ‹
                </button>
              )}

              <Image
                key={current.src}
                src={current.src}
                alt={`${project.name} - ${currentCaption}`}
                width={current.width}
                height={current.height}
                sizes="96vw"
                priority
                onClick={() => {
                  if (isMobile) setChromeHidden((v) => !v);
                }}
                style={
                  currentIsPortrait
                    ? {
                        height: isMobile
                          ? "calc(100dvh - 136px)"
                          : "min(calc(100dvh - 172px), 860px)",
                        width: "auto",
                        maxWidth: "96vw",
                      }
                    : {
                        width: isMobile
                          ? "96vw"
                          : "min(88vw, 1380px, calc((100dvh - 172px) * 1.6))",
                        height: "auto",
                        maxHeight: "calc(100dvh - 140px)",
                      }
                }
                className={cn(
                  "border border-white/15 object-contain shadow-2xl",
                  currentIsPortrait ? "rounded-2xl" : "rounded-lg",
                )}
              />

              {total > 1 && (
                <button
                  type="button"
                  onClick={next}
                  aria-label={labels.nextImage}
                  className="absolute right-3 z-10 hidden size-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/60 text-xl text-white transition-colors hover:bg-white/20 sm:flex"
                >
                  ›
                </button>
              )}
            </div>

            {/* Bande de vignettes cliquables en bas */}
            {total > 1 && (
              <div
                className={cn(
                  "shrink-0 border-t border-white/10 bg-black/65 px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-opacity duration-200 sm:px-6",
                  chromeHidden &&
                    "pointer-events-none opacity-0 sm:pointer-events-auto sm:opacity-100",
                )}
              >
                <div className="no-scrollbar mx-auto flex max-w-5xl items-center gap-2 overflow-x-auto pb-0.5">
                  {slides.map((slide, i) => {
                    const active = i === safeIndex;
                    const thumbPortrait = slide.height > slide.width;
                    return (
                      <button
                        key={slide.src}
                        ref={active ? activeThumbRef : undefined}
                        type="button"
                        onClick={() => setIndex(i)}
                        aria-label={`${i + 1} / ${total} - ${slide.label[locale]}`}
                        aria-current={active ? "true" : undefined}
                        className={cn(
                          "relative shrink-0 cursor-pointer overflow-hidden rounded border-2 transition-all",
                          thumbPortrait
                            ? "h-12 w-7 sm:h-14 sm:w-8"
                            : "h-11 w-[70px] sm:h-12 sm:w-[76px]",
                          active
                            ? "border-white opacity-100 ring-1 ring-white/50"
                            : "border-white/15 opacity-50 hover:opacity-90",
                        )}
                      >
                        <Image
                          src={slide.src}
                          alt={slide.label[locale]}
                          width={slide.width}
                          height={slide.height}
                          sizes="96px"
                          className="size-full object-cover object-top"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
