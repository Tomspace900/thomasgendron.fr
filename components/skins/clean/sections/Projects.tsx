"use client";

import { SectionShell } from "../SectionShell";
import { Badge } from "../ui/badge";
import { Button, ButtonLink } from "../ui/button";
import { LayersIcon, LockIcon, ArrowUpRightIcon } from "../ui/icons";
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
    <SectionShell
      id="projects"
      icon={<LayersIcon />}
      number={dict.projects.number}
      title={dict.projects.title}
    >
      <ul className="grid gap-5 sm:grid-cols-2">
        {featuredProjects.map((project) => (
          <li key={project.slug}>
            <button
              type="button"
              onClick={() => open(project)}
              className="v-card group flex h-full w-full flex-col overflow-hidden rounded-xl border border-c-border bg-c-card text-left"
            >
              {project.media && (
                <ProjectCardCover
                  name={project.name}
                  media={project.media}
                  className="border-b border-c-border"
                  imageClassName="transition-transform duration-300 group-hover:scale-[1.02]"
                />
              )}

              <div className="flex w-full grow flex-col p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-semibold group-hover:underline">
                    {project.name}
                  </h3>
                  <span className="font-geist-m text-xs whitespace-nowrap text-c-muted">
                    {dict.projects.kinds[project.kind]} · {project.year}
                  </span>
                </div>

                <p className="mt-2 grow text-sm leading-6 text-c-muted">
                  {dict.projects.summaries[project.slug]}
                </p>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-c-border pt-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <Badge key={tag}>{tag}</Badge>
                    ))}
                  </div>
                  <span
                    aria-hidden
                    className="shrink-0 text-sm text-c-accent transition-transform duration-150 group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                </div>
              </div>
            </button>
          </li>
        ))}
      </ul>

      {expanded && secondaryProjects.length > 0 && (
        <ul className="mt-5 divide-y divide-c-border overflow-hidden rounded-xl border border-c-border bg-c-card">
          {secondaryProjects.map((project) => (
            <li key={project.slug}>
              <button
                type="button"
                onClick={() => open(project)}
                className="group flex w-full flex-col gap-0.5 px-4 py-3.5 text-left transition-colors hover:bg-c-bg sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <span className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5 sm:flex-nowrap">
                  <span className="font-geist-m text-xs whitespace-nowrap text-c-muted">
                    {dict.projects.kinds[project.kind]} · {project.year}
                  </span>
                  <span className="shrink-0 text-sm font-medium">
                    {project.name}
                  </span>
                  <span className="text-xs text-c-muted sm:truncate">
                    {dict.projects.summaries[project.slug]}
                  </span>
                </span>
                <span
                  aria-hidden
                  className="hidden shrink-0 text-xs font-medium text-c-accent transition-transform duration-150 group-hover:translate-x-0.5 sm:inline"
                >
                  →
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {secondaryProjects.length > 0 && (
        <div ref={anchorRef} className="mt-6 text-center">
          <Button
            type="button"
            variant="outline"
            onClick={toggle}
            aria-expanded={expanded}
          >
            {expanded
              ? dict.projects.showLess
              : `${dict.projects.showMore} (+${secondaryProjects.length})`}
          </Button>
        </div>
      )}

      {/* Drawer Geist : bottom-sheet natif sur mobile, panneau latéral sur desktop */}
      <dialog
        ref={dialogRef}
        onClose={handleClose}
        aria-labelledby="clean-project-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-0 mt-auto h-[94dvh] max-h-[94dvh] w-dvw max-w-none overflow-hidden rounded-t-2xl border-0 bg-transparent p-0 backdrop:bg-black/55 backdrop:backdrop-blur-xs sm:mt-0 sm:ml-auto sm:h-dvh sm:max-h-none sm:w-[min(740px,100vw)] sm:rounded-none"
      >
        {selected && (
          <div className="flex h-full flex-col border-t border-c-border bg-c-bg text-c-fg sm:border-t-0 sm:border-l">
            <div
              {...swipeCloseProps}
              className="flex shrink-0 flex-col border-b border-c-border px-4 pt-2 pb-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4"
            >
              <span
                aria-hidden
                className="mx-auto mb-2 h-1 w-9 rounded-full bg-c-border sm:hidden"
              />
              <div className="flex items-center justify-between gap-3 sm:w-full">
                <span className="font-geist-m text-xs text-c-muted">
                  {dict.projects.kinds[selected.kind]} · {selected.year}
                </span>
                <button
                  type="button"
                  onClick={close}
                  autoFocus
                  aria-label={dict.projects.close}
                  className="grid size-8 place-items-center rounded-full border border-c-border bg-c-card text-xs font-medium text-c-fg transition-colors hover:border-c-muted sm:size-auto sm:rounded-md sm:px-2.5 sm:py-1"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="grow space-y-4 overflow-y-auto p-4 sm:space-y-5 sm:p-6">
              <h1
                id="clean-project-title"
                className="text-xl font-semibold tracking-tight sm:text-2xl"
              >
                {selected.name}
              </h1>

              {selected.media && (
                <ProjectGallery
                  key={selected.slug}
                  project={selected}
                  locale={locale}
                  skin="clean"
                  labels={dict.projects}
                />
              )}

              <p className="text-sm leading-6 text-c-fg">
                {dict.projects.items[selected.slug]}
              </p>

              <p className="border-l-2 border-c-border pl-3.5 text-sm leading-6 text-c-muted italic">
                {dict.projects.takeaways[selected.slug]}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {selected.tags.map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3 border-t border-c-border bg-c-card px-4 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] sm:px-5 sm:py-4">
              {selected.live && (
                <ButtonLink
                  href={selected.live}
                  target="_blank"
                  rel="noreferrer"
                  variant="primary"
                  size="sm"
                >
                  {dict.projects.seeLive}
                  <ArrowUpRightIcon size={14} />
                </ButtonLink>
              )}
              {selected.repo ? (
                <ButtonLink
                  href={selected.repo}
                  target="_blank"
                  rel="noreferrer"
                  variant="outline"
                  size="sm"
                >
                  {dict.projects.seeCode}
                  <ArrowUpRightIcon size={14} />
                </ButtonLink>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs text-c-muted">
                  <LockIcon size={14} />
                  {dict.projects.privateRepo}
                </span>
              )}
              {selected.extraLink && (
                <ButtonLink
                  href={selected.extraLink.href}
                  target="_blank"
                  rel="noreferrer"
                  variant="outline"
                  size="sm"
                >
                  {selected.extraLink.label[locale]}
                  <ArrowUpRightIcon size={14} />
                </ButtonLink>
              )}
            </div>
          </div>
        )}
      </dialog>
    </SectionShell>
  );
}
