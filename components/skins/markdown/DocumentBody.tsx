"use client";

import { experience } from "@/content/experience";
import { featuredProjects, secondaryProjects } from "@/content/projects";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { useExpandable } from "@/lib/hooks/useExpandable";
import { useProjectDialog } from "@/lib/hooks/useProjectDialog";
import { ProjectCardCover, ProjectGallery } from "../ProjectMedia";
import type { PageProps } from "../types";
import { AddToContacts } from "@/components/system/AddToContacts";
import { Debrief } from "./Debrief";
import { PhotosSection } from "./PhotosSection";
import { useMarkdownMode } from "./modeStore";

function formatShortUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

function SectionTitle({
  id,
  number,
  title,
  rendered,
}: {
  id: string;
  number: string;
  title: string;
  rendered: boolean;
}) {
  if (rendered) {
    return (
      <h2 className="mb-5 flex items-baseline gap-2.5 border-b border-[#e6e2d8] pb-2 text-xl font-semibold tracking-tight text-[#1c1b18]">
        <a
          href={`#${id}`}
          className="group inline-flex items-baseline gap-2.5 hover:text-[#00875a]"
        >
          <span className="font-geist-m text-xs font-normal text-[#858076]">
            {number}
          </span>
          <span>{title}</span>
        </a>
      </h2>
    );
  }

  return (
    <h2 className="mb-4 text-base font-bold text-[#1c1b18]">
      <a href={`#${id}`} className="hover:text-[#00875a]">
        <span aria-hidden className="font-normal text-[#9a958b] select-none">
          ##{" "}
        </span>
        {number} - {title}
      </a>
    </h2>
  );
}

