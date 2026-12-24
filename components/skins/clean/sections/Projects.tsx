"use client";

import { useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { SectionShell } from "../SectionShell";
import { PreviewPin } from "../PreviewPin";
import { Badge } from "../ui/badge";
import { Button, ButtonLink } from "../ui/button";
import { LayersIcon, LockIcon, ArrowUpRightIcon } from "../ui/icons";
import { ProjectCardCover, ProjectGallery } from "../../ProjectMedia";
import type { Dictionary, Locale } from "@/content/i18n";
import {
  featuredProjects,
  projects,
  secondaryProjects,
  type Project,
  type ProjectKind,
} from "@/content/projects";
import { useExpandable } from "@/lib/hooks/useExpandable";
import { useProjectDialog } from "@/lib/hooks/useProjectDialog";
import { cn } from "@/lib/cn";
import { cleanCopy } from "../copy";
import { pushCleanLog, updateSpotlightGroup } from "../runtime";

const KIND_ORDER: Array<"all" | ProjectKind> = [
  "all",
  "public",
  "pro",
  "perso",
  "scolaire",
  "archive",
];

const STACK_CHIPS = ["React", "Convex", "Python", "Gemini", "Supabase"] as const;

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function Projects({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const copy = cleanCopy[locale].projects;
  const gridRef = useRef<HTMLUListElement>(null);
  const [activeKind, setActiveKind] = useState<"all" | ProjectKind>("all");
  const [activeStack, setActiveStack] = useState<string | null>(null);
  const { expanded, toggle, anchorRef } = useExpandable();
  const { selected, open, close, dialogRef, handleClose, swipeCloseProps } =
    useProjectDialog();

  const isFiltered = activeKind !== "all" || activeStack !== null;

  const displayedProjects = useMemo(() => {
    if (!isFiltered) {
      return expanded ? projects : featuredProjects;
    }
    return projects.filter((p) => {
      if (activeKind !== "all" && p.kind !== activeKind) return false;
      if (
        activeStack &&
        !p.tags.some((t) =>
          t.toLowerCase().includes(activeStack.toLowerCase()),
        )
      ) {
        return false;
      }
      return true;
    });
  }, [activeKind, activeStack, isFiltered, expanded]);

  const handleOpen = (project: Project) => {
    pushCleanLog("DIALOG", `open project/${project.slug}`, "accent");
    open(project);
  };

  return (
    <SectionShell
      id="projects"
      icon={<LayersIcon size={17} />}
      number={dict.projects.number}
      title={dict.projects.title}
      spec="SectionShell#projects · spotlight-1px"
    >
      {/* Filtres interactifs par type (layoutId) et stack */}
      <div className="mb-6 flex flex-col gap-3">
        <div
          data-spec="FilterTabs · layoutId"
          className="c-radius-sm inline-flex w-fit flex-wrap items-center gap-1 border border-c-border bg-[var(--c-surface)] p-1 text-xs"
        >
          {KIND_ORDER.map((kind) => {
            const active = activeKind === kind;
            const label = kind === "all" ? copy.all : dict.projects.kinds[kind];
            return (
              <button
                key={kind}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setActiveKind(kind);
                  pushCleanLog("FILTER", `kind -> ${kind}`, "info");
                }}
                className={cn(
                  "c-radius-xs relative px-2.5 py-1 font-medium transition-colors",
                  active ? "text-c-bg" : "text-c-muted hover:text-c-fg",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="clean-projects-kind-pill"
                    transition={{ type: "spring", stiffness: 500, damping: 36 }}
                    className="c-radius-xs absolute inset-0 bg-c-fg"
                    aria-hidden
                  />
                )}
                <span className="relative z-10">
                  {label}
                  {kind === "all" && (
                    <span className="ml-1 font-geist-m opacity-70">
                      {projects.length}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="mr-1 font-geist-m text-[11px] text-[var(--c-subtle)]">
            {copy.stackLabel}
          </span>
          {STACK_CHIPS.map((stack) => {
            const active = activeStack === stack;
            return (
              <button
                key={stack}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  const next = active ? null : stack;
                  setActiveStack(next);
                  pushCleanLog("FILTER", `stack -> ${next ?? "all"}`, "info");
                }}
                className={cn(
                  "c-radius-pill border px-2.5 py-0.5 font-medium transition-colors",
                  active
                    ? "border-c-accent bg-[var(--c-accent-soft)] text-c-accent"
                    : "border-c-border bg-[var(--c-surface)] text-c-muted hover:border-c-fg hover:text-c-fg",
                )}
              >
                {stack}
              </button>
            );
          })}
          {isFiltered && (
            <button
              type="button"
              onClick={() => {
                setActiveKind("all");
                setActiveStack(null);
                pushCleanLog("FILTER", "reset", "info");
              }}
              className="ml-1 font-geist-m text-[11px] text-c-accent hover:underline"
            >
              {copy.reset} ×
            </button>
          )}
        </div>
      </div>

      {/* Grille unifiée avec Spotlight curseur 1px (phares, « Voir plus » et filtres) */}
      {displayedProjects.length === 0 ? (
        <p className="c-radius border border-dashed border-[var(--c-border-strong)] p-8 text-center text-sm text-c-muted">
          {copy.empty}
        </p>
      ) : (
        <ul
          ref={gridRef}
          onPointerMove={(e) => updateSpotlightGroup(gridRef.current, e)}
          className="c-spot-group grid gap-5 sm:grid-cols-2"
        >
          {displayedProjects.map((project) => (
            <li
              key={project.slug}
              data-spec={`Card · ${project.slug}`}
              className="c-spot-card"
            >
              {project.slug === "geodoku" && (
                <PreviewPin
                  noteKey="geodoku"
                  locale={locale}
                  align="left"
                  className="top-3 left-3"
                />
              )}
              {project.slug === "phase-diversity" && (
                <PreviewPin
                  noteKey="phaseDiversity"
                  locale={locale}
                  align="right"
                  className="top-3 right-3"
                />
              )}
              <button
                type="button"
                onClick={() => handleOpen(project)}
                className="c-spot-inner group flex h-full w-full flex-col text-left"
              >
                {project.media && (
                  <div className="relative">
                    <ProjectCardCover
                      name={project.name}
                      media={project.media}
                      className="border-b border-c-border"
                      imageClassName="transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    {(project.badgeLabel || project.live) && (
                      <span className="c-radius-pill absolute right-3 bottom-3 inline-flex items-center gap-1.5 border border-emerald-500/35 bg-black/75 px-2.5 py-0.5 font-geist-m text-[10px] text-emerald-400 backdrop-blur-md">
                        <span className="size-1.5 rounded-full bg-emerald-400" />
                        {project.badgeLabel ?? hostnameOf(project.live!)}
                      </span>
                    )}
                  </div>
                )}

                <div className="flex w-full grow flex-col p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-semibold group-hover:underline">
                      {project.name}
                    </h3>
                    <span className="flex items-center gap-1.5 font-geist-m text-xs whitespace-nowrap text-c-muted">
                      {!project.repo && (
                        <LockIcon size={12} className="opacity-70" />
                      )}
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
      )}

      {!isFiltered && secondaryProjects.length > 0 && (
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
              className="flex shrink-0 flex-col border-b border-c-border bg-[var(--c-surface)] px-4 pt-2 pb-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4"
            >
              <span
                aria-hidden
                className="mx-auto mb-2 h-1 w-9 rounded-full bg-c-border sm:hidden"
              />
              <div className="flex items-center justify-between gap-3 sm:w-full">
                <span className="font-geist-m text-xs text-c-muted">
                  projects / <strong className="text-c-fg">{selected.slug}</strong>{" "}
                  · {dict.projects.kinds[selected.kind]} · {selected.year}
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
              <h2
                id="clean-project-title"
                className="text-xl font-semibold tracking-tight sm:text-2xl"
              >
                {selected.name}
              </h2>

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

              <p className="border-l-2 border-c-accent pl-3.5 text-sm leading-6 text-c-muted italic">
                {dict.projects.takeaways[selected.slug]}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {selected.tags.map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3 border-t border-c-border bg-[var(--c-surface)] px-4 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] sm:px-5 sm:py-4">
              {selected.live && (
                <ButtonLink
                  href={selected.live}
                  target="_blank"
                  rel="noreferrer"
                  variant="primary"
                  size="sm"
                >
                  {selected.liveLabel?.[locale] ?? dict.projects.seeLive}
                  <ArrowUpRightIcon size={14} />
                </ButtonLink>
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
            </div>
          </div>
        )}
      </dialog>
    </SectionShell>
  );
}
