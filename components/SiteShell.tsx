"use client";

import {
  useCallback,
  useEffect,
  useInsertionEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { isSkin, tintOf, type Skin } from "@/components/skins/meta";
import {
  SkinTransitionProvider,
  useSkinSwitch,
} from "@/components/skins/SkinTransition";
import type { PersonaData } from "@/components/skins/types";
import { initialViews, type SkinView } from "@/components/skins/views";
import { Stage } from "@/components/system/Stage";
import { SystemLayer } from "@/components/system/SystemLayer";
import { dictionaries, isLocale, type Locale } from "@/content/i18n";
import { site } from "@/content/site";
import { ConciergeProvider } from "@/lib/concierge/ConciergeContext";
import { LocaleSwitchContext } from "@/lib/hooks/useLocaleSwitch";
import { readPrefCookie } from "@/lib/prefCookie";

/**
 * La page entière. Le serveur en livre une version statique par couple
 * (langue, skin) ; ensuite langue et skin sont un état client, changés sans
 * aller-retour serveur et sans perdre l'état du concierge ni du multitâche.
 */
export function SiteShell({
  initialLocale,
  initialSkin,
  contactQr,
}: {
  initialLocale: Locale;
  initialSkin: Skin;
  /** QR SVG de la fiche contact, généré côté serveur pour chaque langue */
  contactQr: Record<Locale, string>;
}) {
  const [locale, setLocale] = useState(initialLocale);
  const [{ skin, View }, setView] = useState<{ skin: Skin; View: SkinView }>({
    skin: initialSkin,
    View: initialViews[initialSkin],
  });
  const dict = dictionaries[locale];

  const onSwitch = useCallback(
    (next: Skin, NextView: SkinView) => setView({ skin: next, View: NextView }),
    [],
  );

  // `html` et `head` viennent du layout statique : on les tient à jour ici.
  // Effet d'insertion : les attributs changent avant que les effets de mise
  // en page du nouveau skin ne mesurent quoi que ce soit.
  const first = useRef(true);
  useInsertionEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const root = document.documentElement;
    root.lang = locale;
    root.dataset.skin = skin;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", tintOf(skin));
  }, [locale, skin]);

  const personas = useMemo<PersonaData[]>(
    () =>
      (["linkedin", "github", "instagram"] as const).map((key) => ({
        key,
        label: dict.personas[key].label,
        tagline: dict.personas[key].tagline,
        href: site.links[key],
      })),
    [dict],
  );

  return (
    <LocaleSwitchContext value={setLocale}>
      {/* Hissé dans `head` par React, il suit la langue */}
      <title>{dict.meta.title}</title>
      <SkinTransitionProvider skin={skin} onSwitch={onSwitch}>
        <ConciergeProvider locale={locale}>
          <SystemLayer dict={dict} locale={locale} skin={skin}>
            <Stage>
              <View
                skin={skin}
                dict={dict}
                locale={locale}
                personas={personas}
                contactQr={contactQr[locale]}
              />
            </Stage>
          </SystemLayer>
        </ConciergeProvider>
        <PrefSync skin={skin} locale={locale} setLocale={setLocale} />
      </SkinTransitionProvider>
    </LocaleSwitchContext>
  );
}

/**
 * Retour arrière du navigateur : son cache peut resservir le HTML d'avant le
 * dernier changement. Les cookies font foi, on recale la page une fois.
 */
function PrefSync({
  skin,
  locale,
  setLocale,
}: {
  skin: Skin;
  locale: Locale;
  setLocale: (locale: Locale) => void;
}) {
  const { switchSkin } = useSkinSwitch();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const wantedSkin = readPrefCookie("skin");
    const wantedLocale = readPrefCookie("locale");
    if (isLocale(wantedLocale) && wantedLocale !== locale) setLocale(wantedLocale);
    if (isSkin(wantedSkin) && wantedSkin !== skin) switchSkin(wantedSkin);
  }, [skin, locale, setLocale, switchSkin]);
  return null;
}
