"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useConcierge } from "@/lib/concierge/ConciergeContext";
import type { Dictionary } from "@/content/i18n";

/** Le concierge en .md : une note de marge façon callout Markdown, sobre et lumineuse. */
export function Concierge({ dict }: { dict: Dictionary }) {
  const { message, dismiss, mute } = useConcierge();
  const [showWhy, setShowWhy] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-90 flex justify-end sm:inset-x-auto sm:right-6 sm:bottom-6"
    >
      <AnimatePresence onExitComplete={() => setShowWhy(false)}>
        {message && (
          <motion.aside
            key={message.id}
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.99 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto w-full max-w-sm rounded-md border border-[#d4cfc4] bg-[#faf9f6]/95 p-4 font-geist-m text-xs text-[#1c1b18] shadow-md backdrop-blur-sm"
          >
            <p className="leading-6">
              <span aria-hidden className="text-[#9a958b] select-none">
                &gt;{" "}
              </span>
              {message.text}
            </p>

            {showWhy && (
              <div className="mt-3 border-t border-dashed border-[#dad5c9] pt-2.5 text-[11px] text-[#6f6b63]">
                <p className="mb-1.5 font-semibold text-[#1c1b18]">
                  {dict.concierge.whyTitle}
                </p>
                <ul className="flex flex-wrap gap-x-3 gap-y-1">
                  {message.why.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                  {message.offline && <li>{dict.concierge.offline}</li>}
                </ul>
              </div>
            )}

            <div className="mt-3 flex items-center justify-between gap-3 text-[11px] text-[#858076]">
              <button
                type="button"
                onClick={() => setShowWhy((v) => !v)}
                aria-expanded={showWhy}
                className="underline decoration-[#c9c3b6] underline-offset-3 transition-colors hover:text-[#1c1b18]"
              >
                {dict.concierge.why}
              </button>
              <span className="flex gap-3">
                <button
                  type="button"
                  onClick={mute}
                  className="transition-colors hover:text-[#1c1b18]"
                >
                  {dict.concierge.mute}
                </button>
                <button
                  type="button"
                  onClick={dismiss}
                  aria-label="Fermer"
                  className="transition-colors hover:text-[#1c1b18]"
                >
                  ✕
                </button>
              </span>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
