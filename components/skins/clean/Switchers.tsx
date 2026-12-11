"use client";

import { useRef } from "react";
import { motion } from "motion/react";
import { locales, type Locale } from "@/content/i18n";
import { cn } from "@/lib/cn";
import { toggleColorScheme } from "@/lib/colorScheme";
import { useCookieSwitch } from "@/lib/hooks/useCookieSwitch";
import { cleanCopy } from "./copy";
import { pushCleanLog } from "./runtime";
import { MoonIcon, SunIcon } from "./ui/icons";

export function LocaleSwitcher({ current }: { current: Locale }) {
  const { apply, isPending } = useCookieSwitch();

  return (
    <div
      className={cn(
        "c-radius-sm inline-flex h-8 items-center gap-0.5 border border-c-border bg-[var(--c-surface)] p-0.5 text-xs font-medium",
        isPending && "opacity-60",
      )}
    >
      {locales.map((locale) => {
        const active = locale === current;
        return (
          <button
            key={locale}
            type="button"
            onClick={() => {
              if (locale === current) return;
              pushCleanLog("LOCALE", `switch -> ${locale.toUpperCase()}`, "info");
              apply("locale", locale);
            }}
            aria-pressed={active}
            className={cn(
              "c-radius-xs relative px-2 py-1 uppercase transition-colors",
              active ? "text-c-bg" : "text-c-muted hover:text-c-fg",
            )}
          >
            {active && (
              <motion.span
                layoutId="clean-locale-pill"
                transition={{ type: "spring", stiffness: 520, damping: 38 }}
                className="c-radius-xs absolute inset-0 bg-c-fg"
                aria-hidden
              />
            )}
            <span className="relative z-10">{locale}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ColorSchemeToggle({ locale }: { locale: Locale }) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const label = cleanCopy[locale].header.toggleTheme;

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={() => {
        const next = toggleColorScheme(btnRef.current);
        pushCleanLog("THEME", `color-scheme -> ${next}`, "accent");
      }}
      aria-label={label}
      title={label}
      className="c-radius-sm grid size-8 place-items-center border border-c-border bg-[var(--c-surface)] text-c-muted transition-colors hover:border-[var(--c-border-strong)] hover:text-c-fg"
    >
      <SunIcon size={15} className="c-icon-sun" />
      <MoonIcon size={15} className="c-icon-moon" />
    </button>
  );
}
