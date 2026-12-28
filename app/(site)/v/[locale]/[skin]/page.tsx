import { notFound } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { isSkin } from "@/components/skins/meta";
import { isLocale } from "@/content/i18n";
import { contactQrSvg } from "@/lib/qr";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string; skin: string }>;
}) {
  const { locale, skin } = await params;
  if (!isLocale(locale) || !isSkin(skin)) notFound();

  return (
    <SiteShell
      initialLocale={locale}
      initialSkin={skin}
      contactQr={{ fr: contactQrSvg("fr"), en: contactQrSvg("en") }}
    />
  );
}