export function DocumentBody({
  dict,
  locale,
  personas,
  contactQr,
}: PageProps) {
  const mode = useMarkdownMode();
  const rendered = mode === "rendered";
  const {
    expanded: projectsExpanded,
    toggle: toggleProjects,
    anchorRef: projectsAnchorRef,
  } = useExpandable();
  const { selected, open, close, dialogRef, handleClose, swipeCloseProps } =
    useProjectDialog();

  return (
    <div className="min-h-screen bg-[#faf9f6] text-[#1c1b18]">
      <article
        className={cn(
          "mx-auto max-w-[740px] px-5 pt-24 pb-20 sm:px-8 sm:pt-28",
          rendered
            ? "font-geist text-[15px] leading-7 text-[#262521]"
            : "font-geist-m text-[13.5px] leading-7 text-[#262521]",
        )}
      >
        {/* --- Hero --- */}
        <section id="top" className="scroll-mt-24 space-y-5">
          {rendered ? (
            <div>
              <p className="font-geist-m text-xs text-[#858076]">
                {dict.hero.hello}
              </p>
              <h1 className="mt-1 border-b border-[#e6e2d8] pb-3 text-3xl font-semibold tracking-tight text-[#1c1b18] sm:text-4xl">
                {site.name}
              </h1>
              <blockquote className="mt-4 border-l-2 border-[#d4cfc4] pl-4 text-base text-[#55524b] italic">
                {dict.hero.tagline}
              </blockquote>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-[#858076]">
                &lt;!-- {dict.hero.hello} --&gt;
              </p>
              <h1 className="text-2xl font-bold text-[#1c1b18] sm:text-[26px]">
                <span
                  aria-hidden
                  className="font-normal text-[#9a958b] select-none"
                >
                  #{" "}
                </span>
                {site.name}
              </h1>
              <p className="text-[#4a4740]">
                <span aria-hidden className="text-[#9a958b] select-none">
                  &gt;{" "}
                </span>
                {dict.hero.tagline}
              </p>
            </div>
          )}

          {/* --- Manifesto & 4 styles --- */}
          <div
            className={cn(
              rendered
                ? "rounded-lg border border-[#e6e2d8] bg-[#f3f0e8]/55 p-5"
                : "border-y border-dashed border-[#dad5c9] py-4",
            )}
          >
            {rendered ? (
              <p className="text-base font-semibold text-[#1c1b18]">
                {dict.manifesto.punch}
              </p>
            ) : (
              <p className="font-bold text-[#1c1b18]">
                <span
                  aria-hidden
                  className="font-normal text-[#9a958b] select-none"
                >
                  ##{" "}
                </span>
                {dict.manifesto.punch}
              </p>
            )}
            <p className="mt-1.5 text-[13.5px] leading-6 text-[#55524b]">
              {dict.manifesto.body}
            </p>
          </div>
        </section>

        {/* --- 01 En bref --- */}
        <section id="about" className="mt-12 scroll-mt-24 space-y-4">
          <SectionTitle
            id="about"
            number={dict.about.number}
            title={dict.about.title}
            rendered={rendered}
          />
          {dict.about.body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </section>

        {/* --- 02 Mes projets --- */}
        <section id="projects" className="mt-12 scroll-mt-24">
          <SectionTitle
            id="projects"
            number={dict.projects.number}
            title={dict.projects.title}
            rendered={rendered}
          />

          {rendered ? (
            <ul className="grid gap-4 sm:grid-cols-2">
              {featuredProjects.map((project) => {
                const kind = dict.projects.kinds[project.kind];
                return (
                  <li key={project.slug}>
                    <button
                      type="button"
                      onClick={() => open(project)}
                      className="group flex h-full w-full flex-col overflow-hidden rounded-lg border border-[#e6e2d8] bg-white text-left transition-colors hover:border-[#00875a]"
                    >
                      {project.media && (
                        <ProjectCardCover
                          name={project.name}
                          media={project.media}
                          className="border-b border-[#e6e2d8]"
                        />
                      )}
                      <div className="flex w-full grow flex-col p-4">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-base font-semibold text-[#1c1b18] group-hover:text-[#00875a]">
                            {project.name}
                          </h3>
                          <span className="font-geist-m text-[11px] whitespace-nowrap text-[#858076]">
                            {kind} · {project.year}
                          </span>
                        </div>
                        <p className="mt-1.5 grow text-[13.5px] leading-6 text-[#4a4740]">
                          {dict.projects.summaries[project.slug]}
                        </p>
                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#eeebe3] pt-2.5 font-geist-m text-[11px]">
                          <span className="truncate text-[#858076]">
                            {project.tags.slice(0, 2).join(" · ")}
                          </span>
                          <span className="shrink-0 text-[#00875a]">
                            projects/{project.slug}.md →
                          </span>
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <ul className="space-y-4">
              {featuredProjects.map((project) => {
                const kind = dict.projects.kinds[project.kind];
                return (
                  <li key={project.slug}>
                    <button
                      type="button"
                      onClick={() => open(project)}
                      className="group w-full rounded border border-dashed border-[#dad5c9] bg-[#f3f0e8]/55 p-3.5 text-left transition-colors hover:border-[#00875a]"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <h3 className="font-bold text-[#1c1b18]">
                          <span
                            aria-hidden
                            className="font-normal text-[#9a958b] select-none"
                          >
                            ###{" "}
                          </span>
                          {project.name}{" "}
                          <span className="font-normal text-[#858076]">
                            ({kind} · {project.year})
                          </span>
                        </h3>
                        <span className="text-xs text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 group-hover:decoration-[#00875a]">
                          projects/{project.slug}.md
                        </span>
                      </div>
                      {project.media && (
                        <p className="mt-1 text-xs text-[#858076]">
                          ![{project.name}]({project.media.cover.src})
                        </p>
                      )}
                      <p className="mt-1.5 text-[#3b3934]">
                        {dict.projects.summaries[project.slug]}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {projectsExpanded && secondaryProjects.length > 0 && (
            <ul className="mt-5 divide-y divide-[#e6e2d8] border-y border-[#e6e2d8]">
              {secondaryProjects.map((project) => (
                <li key={project.slug}>
                  <button
                    type="button"
                    onClick={() => open(project)}
                    className="group flex w-full flex-col gap-0.5 py-2.5 text-left text-[13px] transition-colors hover:text-[#00875a] sm:flex-row sm:items-baseline sm:justify-between sm:gap-3"
                  >
                    <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 sm:flex-nowrap">
                      {!rendered && (
                        <span
                          aria-hidden
                          className="text-[#9a958b] select-none"
                        >
                          -
                        </span>
                      )}
                      <span className="font-geist-m text-xs whitespace-nowrap text-[#858076]">
                        {dict.projects.kinds[project.kind]} · {project.year}
                      </span>
                      <strong className="shrink-0 text-[#1c1b18] group-hover:text-[#00875a]">
                        {project.name}
                      </strong>
                      <span className="text-[#55524b] sm:truncate">
                        {dict.projects.summaries[project.slug]}
                      </span>
                    </span>
                    <span className="shrink-0 font-geist-m text-[11px] text-[#00875a]">
                      projects/{project.slug}.md
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {secondaryProjects.length > 0 && (
            <div ref={projectsAnchorRef} className="mt-6">
              {rendered ? (
                <button
                  type="button"
                  onClick={toggleProjects}
                  aria-expanded={projectsExpanded}
                  className="rounded border border-[#dad5c9] bg-[#f3f0e8] px-3 py-1.5 font-geist-m text-xs text-[#1c1b18] transition-colors hover:border-[#9a958b] hover:bg-[#eae6dc]"
                >
                  {projectsExpanded
                    ? dict.projects.showLess
                    : `${dict.projects.showMore} (+${secondaryProjects.length})`}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={toggleProjects}
                  aria-expanded={projectsExpanded}
                  className="text-xs text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
                >
                  [
                  {projectsExpanded
                    ? dict.projects.showLess
                    : `${dict.projects.showMore} (+${secondaryProjects.length})`}
                  ]
                </button>
              )}
            </div>
          )}
        </section>

        {/* --- 03 Mon parcours --- */}
        <section id="experience" className="mt-12 scroll-mt-24">
          <SectionTitle
            id="experience"
            number={dict.experience.number}
            title={dict.experience.title}
            rendered={rendered}
          />
          <ul className="space-y-5">
            {experience.map((entry) => (
              <li key={entry.slug} className="space-y-1">
                {rendered ? (
                  <>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <p className="font-semibold text-[#1c1b18]">
                        {entry.title[locale]}{" "}
                        <span className="font-normal text-[#6f6b63]">
                          - {entry.place[locale]}
                        </span>
                      </p>
                      <span className="font-geist-m text-xs text-[#858076]">
                        {entry.period[locale]}
                      </span>
                    </div>
                    <p className="text-sm leading-6 text-[#4a4740]">
                      {entry.description[locale]}
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      <span aria-hidden className="text-[#9a958b] select-none">
                        -{" "}
                      </span>
                      <span aria-hidden className="text-[#9a958b] select-none">
                        **
                      </span>
                      <strong className="font-bold text-[#1c1b18]">
                        {entry.title[locale]}
                      </strong>
                      <span aria-hidden className="text-[#9a958b] select-none">
                        **
                      </span>{" "}
                      - {entry.place[locale]}{" "}
                      <span className="text-[#858076]">
                        ({entry.period[locale]})
                      </span>
                    </p>
                    <p className="pl-4 text-[#4a4740]">
                      {entry.description[locale]}
                    </p>
                  </>
                )}
              </li>
            ))}
          </ul>

          <div className="mt-6">
            {rendered ? (
              <a
                href={site.cvPath}
                download="Thomas_Gendron_CV_2026.pdf"
                className="inline-block rounded-md border border-[#c9c3b6] bg-[#f3f0e8] px-3.5 py-1.5 font-geist-m text-xs font-medium text-[#1c1b18] transition-colors hover:border-[#8f897d] hover:bg-[#eae6dc]"
              >
                {dict.contact.cvButton} ↗
              </a>
            ) : (
              <p className="text-[13px]">
                <span className="text-[#9a958b]">- [</span>
                <a
                  href={site.cvPath}
                  download="Thomas_Gendron_CV_2026.pdf"
                  className="text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
                >
                  {dict.contact.cvButton}
                </a>
                <span className="text-[#9a958b]">]({site.cvPath})</span>
              </p>
            )}
          </div>
        </section>

        {/* --- 04 Plus personnel (Photos) --- */}
        <section id="photos" className="mt-12 scroll-mt-24">
          <SectionTitle
            id="photos"
            number={dict.photos.number}
            title={dict.photos.title}
            rendered={rendered}
          />
          <PhotosSection dict={dict} locale={locale} mode={mode} />
        </section>

        {/* --- 05 Le mot de la fin (Debrief) --- */}
        <section id="debrief" className="mt-12 scroll-mt-24">
          <SectionTitle
            id="debrief"
            number={dict.debrief.number}
            title={dict.debrief.title}
            rendered={rendered}
          />
          <Debrief dict={dict} mode={mode} />
        </section>

        {/* --- 06 Me contacter --- */}
        <section id="contact" className="mt-12 scroll-mt-24 space-y-4">
          <SectionTitle
            id="contact"
            number={dict.contact.number}
            title={dict.contact.title}
            rendered={rendered}
          />
          <p>{dict.contact.catch}</p>

          {rendered ? (
            <>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={`mailto:${site.email}`}
                  className="rounded-md bg-[#1c1b18] px-4 py-2 font-geist-m text-xs font-medium text-[#faf9f6] transition-colors hover:bg-[#383630]"
                >
                  {dict.contact.emailButton}
                </a>
                <a
                  href={site.cvPath}
                  download="Thomas_Gendron_CV_2026.pdf"
                  className="rounded-md border border-[#c9c3b6] bg-[#f3f0e8] px-4 py-2 font-geist-m text-xs font-medium text-[#1c1b18] transition-colors hover:border-[#8f897d] hover:bg-[#eae6dc]"
                >
                  {dict.contact.cvButton}
                </a>
                <AddToContacts
                  locale={locale}
                  qrSvg={contactQr}
                  qrHint={dict.contact.qrHint}
                  className="rounded-md border border-[#c9c3b6] bg-[#f3f0e8] px-4 py-2 font-geist-m text-xs font-medium text-[#1c1b18] transition-colors hover:border-[#8f897d] hover:bg-[#eae6dc]"
                  panelClassName="rounded-md border border-dashed border-[#cfc9bc] bg-white font-geist-m text-xs text-[#1c1b18]"
                >
                  {dict.contact.addContact}
                </AddToContacts>
                <a
                  href="/llms.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-geist-m text-xs text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
                >
                  /llms.txt ↗
                </a>
              </div>

              <nav
                aria-label={dict.contact.socialsLabel}
                className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-sm"
              >
                {personas.map((persona) => (
                  <a
                    key={persona.key}
                    href={persona.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-baseline gap-1.5 text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
                  >
                    <span>{persona.label}</span>
                    <span className="text-xs text-[#858076] no-underline">
                      ({persona.tagline})
                    </span>
                  </a>
                ))}
              </nav>

              <p className="pt-2 font-geist-m text-xs text-[#6f6b63]">
                <span aria-hidden className="text-[#00875a]">
                  ●
                </span>{" "}
                {dict.contact.marquee}
              </p>
            </>
          ) : (
            <>
              <ul className="space-y-1.5 text-[13px]">
                <li>
                  <span className="text-[#9a958b]">- [</span>
                  <a
                    href={`mailto:${site.email}`}
                    className="text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
                  >
                    {dict.contact.emailButton}
                  </a>
                  <span className="text-[#9a958b]">](mailto:{site.email})</span>
                </li>
                <li>
                  <span className="text-[#9a958b]">- [</span>
                  <a
                    href={site.cvPath}
                    download="Thomas_Gendron_CV_2026.pdf"
                    className="text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
                  >
                    {dict.contact.cvButton}
                  </a>
                  <span className="text-[#9a958b]">]({site.cvPath})</span>
                </li>
                <li>
                  <span className="text-[#9a958b]">- [</span>
                  <AddToContacts
                    locale={locale}
                    qrSvg={contactQr}
                    qrHint={dict.contact.qrHint}
                    className="text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
                    panelClassName="my-2 rounded-md border border-dashed border-[#cfc9bc] bg-white text-xs text-[#1c1b18]"
                  >
                    {dict.contact.addContact}
                  </AddToContacts>
                  <span className="text-[#9a958b]">]({site.vcardPath})</span>
                </li>
                <li>
                  <span className="text-[#9a958b]">- [</span>
                  <a
                    href="/llms.txt"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
                  >
                    /llms.txt
                  </a>
                  <span className="text-[#9a958b]">](/llms.txt)</span>
                </li>
              </ul>

              <nav aria-label={dict.contact.socialsLabel}>
                <ul className="space-y-1.5 text-[13px]">
                  {personas.map((persona) => (
                    <li key={persona.key}>
                      <span className="text-[#9a958b]">- [</span>
                      <a
                        href={persona.href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
                      >
                        {persona.label}
                      </a>
                      <span className="text-[#9a958b]">
                        ]({formatShortUrl(persona.href)})
                      </span>{" "}
                      <span className="text-[#858076]">
                        - {persona.tagline}
                      </span>
                    </li>
                  ))}
                </ul>
              </nav>

              <p className="pt-1 text-xs text-[#858076]">
                &lt;!-- {dict.contact.marquee} --&gt;
              </p>
            </>
          )}
        </section>

        {/* --- Footer --- */}
        <footer className="mt-14 border-t border-dashed border-[#dad5c9] pt-6 font-geist-m text-xs text-[#858076]">
          <p>
            © {new Date().getFullYear()} - {dict.footer.credits}
          </p>
        </footer>
      </article>

      {/* Panneau projects/<slug>.md : bottom-sheet plein écran mobile, centré desktop */}
      <dialog
        ref={dialogRef}
        onClose={handleClose}
        aria-labelledby="md-project-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-0 mt-auto h-[94dvh] max-h-[94dvh] w-dvw max-w-none overflow-hidden rounded-t-xl border-0 bg-transparent p-0 backdrop:bg-[#1c1b18]/55 backdrop:backdrop-blur-[2px] sm:m-auto sm:h-auto sm:max-h-[90dvh] sm:w-[min(860px,calc(100vw-32px))] sm:rounded-lg sm:overflow-visible"
      >
        {selected && (
          <div
            className={cn(
              "flex h-full flex-col overflow-hidden rounded-t-xl border-t border-[#dad5c9] bg-[#faf9f6] text-[#1c1b18] sm:h-auto sm:max-h-[90dvh] sm:rounded-lg sm:border sm:shadow-2xl",
              rendered ? "font-geist" : "font-geist-m",
            )}
          >
            <div
              {...swipeCloseProps}
              className="flex shrink-0 flex-col border-b border-[#e6e2d8] bg-[#f3f0e8] px-4 pt-2 pb-2.5 font-geist-m text-xs sm:flex-row sm:items-center sm:justify-between sm:py-2.5"
            >
              <span
                aria-hidden
                className="mx-auto mb-2 h-1 w-9 rounded-full bg-[#c9c3b6] sm:hidden"
              />
              <div className="flex items-center justify-between gap-3 sm:w-full">
                <span className="truncate font-semibold text-[#1c1b18]">
                  projects/{selected.slug}.md
                </span>
                <button
                  type="button"
                  onClick={close}
                  autoFocus
                  aria-label={dict.projects.close}
                  className="rounded border border-[#dad5c9] bg-[#faf9f6] px-2.5 py-1 text-[11px] text-[#1c1b18] transition-colors hover:bg-[#eeebe3] sm:px-2 sm:py-0.5"
                >
                  [×]
                </button>
              </div>
            </div>

            <div
              className={cn(
                "grow space-y-4 overflow-y-auto p-4 sm:p-5",
                rendered ? "text-[14.5px] leading-6" : "text-[13px] leading-6",
              )}
            >
              {rendered ? (
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#e6e2d8] pb-2">
                  <h1
                    id="md-project-title"
                    className="text-xl font-semibold text-[#1c1b18] sm:text-2xl"
                  >
                    {selected.name}
                  </h1>
                  <span className="font-geist-m text-xs text-[#858076]">
                    {dict.projects.kinds[selected.kind]} · {selected.year}
                  </span>
                </div>
              ) : (
                <>
                  <pre className="overflow-x-auto rounded border border-[#e6e2d8] bg-[#f3f0e8] p-3 text-xs text-[#4a4740]">
                    {`---
slug: ${selected.slug}
year: ${selected.year}
kind: ${selected.kind}
stack: [${selected.tags.join(", ")}]
---`}
                  </pre>
                  <h1
                    id="md-project-title"
                    className="text-lg font-bold text-[#1c1b18]"
                  >
                    <span
                      aria-hidden
                      className="font-normal text-[#9a958b] select-none"
                    >
                      #{" "}
                    </span>
                    {selected.name}
                  </h1>
                </>
              )}

              {selected.media && (
                <ProjectGallery
                  key={selected.slug}
                  project={selected}
                  locale={locale}
                  skin="markdown"
                  labels={dict.projects}
                />
              )}

              <p className="text-[#262521]">
                {dict.projects.items[selected.slug]}
              </p>

              <blockquote className="border-l-2 border-[#00875a] pl-3.5 text-[#55524b] italic">
                {!rendered && (
                  <span
                    aria-hidden
                    className="not-italic text-[#9a958b] select-none"
                  >
                    &gt;{" "}
                  </span>
                )}
                {dict.projects.takeaways[selected.slug]}
              </blockquote>

              <div className="flex flex-wrap gap-1.5">
                {selected.tags.map((tag) => (
                  <code
                    key={tag}
                    className="rounded bg-[#eeebe3] px-1.5 py-0.5 font-geist-m text-xs text-[#3b3934]"
                  >
                    {rendered ? tag : `\`${tag}\``}
                  </code>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-4 border-t border-[#e6e2d8] bg-[#f3f0e8] px-4 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] font-geist-m text-xs sm:px-5 sm:py-3">
              {selected.live && (
                <a
                  href={selected.live}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
                >
                  {rendered
                    ? `${dict.projects.seeLive} ↗`
                    : `[${dict.projects.seeLive}](${formatShortUrl(selected.live)})`}
                </a>
              )}
              {selected.repo ? (
                <a
                  href={selected.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
                >
                  {rendered
                    ? `${dict.projects.seeCode} ↗`
                    : `[${dict.projects.seeCode}](${formatShortUrl(selected.repo)})`}
                </a>
              ) : (
                <span className="text-[#858076]">
                  {dict.projects.privateRepo}
                </span>
              )}
              {selected.extraLink && (
                <a
                  href={selected.extraLink.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
                >
                  {rendered
                    ? `${selected.extraLink.label[locale]} ↗`
                    : `[${selected.extraLink.label[locale]}](${formatShortUrl(selected.extraLink.href)})`}
                </a>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
