"use client";

import { locales, type Locale } from "@/content/i18n";
import { cn } from "@/lib/cn";
import { useCookieSwitch } from "@/lib/hooks/useCookieSwitch";

export function LocaleSwitcher({ current }: { current: Locale }) {
  const { apply, isPending } = useCookieSwitch();

  function switchTo(locale: Locale) {
    if (locale !== current) apply("locale", locale);
  }

  return (
    <div
      className={cn(
        "flex gap-1 font-mono text-sm font-bold uppercase",
        isPending && "opacity-60",
      )}
    >
      {locales.map((locale) => (
        <button
          key={locale}
          onClick={() => switchTo(locale)}
          aria-pressed={locale === current}
          className={cn(
            "border-2 border-ink px-2 py-0.5 transition-colors",
            locale === current
              ? "bg-ink text-paper"
              : "bg-paper/80 text-ink hover:bg-ink hover:text-paper",
          )}
        >
          {locale}
        </button>
      ))}
    </div>
  );
}
