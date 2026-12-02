"use client";

import { experience } from "@/content/experience";
import { projects, PROJECTS_PREVIEW_COUNT } from "@/content/projects";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { useExpandable } from "@/lib/hooks/useExpandable";
import { EraDeckSwitcher } from "../EraDeckSwitcher";
import type { PageProps } from "../types";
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

export function DocumentBody({ dict, locale, personas }: PageProps) {
  const mode = useMarkdownMode();
  const rendered = mode === "rendered";
  const {
    expanded: projectsExpanded,
    toggle: toggleProjects,
    anchorRef: projectsAnchorRef,
  } = useExpandable();
  const visibleProjects = projectsExpanded
    ? projects
    : projects.slice(0, PROJECTS_PREVIEW_COUNT);
  const hiddenProjectsCount = projects.length - PROJECTS_PREVIEW_COUNT;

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
            <EraDeckSwitcher dict={dict} surface="markdown" />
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

        {/* --- 02 Mon parcours --- */}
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
        </section>

        {/* --- 03 Mes projets --- */}
        <section id="projects" className="mt-12 scroll-mt-24">
          <SectionTitle
            id="projects"
            number={dict.projects.number}
            title={dict.projects.title}
            rendered={rendered}
          />
          <ul className="space-y-8">
            {visibleProjects.map((project) => {
              const kind = dict.projects.kinds[project.kind];
              const description = dict.projects.items[project.slug];
              const takeaway = dict.projects.takeaways[project.slug];

              return (
                <li key={project.slug} className="space-y-2">
                  {rendered ? (
                    <>
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <h3 className="text-base font-semibold text-[#1c1b18]">
                          {project.name}
                        </h3>
                        <span className="font-geist-m text-xs text-[#858076]">
                          ({kind} · {project.year})
                        </span>
                      </div>
                      <p className="text-[14.5px] leading-6 text-[#3b3934]">
                        {description}
                      </p>
                      <blockquote className="border-l-2 border-[#d4cfc4] pl-3.5 text-sm leading-6 text-[#55524b] italic">
                        {takeaway}
                      </blockquote>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {project.tags.map((tag) => (
                          <code
                            key={tag}
                            className="rounded bg-[#eeebe3] px-1.5 py-0.5 font-geist-m text-[11px] text-[#3b3934]"
                          >
                            {tag}
                          </code>
                        ))}
                      </div>
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-sm">
                        {project.live && (
                          <a
                            href={project.live}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
                          >
                            {dict.projects.seeLive} ↗
                          </a>
                        )}
                        {project.repo ? (
                          <a
                            href={project.repo}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
                          >
                            {dict.projects.seeCode} ↗
                          </a>
                        ) : (
                          <span className="font-geist-m text-xs text-[#858076]">
                            {dict.projects.privateRepo}
                          </span>
                        )}
                      </p>
                    </>
                  ) : (
                    <>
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
                      <p>{description}</p>
                      <p className="text-[#55524b]">
                        <span aria-hidden className="text-[#9a958b] select-none">
                          &gt;{" "}
                        </span>
                        {takeaway}
                      </p>
                      <div className="flex flex-wrap gap-1.5 text-xs">
                        {project.tags.map((tag) => (
                          <code
                            key={tag}
                            className="rounded bg-[#eeebe3] px-1.5 py-0.5 text-[#3b3934]"
                          >
                            `{tag}`
                          </code>
                        ))}
                      </div>
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        <span aria-hidden className="text-[#9a958b] select-none">
                          -
                        </span>
                        {project.live && (
                          <span>
                            <span className="text-[#9a958b]">[</span>
                            <a
                              href={project.live}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
                            >
                              {dict.projects.seeLive}
                            </a>
                            <span className="text-[#9a958b]">
                              ]({formatShortUrl(project.live)})
                            </span>
                          </span>
                        )}
                        {project.repo ? (
                          <span>
                            <span className="text-[#9a958b]">[</span>
                            <a
                              href={project.repo}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#00875a] underline decoration-[#00875a]/35 underline-offset-3 hover:decoration-[#00875a]"
                            >
                              {dict.projects.seeCode}
                            </a>
                            <span className="text-[#9a958b]">
                              ]({formatShortUrl(project.repo)})
                            </span>
                          </span>
                        ) : (
                          <span className="text-[#858076]">
                            ({dict.projects.privateRepo})
                          </span>
                        )}
                      </p>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
          {hiddenProjectsCount > 0 && (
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
                    : `${dict.projects.showMore} (+${hiddenProjectsCount})`}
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
                    : `${dict.projects.showMore} (+${hiddenProjectsCount})`}
                  ]
                </button>
              )}
            </div>
          )}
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
    </div>
  );
}
