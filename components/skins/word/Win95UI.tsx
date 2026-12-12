"use client";

import {
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

export type W95ButtonSize = "md" | "sm" | "icon" | "dock" | "tool";

const SIZE_CLASSES: Record<W95ButtonSize, string> = {
  md: "w95-btn px-2.5 py-0.5 text-[12px]",
  sm: "w95-btn w95-btn-sm inline-flex h-[24px] min-w-[24px] items-center justify-center text-[11.5px] leading-none",
  icon: "w95-icon-btn size-5 shrink-0 leading-none",
  dock: "w95-btn w95-btn-dock inline-flex h-8 items-center gap-1.5 text-[12.5px] leading-none",
  tool: "word-tool inline-flex h-[22px] min-w-[22px] items-center justify-center text-[12px] leading-none",
};

/** Glyphes géométriques SVG parfaitement centrés pour les boutons de fenêtre Win95. */
export function WinGlyph({ kind }: { kind: "min" | "max" | "close" }) {
  if (kind === "min") {
    return (
      <svg width="9" height="9" viewBox="0 0 9 9" aria-hidden="true">
        <rect x="1" y="6.5" width="7" height="1.5" fill="currentColor" />
      </svg>
    );
  }
  if (kind === "max") {
    return (
      <svg width="9" height="9" viewBox="0 0 9 9" aria-hidden="true">
        <rect
          x="1"
          y="1"
          width="7"
          height="7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <rect x="1" y="1" width="7" height="2" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg width="9" height="9" viewBox="0 0 9 9" aria-hidden="true">
      <path
        d="M1.5 1.5 L7.5 7.5 M7.5 1.5 L1.5 7.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
      />
    </svg>
  );
}

/**
 * Bouton Win95 homogène :
 * - `md` / `sm` / `dock` : relief 2px Win95
 * - `icon` : bouton carré parfaitement centré (sans padding horizontal parasite)
 * - `tool` : bouton compact plat de barre d'outils Word 97
 */
export function W95Button({
  size = "md",
  active,
  primary = false,
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  size?: W95ButtonSize;
  active?: boolean;
  primary?: boolean;
}) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={cn(
        "text-black",
        SIZE_CLASSES[size],
        primary && "font-bold outline-1 outline-black",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Fenêtre Windows 95 homogène pour les applications du Bureau :
 * - Déplaçable par sa barre de titre (souris et tactile), bornée dans la zone du Bureau
 * - Taille fixe (ni redimensionnable ni réductible), mise au premier plan au clic
 */
export function W95Window({
  title,
  active,
  onFocus,
  onClose,
  closeLabel,
  desktopClassName,
  bodyClassName,
  footer,
  children,
}: {
  title: string;
  active: boolean;
  onFocus: () => void;
  onClose: () => void;
  closeLabel: string;
  /** Classes de position et taille à partir de `sm:` */
  desktopClassName: string;
  bodyClassName?: string;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const winRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startLeft: number;
    startTop: number;
    moved: boolean;
  } | null>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const hasCustomPos = pos !== null;

  // Recale la fenêtre dans les limites du bureau si le viewport change de taille
  useEffect(() => {
    if (!hasCustomPos) return;
    const onResize = () => {
      const win = winRef.current;
      const parent = win?.offsetParent as HTMLElement | null;
      if (!win || !parent) return;
      const maxLeft = Math.max(0, parent.clientWidth - win.offsetWidth);
      const maxTop = Math.max(0, parent.clientHeight - win.offsetHeight);
      setPos((prev) =>
        prev
          ? {
              left: Math.min(maxLeft, Math.max(0, prev.left)),
              top: Math.min(maxTop, Math.max(0, prev.top)),
            }
          : null,
      );
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [hasCustomPos]);

  function handleTitlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button")) return;
    onFocus();
    const win = winRef.current;
    const parent = win?.offsetParent as HTMLElement | null;
    if (!win || !parent) return;
    const winRect = win.getBoundingClientRect();
    const parentRect = parent.getBoundingClientRect();
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startLeft: winRect.left - parentRect.left,
      startTop: winRect.top - parentRect.top,
      moved: false,
    };
    setDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture indisponible */
    }
  }

  function handleTitlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
    drag.moved = true;
    const win = winRef.current;
    const parent = win?.offsetParent as HTMLElement | null;
    if (!win || !parent) return;
    const maxLeft = Math.max(0, parent.clientWidth - win.offsetWidth);
    const maxTop = Math.max(0, parent.clientHeight - win.offsetHeight);
    setPos({
      left: Math.min(maxLeft, Math.max(0, Math.round(drag.startLeft + dx))),
      top: Math.min(maxTop, Math.max(0, Math.round(drag.startTop + dy))),
    });
  }

  function handleTitlePointerEnd(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current || dragRef.current.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDragging(false);
  }

  return (
    <div
      ref={winRef}
      data-win95-window
      onPointerDown={() => onFocus()}
      onClick={(e) => {
        e.stopPropagation();
        onFocus();
      }}
      style={
        pos
          ? {
              left: pos.left,
              top: pos.top,
              right: "auto",
              bottom: "auto",
              translate: "none",
            }
          : undefined
      }
      className={cn(
        "w95-raised absolute flex max-h-[calc(100%-84px)] flex-col p-1 shadow-[4px_4px_0_rgba(0,0,0,0.45)] max-sm:w-[min(calc(100%-24px),360px)] sm:max-h-[calc(100%-24px)]",
        !pos &&
          "max-sm:top-1/2 max-sm:left-1/2 max-sm:-translate-x-1/2 max-sm:-translate-y-[calc(50%+24px)]",
        desktopClassName,
        active ? "z-30" : "z-20",
      )}
    >
      {/* Barre de titre Win95 déplaçable */}
      <div
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerEnd}
        onPointerCancel={handleTitlePointerEnd}
        className={cn(
          "flex shrink-0 touch-none items-center justify-between gap-2 px-2 py-1.5 text-xs font-bold text-white select-none sm:py-1",
          dragging ? "cursor-grabbing" : "cursor-grab",
          active
            ? "bg-[linear-gradient(90deg,#000080_0%,#1084d0_100%)]"
            : "bg-[#808080]",
        )}
      >
        <span className="truncate">{title}</span>
        <W95Button
          size="icon"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label={closeLabel}
        >
          <WinGlyph kind="close" />
        </W95Button>
      </div>

      {/* Corps scrollable si nécessaire */}
      <div className={cn("min-h-0 flex-1 overflow-y-auto", bodyClassName)}>
        {children}
      </div>

      {footer && <div className="shrink-0">{footer}</div>}
    </div>
  );
}
