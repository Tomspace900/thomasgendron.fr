"use client";

import { useState } from "react";
import { ProjectCardCover, ProjectGallery } from "../ProjectMedia";
import type { Dictionary, Locale } from "@/content/i18n";
import {
  featuredProjects,
  secondaryProjects,
  type Project,
} from "@/content/projects";
import { useExpandable } from "@/lib/hooks/useExpandable";
import { useProjectDialog } from "@/lib/hooks/useProjectDialog";
import { cn } from "@/lib/cn";

type Win95Tab = "general" | "preview" | "tech";

/** Projets en figures Word + fenêtre Propriétés Win95 au clic. */
export function ProjectsList({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const { expanded, toggle, anchorRef } = useExpandable<HTMLParagraphElement>();
  const { selected, open, close, dialogRef, handleClose } = useProjectDialog();
  const [activeTab, setActiveTab] = useState<Win95Tab>("general");

  function openProject(project: Project) {
    setActiveTab("general");
    open(project);
  }

  return (
    <div>
      <div className="mt-2 grid gap-4 sm:grid-cols-2">
        {featuredProjects.map((project, i) => (
          <button
            key={project.slug}
            type="button"
            onClick={() => openProject(project)}
            className="flex h-full w-full flex-col border border-black bg-[#fcfcfc] p-2.5 text-left transition-colors hover:bg-[#ffffe0]"
          >
            {project.media && (
              <ProjectCardCover
                name={project.name}
                media={project.media}
                className="border border-black"
              />
            )}

            <p className="mt-2 w-full border-b border-black/20 pb-1.5 text-center text-[12px] italic">
              {dict.word.figure} {i + 1} -{" "}
              <strong className="word-typo not-italic">{project.name}</strong> (
              {dict.projects.kinds[project.kind].toLowerCase()}, {project.year})
            </p>

            <p className="mt-2 grow text-[13.5px] leading-snug">
              {dict.projects.summaries[project.slug]}
            </p>

            <div className="mt-2.5 flex w-full items-center justify-between gap-2 border-t border-black/20 pt-2">
              <span className="text-[12px] italic text-black/75">
                {project.tags.join(", ")}
              </span>
              <span className="w95-btn shrink-0 px-2 py-0.5 text-[11px]">
                {dict.word.propertiesButton}
              </span>
            </div>
          </button>
        ))}
      </div>

      {expanded && secondaryProjects.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-[13px]">
            <tbody>
              {secondaryProjects.map((project) => (
                <tr key={project.slug} className="hover:bg-[#ffffcc]">
                  <td className="border border-black px-2 py-1.5 font-bold whitespace-nowrap">
                    {project.year}
                  </td>
                  <td className="border border-black px-2 py-1.5 font-bold whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openProject(project)}
                      className="word-link text-left font-bold"
                    >
                      <span className="word-typo">{project.name}</span>
                    </button>{" "}
                    <span className="text-[11px] font-normal italic text-black/70">
                      ({dict.projects.kinds[project.kind].toLowerCase()})
                    </span>
                  </td>
                  <td className="border border-black px-2 py-1.5">
                    {dict.projects.summaries[project.slug]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {secondaryProjects.length > 0 && (
        <p
          ref={anchorRef}
          className="mt-4 text-center font-[Arial,Helvetica,sans-serif]"
        >
          <button
            type="button"
            className="w95-btn font-bold"
            onClick={toggle}
            aria-expanded={expanded}
          >
            {expanded
              ? dict.projects.showLess
              : `${dict.projects.showMore} (+${secondaryProjects.length})`}
          </button>
        </p>
      )}

      {/* Fenêtre Propriétés Win95 : maximisée sur mobile, flottante sur desktop */}
      <dialog
        ref={dialogRef}
        onClose={handleClose}
        aria-labelledby="word-project-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-0 h-dvh max-h-none w-dvw max-w-none overflow-hidden border-0 bg-transparent p-0 backdrop:bg-black/35 sm:m-auto sm:h-auto sm:max-h-[90dvh] sm:w-[min(780px,calc(100vw-32px))] sm:overflow-visible"
      >
        {selected && (
          <div className="w95-raised flex h-full flex-col p-1 font-[Arial,Helvetica,sans-serif] text-black sm:h-auto sm:max-h-[90dvh] sm:shadow-[4px_4px_0_rgba(0,0,0,0.45)]">
            {/* Barre de titre Win95 */}
            <div className="flex shrink-0 items-center justify-between gap-2 bg-[linear-gradient(90deg,#000080_0%,#1084d0_100%)] px-2 py-1.5 text-xs font-bold text-white sm:py-1">
              <h1 id="word-project-title" className="truncate text-xs font-bold">
                {dict.word.propertiesTitle} {selected.name}
              </h1>
              <button
                type="button"
                onClick={close}
                aria-label={dict.projects.close}
                className="w95-btn px-2 py-0.5 text-xs leading-tight font-bold sm:px-1.5 sm:py-0 sm:text-[11px]"
              >
                ×
              </button>
            </div>

            {/* Onglets Win95 */}
            <div className="flex min-h-0 grow flex-col px-2 pt-2.5 sm:px-3 sm:pt-3">
              <div className="flex shrink-0 gap-0.5" role="tablist">
                {(
                  [
                    { id: "general", label: dict.word.tabGeneral },
                    ...(selected.media
                      ? [{ id: "preview" as const, label: dict.word.tabPreview }]
                      : []),
                    { id: "tech", label: dict.word.tabTech },
                  ] as const
                ).map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "relative top-[2px] border-2 border-b-0 px-3 py-1.5 text-xs text-black sm:py-1",
                        "border-t-white border-r-[#404040] border-l-white",
                        isActive
                          ? "z-20 bg-[#c0c0c0] pb-2 font-bold sm:pb-1.5"
                          : "z-10 mt-0.5 bg-[#b4b4b4]",
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="w95-raised relative z-10 min-h-0 grow space-y-3 overflow-y-auto p-4 text-xs">
                {activeTab === "general" && (
                  <>
                    <div className="flex items-start gap-3 border-b border-[#808080] pb-3">
                      <div
                        aria-hidden
                        className="w95-sunken grid size-10 shrink-0 place-items-center bg-white text-base font-bold"
                      >
                        📄
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold">{selected.name}</p>
                        <p className="text-[11px] text-[#404040]">
                          {dict.projects.kinds[selected.kind]} · {selected.year}
                        </p>
                      </div>
                    </div>

                    <p className="text-[13px] leading-relaxed sm:text-xs">
                      {dict.projects.items[selected.slug]}
                    </p>

                    <fieldset className="border border-[#808080] p-2.5">
                      <legend className="px-1 text-[11px] font-bold">
                        {dict.word.noteLabel}
                      </legend>
                      <p className="text-[13px] leading-relaxed italic sm:text-xs">
                        {dict.projects.takeaways[selected.slug]}
                      </p>
                    </fieldset>
                  </>
                )}

                {activeTab === "preview" && selected.media && (
                  <ProjectGallery
                    key={selected.slug}
                    project={selected}
                    locale={locale}
                    skin="word"
                    labels={dict.projects}
                  />
                )}

                {activeTab === "tech" && (
                  <dl className="grid grid-cols-[minmax(90px,auto)_1fr] gap-x-3 gap-y-2 text-xs">
                    <dt className="font-bold">{dict.word.stackLabel} :</dt>
                    <dd>{selected.tags.join(", ")}</dd>
                    <dt className="font-bold">{dict.word.repoLabel} :</dt>
                    <dd className="break-all">
                      {selected.repo ? (
                        <a
                          href={selected.repo}
                          target="_blank"
                          rel="noreferrer"
                          className="word-link"
                        >
                          {selected.repo}
                        </a>
                      ) : (
                        dict.projects.privateRepo
                      )}
                    </dd>
                    <dt className="font-bold">{dict.word.urlLabel} :</dt>
                    <dd className="break-all">
                      {selected.live ? (
                        <a
                          href={selected.live}
                          target="_blank"
                          rel="noreferrer"
                          className="word-link"
                        >
                          {selected.live}
                        </a>
                      ) : (
                        "-"
                      )}
                    </dd>
                    {selected.extraLink && (
                      <>
                        <dt className="font-bold">
                          {selected.extraLink.label[locale]} :
                        </dt>
                        <dd className="break-all">
                          <a
                            href={selected.extraLink.href}
                            target="_blank"
                            rel="noreferrer"
                            className="word-link"
                          >
                            {selected.extraLink.href}
                          </a>
                        </dd>
                      </>
                    )}
                  </dl>
                )}
              </div>
            </div>

            {/* Boutons du bas */}
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 px-2 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-3 sm:py-3">
              {selected.live && (
                <a
                  href={selected.live}
                  target="_blank"
                  rel="noreferrer"
                  className="w95-btn text-black no-underline"
                >
                  {dict.projects.seeLive}…
                </a>
              )}
              {selected.repo && (
                <a
                  href={selected.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="w95-btn text-black no-underline"
                >
                  {dict.projects.seeCode}…
                </a>
              )}
              {selected.extraLink && (
                <a
                  href={selected.extraLink.href}
                  target="_blank"
                  rel="noreferrer"
                  className="w95-btn text-black no-underline"
                >
                  {selected.extraLink.label[locale]}…
                </a>
              )}
              <button
                type="button"
                onClick={close}
                autoFocus
                className="w95-btn px-5 font-bold"
              >
                {dict.word.okButton}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
