import { readFile } from "node:fs/promises";
import path from "node:path";
import { site } from "@/content/site";
import type { Locale } from "@/content/i18n";

const NOTE: Record<Locale, string> = {
  fr: "Rencontré sur thomasgendron.fr",
  en: "Met on thomasgendron.fr",
};

/** Échappement vCard 3.0 des valeurs texte (RFC 2426 §4). */
function esc(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/**
 * Pliage RFC : 75 octets maximum par ligne, suite préfixée d'une espace.
 * On coupe sur des octets UTF-8 sans jamais casser un caractère.
 */
function fold(line: string): string {
  const out: string[] = [];
  let current = "";
  let bytes = 0;
  for (const char of line) {
    const size = Buffer.byteLength(char);
    const limit = out.length === 0 ? 75 : 74;
    if (bytes + size > limit) {
      out.push(current);
      current = "";
      bytes = 0;
    }
    current += char;
    bytes += size;
  }
  out.push(current);
  return out.join("\r\n ");
}

/**
 * La fiche contact de Thomas, générée depuis `content/site.ts` (une seule
 * source). vCard 3.0 : la version la mieux comprise par iOS, Android et
 * macOS. Lignes en CRLF, pliées à 75 octets.
 */
export async function buildVCard(locale: Locale): Promise<string> {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${esc(site.familyName)};${esc(site.givenName)};;;`,
    `FN:${esc(site.name)}`,
    `TITLE:${esc(site.jobTitle[locale])}`,
    `ORG:${esc(site.org)}`,
    `EMAIL;TYPE=INTERNET,PREF:${site.email}`,
    `URL;TYPE=WORK:${site.url}`,
    `item1.URL:${site.links.linkedin}`,
    "item1.X-ABLabel:LinkedIn",
    `item2.URL:${site.links.github}`,
    "item2.X-ABLabel:GitHub",
    `item3.URL:${site.links.instagram}`,
    "item3.X-ABLabel:Instagram",
    `X-SOCIALPROFILE;TYPE=linkedin:${site.links.linkedin}`,
    `X-SOCIALPROFILE;TYPE=github:${site.links.github}`,
    `X-SOCIALPROFILE;TYPE=instagram:${site.links.instagram}`,
    `NOTE:${esc(NOTE[locale])}`,
  ];

  if (site.contactPhoto) {
    // iOS ignore les photos distantes : on embarque le JPEG en base64.
    const file = path.join(process.cwd(), "public", site.contactPhoto);
    const data = (await readFile(file)).toString("base64");
    lines.push(`PHOTO;ENCODING=b;TYPE=JPEG:${data}`);
  }

  lines.push("END:VCARD");
  return lines.map(fold).join("\r\n") + "\r\n";
}
