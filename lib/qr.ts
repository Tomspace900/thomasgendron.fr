import { renderSVG } from "uqr";
import { site } from "@/content/site";
import type { Locale } from "@/content/i18n";

/**
 * QR de la fiche contact (SVG), affiché sur ordinateur sous « Ajouter aux
 * contacts » : il pointe vers le .vcf, qu'on ouvre en scannant avec son
 * téléphone. Généré côté serveur (uqr), aucun code QR n'est envoyé au client.
 */
export const contactVcardUrl = `${site.url}${site.vcardPath}`;

export function contactQrSvg(locale: Locale): string {
  // Correction M : assez robuste pour un écran, sans grossir la grille.
  return renderSVG(`${contactVcardUrl}?lang=${locale}`, {
    ecc: "M",
    border: 2,
  });
}
