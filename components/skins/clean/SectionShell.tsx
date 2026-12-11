import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Entretoise hachurée à 45deg (signature Vercel 2024) + cote X-Ray. */
export function GeistHatch({
  label = "section-divider",
  measure = "h: 28px",
}: {
  label?: string;
  measure?: string;
}) {
  return (
    <div className="c-hatch" aria-hidden>
      <div className="c-hatch-measure">
        <span>{label}</span>
        <span>{measure}</span>
      </div>
    </div>
  );
}

/** Gabarit de section clean : rail Geist, 4 croix + vivantes, filets lumineux au survol. */
export function SectionShell({
  id,
  icon,
  number,
  title,
  spec,
  hatch = true,
  hatchLabel,
  hatchMeasure,
  pin,
  children,
  className,
}: {
  /** id de la section : le titre devient un lien partageable */
  id: string;
  icon: ReactNode;
  number: string;
  title: string;
  /** Étiquette affichée en mode X-Ray via ::after */
  spec?: string;
  /** Entretoise hachurée juste au-dessus de la section */
  hatch?: boolean;
  hatchLabel?: string;
  hatchMeasure?: string;
  /** Épingle Note Preview optionnelle ancrée à la section */
  pin?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <>
      {hatch && <GeistHatch label={hatchLabel} measure={hatchMeasure} />}
      <section
        id={id}
        data-spec={spec ?? `SectionShell#${id}`}
        className={cn(
          "c-section group/sec relative scroll-mt-16 border-t border-c-border px-5 py-16 sm:px-6 md:py-20",
          className,
        )}
      >
        {/* 4 croix + aux quatre coins de la section */}
        <span aria-hidden className="c-cross -top-[6px] -left-[6px]" />
        <span aria-hidden className="c-cross -top-[6px] -right-[6px]" />
        <span aria-hidden className="c-cross -bottom-[6px] -left-[6px]" />
        <span aria-hidden className="c-cross -right-[6px] -bottom-[6px]" />

        {/* Filet lumineux 1px discret sur la bordure haute au survol de la section */}
        <span aria-hidden className="c-section-beam -top-px" />

        {pin}
        <p className="mb-3 font-geist-m text-xs tracking-wider text-c-muted transition-colors duration-300 group-hover/sec:text-c-accent">
          {number}
        </p>
        <h2 className="mb-8 text-2xl font-semibold tracking-tight md:text-3xl">
          <a
            href={`#${id}`}
            data-typo="Geist 600 · 30px · -0.025em"
            className="group inline-flex w-fit items-center gap-2.5"
          >
            <span
              aria-hidden
              className="c-radius-sm inline-flex size-8 shrink-0 items-center justify-center border border-c-border bg-[var(--c-surface)] text-c-muted transition-colors duration-300 group-hover/sec:border-c-accent/45 group-hover/sec:text-c-accent"
            >
              {icon}
            </span>
            {title}
            <span
              aria-hidden
              className="text-c-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              #
            </span>
          </a>
        </h2>
        {children}
      </section>
    </>
  );
}
