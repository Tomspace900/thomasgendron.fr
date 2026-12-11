"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Locale } from "@/content/i18n";
import { cn } from "@/lib/cn";
import { cleanCopy, type NoteKey } from "./copy";
import { pushCleanLog } from "./runtime";

/**
 * Épingle « Note Preview » façon Vercel Preview Comments.
 * Sur desktop, le contenu apparaît au survol (ou focus clavier), reste survolable
 * (WCAG 1.4.13) et se ferme dès que la souris quitte la zone ou sur Échap.
 * Sur tactile, un tap ouvre la note et un tap ailleurs la referme aussitôt.
 */
export function PreviewPin({
  noteKey,
  locale,
  align = "left",
  placement = "bottom",
  className,
}: {
  noteKey: NoteKey;
  locale: Locale;
  align?: "left" | "right";
  placement?: "bottom" | "top";
  className?: string;
}) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tapped, setTapped] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const tipId = useId();
  const note = cleanCopy[locale].notes[noteKey];

  const open = hovered || focused || tapped;

  // Échap ferme la note ; sur tactile, un tap en dehors la referme aussi
  useEffect(() => {
    if (!open) return;
    const onOutside = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setTapped(false);
        setHovered(false);
        setFocused(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTapped(false);
        setHovered(false);
        setFocused(false);
      }
    };
    document.addEventListener("pointerdown", onOutside, { passive: true });
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const logOpen = () => {
    pushCleanLog("NOTES", `peek #${note.id} (${note.file})`, "accent");
  };

  return (
    <div
      ref={rootRef}
      data-preview-hide
      onMouseEnter={() => {
        if (!open) logOpen();
        setHovered(true);
      }}
      onMouseLeave={() => setHovered(false)}
      className={cn("c-pin absolute z-40", className)}
    >
      <button
        type="button"
        onFocus={() => {
          if (!open) logOpen();
          setFocused(true);
        }}
        onBlur={() => setFocused(false)}
        onPointerDown={(e) => {
          e.stopPropagation();
          if (e.pointerType !== "mouse") {
            const next = !tapped;
            setTapped(next);
            if (next) logOpen();
          }
        }}
        onClick={(e) => e.stopPropagation()}
        aria-expanded={open}
        aria-describedby={open ? tipId : undefined}
        aria-label={`${note.author} : ${note.file}`}
        className="grid size-7 place-items-center rounded-full rounded-bl-[4px] border-2 border-c-bg bg-c-accent font-geist-m text-[11px] font-bold text-white shadow-[0_6px_18px_rgba(0,112,243,0.45)] transition-transform hover:scale-110"
      >
        {note.id}
      </button>

      {open && (
        <div
          id={tipId}
          role="tooltip"
          className={cn(
            "absolute z-50 w-60 max-w-[calc(100vw-3.5rem)] sm:w-64",
            placement === "top" ? "bottom-7 pb-2" : "top-7 pt-2",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          <div className="rounded-xl border border-[#2e2e2e] bg-[#111111]/95 p-3 text-left text-xs leading-5 text-[#ededed] shadow-2xl backdrop-blur-xl">
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] text-white/55">
              <strong className="font-semibold text-white">{note.author}</strong>
              <span className="font-geist-m">{note.file}</span>
            </div>
            <p className="text-white/85">{note.body}</p>
          </div>
        </div>
      )}
    </div>
  );
}
