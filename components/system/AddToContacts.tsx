import { useId, type ReactNode } from "react";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import type { Locale } from "@/content/i18n";

type AddToContactsProps = {
  locale: Locale;
  /** QR SVG généré côté serveur (pointe vers le .vcf), ou null */
  qrSvg: string | null;
  qrHint: string;
  /** Habillage du bouton, fourni par le skin */
  className?: string;
  /** Habillage de l'infobulle QR (ordinateur), fourni par le skin */
  panelClassName?: string;
  children: ReactNode;
};

/**
 * « Ajouter aux contacts » : même logique dans les 4 skins, habillage libre.
 * Le lien ouvre toujours le .vcf (iOS propose « Nouveau contact », Android
 * l'import, macOS l'app Contacts). Avec une souris, le survol (ou le focus
 * clavier) affiche en plus une grande infobulle avec le QR, à scanner avec
 * son téléphone : elle flotte au-dessus du bouton sans décaler la page.
 * L'affichage est piloté en CSS (`.sys-qr` dans globals.css).
 */
export function AddToContacts({
  locale,
  qrSvg,
  qrHint,
  className,
  panelClassName,
  children,
}: AddToContactsProps) {
  const tipId = useId();
  const href = `${site.vcardPath}?lang=${locale}`;

  const link = (
    <a
      href={href}
      type="text/vcard"
      className={className}
      aria-describedby={qrSvg ? tipId : undefined}
    >
      {children}
    </a>
  );
  if (!qrSvg) return link;

  return (
    <span className="sys-qr">
      {link}
      <span
        id={tipId}
        role="tooltip"
        className={cn(
          "sys-qrtip",
          panelClassName ?? "bg-white text-[#161412]",
        )}
      >
        <span
          className="sys-qrimg"
          aria-hidden
          dangerouslySetInnerHTML={{ __html: qrSvg }}
        />
        <span className="sys-qrhint">{qrHint}</span>
      </span>
    </span>
  );
}
