import { notFound } from "next/navigation";
import { skins } from "@/components/skins";
import { skinMeta, isSkin } from "@/components/skins/meta";
import type { PersonaData } from "@/components/skins/types";
import { dictionaries, isLocale, locales } from "@/content/i18n";
import { site } from "@/content/site";
import { ConciergePreviewProvider } from "@/lib/concierge/ConciergeContext";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    skinMeta.map(({ name }) => ({ locale, skin: name })),
  );
}

/**
 * Le skin `skin` en langue `locale`, rendu statiquement. Même contenu que
 * la vraie page (Header + Page + Chrome), à l'intérieur d'un conteneur
 * `data-preview-root` que le client extrait.
 */
export default async function PreviewPage({
  params,
}: {
  params: Promise<{ locale: string; skin: string }>;
}) {
  const { locale, skin } = await params;
  if (!isLocale(locale) || !isSkin(skin)) notFound();
  const dict = dictionaries[locale];
  const S = skins[skin];

  const personas: PersonaData[] = (
    ["linkedin", "github", "instagram"] as const
  ).map((key) => ({
    key,
    label: dict.personas[key].label,
    tagline: dict.personas[key].tagline,
    href: site.links[key],
  }));

  return (
    <ConciergePreviewProvider>
      <div data-preview-root data-skin={skin}>
        <S.Header dict={dict} locale={locale} skin={skin} />
        <main>
          <S.Page
            dict={dict}
            locale={locale}
            personas={personas}
            contactQr={null}
          />
        </main>
        <S.Chrome dict={dict} />
      </div>
    </ConciergePreviewProvider>
  );
}
