"use client";

import { ProjectCardCover, ProjectGallery } from "../ProjectMedia";
import type { Dictionary, Locale } from "@/content/i18n";
import {
  featuredProjects,
  secondaryProjects,
  type Project,
} from "@/content/projects";
import { useExpandable } from "@/lib/hooks/useExpandable";
import { useProjectDialog } from "@/lib/hooks/useProjectDialog";
import { WordText } from "./WordText";
import { W95Button, WinGlyph } from "./Win95UI";
import { useWordState } from "./wordStore";

/**
 * Projets en figures Word + fenêtre Propriétés Win95 en vue unique lisible
 * (captures, récit, note personnelle et détails techniques visibles d'un seul flux).
 */
export function ProjectsList({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const { expanded, toggle, anchorRef } = useExpandable<HTMLParagraphElement>();
  const { selected, open, close, dialogRef, handleClose } = useProjectDialog();
  const { wrapPanic, zoom } = useWordState();

  function openProject(project: Project) {
    if (wrapPanic) return;
    open(project);
  }

  return (
    <div>
      <div className="word-proj-grid mt-2 grid gap-4 sm:grid-cols-2">
        {featuredProjects.map((project, i) => (
          <article
            key={project.slug}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a, button, [role='button']")) {
                return;
              }
              openProject(project);
            }}
            className="flex h-full w-full cursor-pointer flex-col border border-black bg-[#fcfcfc] p-2.5 text-left transition-colors hover:bg-[#ffffe0]"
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
              <strong className="not-italic">
                <WordText text={project.name} locale={locale} />
              </strong>{" "}
              ({dict.projects.kinds[project.kind].toLowerCase()}, {project.year})
            </p>

            <p className="mt-2 grow text-[13.5px] leading-snug">
              <WordText
                text={dict.projects.summaries[project.slug]}
                locale={locale}
              />
            </p>

            <div className="mt-2.5 flex w-full items-center justify-between gap-2 border-t border-black/20 pt-2">
              <span className="text-[12px] text-black/75 italic">
                <WordText text={project.tags.join(", ")} locale={locale} />
              </span>
              <W95Button
                size="sm"
                onClick={() => openProject(project)}
                className="shrink-0 text-[11px]"
              >
                {dict.word.propertiesButton}
              </W95Button>
            </div>
          </article>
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
                      <WordText text={project.name} locale={locale} />
                    </button>{" "}
                    <span className="text-[11px] font-normal text-black/70 italic">
                      ({dict.projects.kinds[project.kind].toLowerCase()})
                    </span>
                  </td>
                  <td className="border border-black px-2 py-1.5">
                    <WordText
                      text={dict.projects.summaries[project.slug]}
                      locale={locale}
                    />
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
          <W95Button
            className="font-bold"
            onClick={toggle}
            aria-expanded={expanded}
          >
            {expanded
              ? dict.projects.showLess
              : `${dict.projects.showMore} (+${secondaryProjects.length})`}
          </W95Button>
        </p>
      )}

      {/* Fenêtre Propriétés Win95 : vue unique claire (maximisée sur mobile, flottante sur desktop) */}
      <dialog
        ref={dialogRef}
        onClose={handleClose}
        aria-labelledby="word-project-title"
        style={zoom !== 100 ? { zoom: 100 / zoom } : undefined}
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-0 h-dvh max-h-none w-dvw max-w-none overflow-hidden border-0 bg-transparent p-0 backdrop:bg-black/35 sm:m-auto sm:h-auto sm:max-h-[90dvh] sm:w-[min(820px,calc(100vw-32px))] sm:overflow-visible"
      >
        {selected && (
          <div className="w95-raised flex h-full flex-col p-1 font-[Arial,Helvetica,sans-serif] text-black sm:h-auto sm:max-h-[90dvh] sm:shadow-[4px_4px_0_rgba(0,0,0,0.45)]">
            {/* Barre de titre Win95 */}
            <div className="flex shrink-0 items-center justify-between gap-2 bg-[linear-gradient(90deg,#000080_0%,#1084d0_100%)] px-2 py-1.5 text-xs font-bold text-white sm:py-1">
              <h2 id="word-project-title" className="truncate text-xs font-bold">
                {dict.word.propertiesTitle} {selected.name}
              </h2>
              <W95Button
                size="icon"
                onClick={close}
                aria-label={dict.projects.close}
              >
                <WinGlyph kind="close" />
              </W95Button>
            </div>

            {/* Contenu défilable en un seul flux lisible */}
            <div className="min-h-0 grow space-y-4 overflow-y-auto p-3 sm:p-4">
              {/* En-tête fiche projet + stack immédiatement visible */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#808080] pb-3">
                <div className="flex items-start gap-3">
                  <div
                    aria-hidden="true"
                    className="w95-sunken grid size-10 shrink-0 place-items-center bg-white text-base font-bold"
                  >
                    📄
                  </div>
                  <div className="min-w-0">
                    <p className="text-base leading-tight font-bold">
                      {selected.name}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#404040]">
                      {dict.projects.kinds[selected.kind]} · {selected.year}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {selected.tags.map((tag) => (
                    <span
                      key={tag}
                      className="w95-sunken bg-white px-2 py-0.5 text-[11px] font-bold text-black"
                    >
                      <WordText text={tag} locale={locale} />
                    </span>
                  ))}
                </div>
              </div>

              {/* Aperçu visuel directement visible sans onglet caché */}
              {selected.media && (
                <div className="w95-sunken overflow-hidden bg-[#f4f4f4] px-4 py-2">
                  <ProjectGallery
                    key={selected.slug}
                    project={selected}
                    locale={locale}
                    skin="word"
                    labels={dict.projects}
                  />
                </div>
              )}

              {/* Récit du projet sur fond feuille blanche lisible */}
              <div className="w95-sunken bg-white p-3.5 font-['Times_New_Roman',Times,serif] text-[15px] leading-relaxed text-black">
                <p>
                  <WordText
                    text={dict.projects.items[selected.slug]}
                    locale={locale}
                  />
                </p>
              </div>

              {/* Note personnelle */}
              <fieldset className="border border-[#808080] p-3">
                <legend className="px-1.5 text-[11.5px] font-bold">
                  {dict.word.noteLabel}
                </legend>
                <p className="text-[13px] leading-relaxed italic">
                  <WordText
                    text={dict.projects.takeaways[selected.slug]}
                    locale={locale}
                  />
                </p>
              </fieldset>

              {/* Détails techniques & liens directs */}
              <fieldset className="border border-[#808080] p-3">
                <legend className="px-1.5 text-[11.5px] font-bold">
                  {dict.word.tabTech}
                </legend>
                <dl className="grid grid-cols-[minmax(84px,auto)_1fr] gap-x-3 gap-y-1.5 text-[12px]">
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
                  {selected.live && (
                    <>
                      <dt className="font-bold">{dict.word.urlLabel} :</dt>
                      <dd className="break-all">
                        <a
                          href={selected.live}
                          target="_blank"
                          rel="noreferrer"
                          className="word-link"
                        >
                          {selected.live}
                        </a>
                      </dd>
                    </>
                  )}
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
              </fieldset>
            </div>

            {/* Boutons du bas */}
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-[#808080] px-2 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-3 sm:py-2.5">
              {selected.live && (
                <a
                  href={selected.live}
                  target="_blank"
                  rel="noreferrer"
                  className="w95-btn text-black no-underline"
                >
                  {selected.liveLabel?.[locale] ?? dict.projects.seeLive}…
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
              <W95Button
                primary
                onClick={close}
                autoFocus
                className="px-5"
              >
                {dict.word.okButton}
              </W95Button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
