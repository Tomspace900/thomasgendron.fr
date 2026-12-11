"use client";

import { useRef } from "react";
import { SectionShell } from "../SectionShell";
import { PreviewPin } from "../PreviewPin";
import { UserIcon } from "../ui/icons";
import { cleanCopy } from "../copy";
import { updateSpotlightGroup } from "../runtime";
import { projects } from "@/content/projects";
import type { Dictionary, Locale } from "@/content/i18n";

export function About({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const copy = cleanCopy[locale].about;
  const bentoRef = useRef<HTMLDivElement>(null);

  return (
    <SectionShell
      id="about"
      icon={<UserIcon size={17} />}
      number={dict.about.number}
      title={dict.about.title}
      spec="SectionShell#about · bento-12"
      hatchLabel="← max-w: 1024px · border-x: 1px →"
      hatchMeasure="spacer: 28px · 45deg hatch"
      pin={
        <PreviewPin
          noteKey="about"
          locale={locale}
          align="right"
          className="top-14 right-4 sm:top-16 sm:right-6"
        />
      }
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div
          data-spec="Bio · col-span-7 · 65ch"
          className="space-y-4 text-[calc(15px*var(--c-font-scale,1))] leading-7 text-c-muted lg:col-span-7"
        >
          {dict.about.body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>

        <div
          ref={bentoRef}
          data-spec="BentoSpecs · 2x2"
          onPointerMove={(e) => updateSpotlightGroup(bentoRef.current, e)}
          className="c-spot-group grid grid-cols-2 gap-3 self-start lg:col-span-5"
        >
          <div className="c-spot-card">
            <div className="c-spot-inner p-4">
              <p className="font-geist-m text-[11px] tracking-wider text-[var(--c-subtle)] uppercase">
                {copy.roleLabel}
              </p>
              <p className="mt-2 text-sm font-medium text-c-fg">Canal+</p>
              <p className="text-xs text-c-muted">{copy.roleSub}</p>
            </div>
          </div>

          <div className="c-spot-card">
            <div className="c-spot-inner p-4">
              <p className="font-geist-m text-[11px] tracking-wider text-[var(--c-subtle)] uppercase">
                {copy.locationLabel}
              </p>
              <p className="mt-2 text-sm font-medium text-c-fg">
                {copy.locationValue}
              </p>
              <p className="text-xs text-c-muted">{copy.locationSub}</p>
            </div>
          </div>

          <div className="c-spot-card">
            <div className="c-spot-inner p-4">
              <p className="font-geist-m text-[11px] tracking-wider text-[var(--c-subtle)] uppercase">
                {copy.availabilityLabel}
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-medium text-c-fg">
                <span className="relative flex size-2">
                  <span className="c-pulse-dot absolute inline-flex size-full rounded-full bg-emerald-500" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                {copy.availabilityValue}
              </p>
            </div>
          </div>

          <div className="c-spot-card">
            <div className="c-spot-inner p-4">
              <p className="font-geist-m text-[11px] tracking-wider text-[var(--c-subtle)] uppercase">
                {copy.portfolioLabel}
              </p>
              <p className="mt-2 text-sm font-medium text-c-fg">
                {projects.length} {copy.portfolioUnit}
              </p>
              <p className="font-geist-m text-xs text-c-muted">
                {copy.portfolioStack}
              </p>
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
