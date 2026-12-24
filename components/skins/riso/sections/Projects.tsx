"use client";

import { SectionHeading } from "../SectionHeading";
import { Reveal } from "../fx/Reveal";
import { Button, ButtonLink } from "../ui/button";
import { ProjectCardCover, ProjectGallery } from "../../ProjectMedia";
import type { Dictionary, Locale } from "@/content/i18n";
import { featuredProjects, secondaryProjects } from "@/content/projects";
import { useExpandable } from "@/lib/hooks/useExpandable";
import { useProjectDialog } from "@/lib/hooks/useProjectDialog";

export function Projects({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const { expanded, toggle, anchorRef } = useExpandable();
  const { selected, open, close, dialogRef, handleClose, swipeCloseProps } =
    useProjectDialog();

  return (
    <section
      id="projects"
      className="scroll-mt-24 bg-sun px-6 py-24 md:px-12 md:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          id="projects"
          number={dict.projects.number}
          title={dict.projects.title}
          layers={["text-rose", "text-leaf"]}
        />

        <ul className="grid gap-6 md:grid-cols-2 md:gap-8">
          {featuredProjects.map((project, i) => (
            <li key={project.slug}>
              <Reveal delay={(i % 2) * 0.08} className="h-full">
                <button
                  type="button"
                  onClick={() => open(project)}
                  className="group flex h-full w-full cursor-pointer flex-col border-3 border-ink bg-paper text-left shadow-[8px_8px_0_var(--color-ink)] transition-transform duration-200 hover:-translate-y-1 hover:rotate-[-0.4deg]"
                >
                  {project.media && (
                    <ProjectCardCover
                      name={project.name}
                      media={project.media}
                      className="border-b-3 border-ink"
                      imageClassName="transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  )}

                  <div className="flex w-full grow flex-col p-6 md:p-7">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h3 className="display-title min-w-0 text-2xl transition-[text-shadow] duration-200 group-hover:[text-shadow:3px_3px_0_var(--color-rose)] sm:text-3xl md:text-4xl">
                        {project.name}
                      </h3>
                      <span className="font-mono text-xs font-bold whitespace-nowrap opacity-60 sm:text-sm">
                        {dict.projects.kinds[project.kind]} · {project.year}
                      </span>
                    </div>

                    <p className="mt-3 grow text-base leading-relaxed font-medium">
                      {dict.projects.summaries[project.slug]}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t-3 border-ink/20 pt-4">
                      <div className="flex flex-wrap items-center gap-2">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="border-2 border-ink px-2 py-0.5 font-mono text-xs font-bold uppercase"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <span
                        aria-hidden
                        className="shrink-0 font-mono text-base font-bold transition-transform duration-150 group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </div>
                  </div>
                </button>
              </Reveal>
            </li>
          ))}
        </ul>

        {expanded && secondaryProjects.length > 0 && (
          <ul className="mt-8 divide-y-2 divide-ink/25 border-3 border-ink bg-paper shadow-[6px_6px_0_var(--color-ink)]">
            {secondaryProjects.map((project) => (
              <li key={project.slug}>
                <button
                  type="button"
                  onClick={() => open(project)}
                  className="group flex w-full cursor-pointer flex-col gap-1 px-5 py-4 text-left transition-colors hover:bg-sun/35 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <span className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5 sm:flex-nowrap">
                    <span className="font-mono text-xs font-bold whitespace-nowrap opacity-60">
                      {dict.projects.kinds[project.kind]} · {project.year}
                    </span>
                    <span className="display-title shrink-0 text-lg sm:text-xl">
                      {project.name}
                    </span>
                    <span className="text-sm font-medium opacity-85 sm:truncate">
                      {dict.projects.summaries[project.slug]}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className="hidden shrink-0 font-mono text-sm font-bold transition-transform duration-150 group-hover:translate-x-1 sm:inline"
                  >
                    →
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {secondaryProjects.length > 0 && (
          <div ref={anchorRef} className="mt-10 text-center">
            <Button
              type="button"
              variant="paper"
              onClick={toggle}
              aria-expanded={expanded}
            >
              {expanded
                ? dict.projects.showLess
                : `${dict.projects.showMore} (+${secondaryProjects.length})`}
            </Button>
          </div>
        )}
      </div>

      {/* Affiche Riso : bottom-sheet plein cadre sur mobile, affiche centrée sur desktop */}
      <dialog
        ref={dialogRef}
        onClose={handleClose}
        aria-labelledby="riso-project-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-0 mt-auto h-[94dvh] max-h-[94dvh] w-dvw max-w-none overflow-hidden border-0 bg-transparent p-0 backdrop:bg-ink/60 backdrop:backdrop-blur-[2px] sm:m-auto sm:h-auto sm:max-h-[90dvh] sm:w-[min(920px,calc(100vw-32px))] sm:overflow-visible"
      >
        {selected && (
          <div className="flex h-full max-h-[94dvh] flex-col border-t-3 border-ink bg-paper text-ink sm:h-auto sm:max-h-[90dvh] sm:border-3 sm:shadow-[10px_10px_0_var(--color-ink)]">
            <div
              {...swipeCloseProps}
              className="flex shrink-0 flex-col border-b-3 border-ink bg-rose px-4 pt-2 pb-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-3"
            >
              <span
                aria-hidden
                className="mx-auto mb-2 h-1 w-10 bg-ink/40 sm:hidden"
              />
              <div className="flex items-center justify-between gap-3 sm:w-full">
                <p className="font-mono text-xs font-bold tracking-wider uppercase">
                  {dict.projects.kinds[selected.kind]} · {selected.year}
                </p>
                <button
                  type="button"
                  onClick={close}
                  autoFocus
                  aria-label={dict.projects.close}
                  className="cursor-pointer border-2 border-ink bg-paper px-2.5 py-1 font-mono text-xs font-bold uppercase shadow-[2px_2px_0_var(--color-ink)] transition-transform hover:translate-x-px hover:translate-y-px sm:shadow-[3px_3px_0_var(--color-ink)]"
                >
                  × <span className="hidden sm:inline">{dict.projects.close}</span>
                </button>
              </div>
            </div>

            <div className="grow space-y-4 overflow-y-auto p-4 sm:p-6">
              <h1
                id="riso-project-title"
                className="display-title text-2xl [text-shadow:-2px_-2px_0_var(--color-rose),2px_2px_0_var(--color-blue)] sm:text-4xl"
              >
                {selected.name}
              </h1>

              {selected.media && (
                <ProjectGallery
                  key={selected.slug}
                  project={selected}
                  locale={locale}
                  skin="riso"
                  labels={dict.projects}
                />
              )}

              <p className="text-[15px] leading-relaxed font-medium sm:text-base">
                {dict.projects.items[selected.slug]}
              </p>

              <p className="border-l-4 border-rose bg-sun/25 px-3.5 py-2.5 text-sm leading-relaxed italic sm:px-4 sm:py-3">
                {dict.projects.takeaways[selected.slug]}
              </p>

              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {selected.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border-2 border-ink bg-paper px-2 py-0.5 font-mono text-xs font-bold uppercase"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5 border-t-3 border-ink bg-paper px-4 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] sm:gap-3 sm:px-6 sm:py-4">
              {selected.live && (
                <ButtonLink
                  href={selected.live}
                  target="_blank"
                  rel="noreferrer"
                  variant="ink"
                  className="px-3.5 py-2 text-xs sm:px-5 sm:py-3 sm:text-sm"
                >
                  {selected.liveLabel?.[locale] ?? dict.projects.seeLive} ↗
                </ButtonLink>
              )}
              {selected.extraLink && (
                <ButtonLink
                  href={selected.extraLink.href}
                  target="_blank"
                  rel="noreferrer"
                  variant="paper"
                  className="px-3.5 py-2 text-xs sm:px-5 sm:py-3 sm:text-sm"
                >
                  {selected.extraLink.label[locale]} ↗
                </ButtonLink>
              )}
              {selected.repo ? (
                <ButtonLink
                  href={selected.repo}
                  target="_blank"
                  rel="noreferrer"
                  variant="paper"
                  className="px-3.5 py-2 text-xs sm:px-5 sm:py-3 sm:text-sm"
                >
                  {dict.projects.seeCode} ↗
                </ButtonLink>
              ) : (
                <span className="font-mono text-xs font-bold uppercase opacity-55">
                  {dict.projects.privateRepo}
                </span>
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
