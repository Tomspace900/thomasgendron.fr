import { SectionShell } from "../SectionShell";
import { ButtonLink } from "../ui/button";
import {
  CompassIcon,
  BriefcaseIcon,
  GraduationIcon,
  ArrowUpRightIcon,
} from "../ui/icons";
import type { Dictionary, Locale } from "@/content/i18n";
import { experience } from "@/content/experience";
import { site } from "@/content/site";

export function Experience({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  return (
    <SectionShell
      id="experience"
      icon={<CompassIcon />}
      number={dict.experience.number}
      title={dict.experience.title}
    >
      <ol className="relative max-w-2xl space-y-8 border-l border-c-border pl-6">
        {experience.map((entry) => (
          <li key={entry.slug} className="relative">
            <span
              aria-hidden
              className="absolute top-1.5 -left-[1.85rem] size-2.5 rounded-full border-2 border-c-bg bg-c-accent"
            />
            <p className="font-geist-m text-xs text-c-muted">
              {entry.period[locale]}
            </p>
            <h3 className="mt-1 flex items-center gap-2 font-semibold">
              <span aria-hidden className="text-c-muted">
                {entry.kind === "work" ? (
                  <BriefcaseIcon size={16} />
                ) : (
                  <GraduationIcon size={16} />
                )}
              </span>
              {entry.title[locale]}
            </h3>
            <p className="mt-0.5 text-sm text-c-muted">{entry.place[locale]}</p>
            <p className="mt-1.5 text-sm leading-6 text-c-muted">
              {entry.description[locale]}
            </p>
          </li>
        ))}
      </ol>

      <div className="mt-8">
        <ButtonLink
          href={site.cvPath}
          download="Thomas_Gendron_CV_2026.pdf"
          variant="outline"
          size="sm"
        >
          {dict.contact.cvButton}
          <ArrowUpRightIcon size={14} />
        </ButtonLink>
      </div>
    </SectionShell>
  );
}
