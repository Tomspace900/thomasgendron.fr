"use client";

import { useId, useState, type ReactNode } from "react";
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
  /** Habillage du panneau QR (ordinateur), fourni par le skin */
  panelClassName?: string;
  children: ReactNode;
};

/** Souris ou pavé tactile : on montre un QR à scanner plutôt qu'un fichier. */
function isDesktopPointer(): boolean {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/**
 * « Ajouter aux contacts » : même logique dans les 4 skins, habillage libre.
 * Téléphone : le lien ouvre le .vcf (iOS propose « Nouveau contact »,
 * Android l'import). Ordinateur : le clic déplie un QR à scanner avec le
 * téléphone, qui mène au même .vcf. Le panneau prend toute la largeur de la
 * rangée de boutons (`basis-full`) pour passer sous elle.
 */
export function AddToContacts({
  locale,
  qrSvg,
  qrHint,
  className,
  panelClassName,
  children,
}: AddToContactsProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const href = `${site.vcardPath}?lang=${locale}`;

  return (
    <>
      <a
        href={href}
        type="text/vcard"
        className={className}
        aria-controls={qrSvg ? panelId : undefined}
        aria-expanded={qrSvg ? open : undefined}
        onClick={(e) => {
          if (!qrSvg || !isDesktopPointer()) return;
          e.preventDefault();
          setOpen((v) => !v);
        }}
      >
        {children}
      </a>
      {qrSvg && open && (
        <div
          id={panelId}
          className={cn(
            "grid max-w-sm basis-full grid-cols-[116px_minmax(0,1fr)] items-center gap-4 p-3.5 text-sm",
            panelClassName ?? "bg-white text-[#161412]",
          )}
        >
          <span
            className="block size-[116px] bg-white [&>svg]:size-full"
            role="img"
            aria-label={qrHint}
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />
          <p>{qrHint}</p>
        </div>
      )}
    </>
  );
}
