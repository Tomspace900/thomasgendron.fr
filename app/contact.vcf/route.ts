import { isLocale } from "@/content/i18n";
import { buildVCard } from "@/lib/vcard";

/**
 * La fiche contact, servie en `text/vcard` : sur téléphone, iOS ouvre
 * « Nouveau contact » et Android propose l'import. `?lang=en` pour la note
 * en anglais (le QR du bureau pointe ici sans paramètre : FR par défaut).
 */
export async function GET(request: Request) {
  const lang = new URL(request.url).searchParams.get("lang");
  const locale = isLocale(lang) ? lang : "fr";
  return new Response(await buildVCard(locale), {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'inline; filename="thomas-gendron.vcf"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
