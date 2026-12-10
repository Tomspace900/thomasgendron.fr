"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type W95ButtonSize = "md" | "sm" | "icon" | "dock" | "tool";

const SIZE_CLASSES: Record<W95ButtonSize, string> = {
  md: "w95-btn px-2.5 py-0.5 text-[12px]",
  sm: "w95-btn w95-btn-sm inline-flex h-[24px] min-w-[24px] items-center justify-center text-[11.5px] leading-none",
  icon: "w95-icon-btn size-5 shrink-0 leading-none",
  dock: "w95-btn w95-btn-dock inline-flex h-8 shrink-0 items-center gap-1.5 text-[12.5px] leading-none",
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
 * - Sur mobile (<sm) : s'ouvre en grand et lisible au-dessus du dock
 * - Sur desktop (sm+) : fenêtre flottante positionnable avec ombre portée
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
  return (
    <div
      data-win95-window
      onClick={(e) => {
        e.stopPropagation();
        onFocus();
      }}
      className={cn(
        "w95-raised absolute flex max-h-[calc(100%-84px)] flex-col p-1 shadow-[4px_4px_0_rgba(0,0,0,0.45)] max-sm:top-1/2 max-sm:left-1/2 max-sm:w-[min(calc(100%-24px),360px)] max-sm:-translate-x-1/2 max-sm:-translate-y-[calc(50%+24px)] sm:max-h-[calc(100%-24px)]",
        desktopClassName,
        active ? "z-30" : "z-20",
      )}
    >
      {/* Barre de titre Win95 */}
      <div
        className={cn(
          "flex shrink-0 items-center justify-between gap-2 px-2 py-1.5 text-xs font-bold text-white sm:py-1",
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
