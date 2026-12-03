"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { locales, type Locale } from "@/content/i18n";
import { cn } from "@/lib/cn";
import { useCookieSwitch } from "@/lib/hooks/useCookieSwitch";
import { labCopy } from "./copy";

/**
 * Enveloppe d'un prototype : une pastille « lab » discrète (elle apparaît
 * après l'onboarding pour ne pas polluer la première impression) qui se
 * déplie en barre : retour, rejouer l'arrivée, FR/EN. « Rejouer » remonte
 * le prototype de zéro.
 */
export function LabFrame({
  locale,
  label,
  children,
}: {
  locale: Locale;
  label: string;
  children: ReactNode;
}) {
  const [run, setRun] = useState(0);
  const [open, setOpen] = useState(false);
  const copy = labCopy[locale].lab;
  const { apply, isPending } = useCookieSwitch();

  return (
    <>
      <div key={run}>{children}</div>
      <motion.nav
        aria-label="Lab"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 3.2, duration: 0.4 }}
        className="fixed right-2 bottom-2 z-[60] flex items-center gap-0.5 rounded-full border border-white/15 bg-[#0d0d0f]/85 p-0.5 font-geist-m text-[10px] text-[#f2f0ea] shadow-lg backdrop-blur-md"
      >
        <AnimatePresence initial={false}>
          {open && (
            <motion.span
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "auto", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-0.5 overflow-hidden whitespace-nowrap"
            >
              <a href="/lab" className="rounded-full px-2 py-1 hover:bg-white/10">
                ← {copy.back}
              </a>
              <span aria-hidden className="hidden max-w-[9rem] truncate px-1 text-white/50 sm:inline">
                {label}
              </span>
              <button
                type="button"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: "instant" });
                  setOpen(false);
                  setRun((n) => n + 1);
                }}
                aria-label={copy.replay}
                title={copy.replay}
                className="rounded-full px-2 py-1 hover:bg-white/10"
              >
                ↻
              </button>
              <span className={cn("flex", isPending && "opacity-50")}>
                {locales.map((l) => (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={l === locale}
                    onClick={() => l !== locale && apply("locale", l)}
                    className={cn(
                      "rounded-full px-1.5 py-1 uppercase",
                      l === locale ? "bg-white text-black" : "text-white/60 hover:text-white",
                    )}
                  >
                    {l}
                  </button>
                ))}
              </span>
            </motion.span>
          )}
        </AnimatePresence>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="rounded-full px-2 py-1 hover:bg-white/10"
        >
          {open ? "×" : "lab"}
        </button>
      </motion.nav>
    </>
  );
}

/** Bascule FR/EN seule, pour la page d'index du lab. */
export function LabLocaleSwitch({ locale }: { locale: Locale }) {
  const { apply, isPending } = useCookieSwitch();
  return (
    <span className={cn("flex rounded-full border border-white/15 p-0.5", isPending && "opacity-50")}>
      {locales.map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={l === locale}
          onClick={() => l !== locale && apply("locale", l)}
          className={cn(
            "rounded-full px-2 py-0.5 text-[11px] uppercase",
            l === locale ? "bg-white text-black" : "text-white/60 hover:text-white",
          )}
        >
          {l}
        </button>
      ))}
    </span>
  );
}
