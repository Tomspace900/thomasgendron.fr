"use client";

import { createContext, useContext, useTransition } from "react";
import type { Locale } from "@/content/i18n";
import { writePrefCookie } from "@/lib/prefCookie";

/** Fourni par `SiteShell`. Sans effet dans les aperçus figés (/preview). */
export const LocaleSwitchContext = createContext<(locale: Locale) => void>(
  () => {},
);

/**
 * Logique commune des sélecteurs de langue : pose le cookie puis change la
 * langue côté client. Chaque skin n'implémente que le style.
 */
export function useLocaleSwitch() {
  const setLocale = useContext(LocaleSwitchContext);
  const [isPending, startTransition] = useTransition();

  function apply(locale: Locale) {
    writePrefCookie("locale", locale);
    startTransition(() => setLocale(locale));
  }

  return { apply, isPending };
}
