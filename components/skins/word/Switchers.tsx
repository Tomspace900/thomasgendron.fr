"use client";

import { locales, type Locale } from "@/content/i18n";
import { cn } from "@/lib/cn";
import { useCookieSwitch } from "@/lib/hooks/useCookieSwitch";
import { W95Button } from "./Win95UI";

export function LocaleSwitcher({ current }: { current: Locale }) {
  const { apply, isPending } = useCookieSwitch();

  return (
    <span className={cn("inline-flex gap-0.5", isPending && "opacity-60")}>
      {locales.map((locale) => (
        <W95Button
          key={locale}
          size="sm"
          active={locale === current}
          onClick={() => locale !== current && apply("locale", locale)}
          className="uppercase"
        >
          {locale}
        </W95Button>
      ))}
    </span>
  );
}
