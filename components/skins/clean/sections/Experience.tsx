"use client";

import { useEffect, useRef } from "react";
import { SectionShell } from "../SectionShell";
import { PreviewPin } from "../PreviewPin";
import { ButtonLink } from "../ui/button";
import {
  CompassIcon,
  BriefcaseIcon,
  GraduationIcon,
  ArrowUpRightIcon,
} from "../ui/icons";
import type { Dictionary, Locale } from "@/content/i18n";
import { experience, type ExperienceEntry } from "@/content/experience";
import { site } from "@/content/site";
import { cleanCopy } from "../copy";
import { cn } from "@/lib/cn";

function badgeLabelFor(entry: ExperienceEntry, locale: Locale): string {
  const copy = cleanCopy[locale].experience;
  if (entry.slug === "maisons-du-monde") return copy.internship;
  if (entry.slug === "apu") return copy.exchange;
  return entry.kind === "work" ? copy.production : copy.education;
}

export function Experience({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const syncFill = () => {
      raf = 0;
      const el = railRef.current;
      const fill = fillRef.current;
      if (!el || !fill) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const ratio = Math.min(
        1,
        Math.max(0.1, (vh * 0.65 - r.top) / Math.max(1, r.height * 0.85)),
      );
      fill.style.transform = `scaleY(${ratio})`;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(syncFill);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    syncFill();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <SectionShell
      id="experience"
      icon={<CompassIcon size={17} />}
      number={dict.experience.number}
      title={dict.experience.title}
      spec={`SectionShell#experience · ${experience.length} items`}
      pin={
        <PreviewPin
          noteKey="experience"
          locale={locale}
          align="right"
          className="top-14 right-4 sm:top-16 sm:right-6"
        />
      }
    >
      <div ref={railRef} className="relative max-w-2xl pl-6 sm:pl-7">
        {/* Rail vertical de fond + liseré bleu-cyan qui se remplit au scroll (GPU scaleY) */}
        <div
          aria-hidden
          className="absolute top-1.5 bottom-2 left-1 w-px bg-c-border"
        />
        <div
          ref={fillRef}
          aria-hidden
          className="absolute top-1.5 bottom-2 left-1 w-px origin-top will-change-transform"
          style={{
            transform: "scaleY(0.14)",
            background:
              "linear-gradient(180deg, var(--c-accent), var(--c-accent-2), var(--c-accent))",
          }}
        />

        <ol className="space-y-8">
          {experience.map((entry, idx) => {
            const isCurrent = idx === 0;
            const badge = badgeLabelFor(entry, locale);
            return (
              <li
                key={entry.slug}
                data-spec={`Timeline · ${entry.slug}`}
                className="relative"
              >
                {isCurrent ? (
                  <span
                    aria-hidden
                    className="absolute top-1.5 -left-[24px] flex size-2.5 sm:-left-[28px]"
                  >
                    <span className="c-pulse-dot absolute inline-flex size-full rounded-full bg-emerald-500" />
                    <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500 ring-4 ring-c-bg" />
                  </span>
                ) : (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-1.5 -left-[24px] size-2.5 rounded-full ring-4 ring-c-bg sm:-left-[28px]",
                      idx === 1 ? "bg-c-accent" : "bg-[var(--c-border-strong)]",
                    )}
                  />
                )}

                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                  <div>
                    <p className="font-geist-m text-xs text-c-muted">
                      {entry.period[locale]} · {entry.place[locale]}
                    </p>
                    <h3 className="mt-1 flex items-center gap-2 font-semibold text-c-fg">
                      <span aria-hidden className="text-c-muted">
                        {entry.kind === "work" ? (
                          <BriefcaseIcon size={16} />
                        ) : (
                          <GraduationIcon size={16} />
                        )}
                      </span>
                      {entry.title[locale]}
                    </h3>
                  </div>

                  <span
                    className={cn(
                      "c-radius-pill mt-0.5 border px-2 py-0.5 font-geist-m text-[10px]",
                      isCurrent
                        ? "border-emerald-500/35 bg-emerald-500/10 text-[var(--c-ok)]"
                        : "border-c-border bg-[var(--c-surface)] text-c-muted",
                    )}
                  >
                    {badge}
                  </span>
                </div>

                <p className="mt-2 text-sm leading-6 text-c-muted">
                  {entry.description[locale]}
                </p>
              </li>
            );
          })}
        </ol>
      </div>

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
