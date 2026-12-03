import Image from "next/image";
import { Fragment } from "react";
import type { Dictionary, Locale } from "@/content/i18n";
import { experience } from "@/content/experience";
import { photos as allPhotos, type Photo } from "@/content/photos";
import { featuredProjects, type Project } from "@/content/projects";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import type { Era } from "./eras";

type Props = { dict: Dictionary; locale: Locale };

const PHOTO_PICK = [
  "/images/photos/arches-astro.webp",
  "/images/photos/antelope.webp",
  "/images/photos/monument-valley.webp",
  "/images/photos/new-york.webp",
  "/images/photos/2023-10-18.webp",
  "/images/photos/north-rim.webp",
];
const photos: Photo[] = PHOTO_PICK.map(
  (file) => allPhotos.find((p) => p.file === file)!,
).filter(Boolean);

const CV_NAME = "Thomas_Gendron_CV_2026.pdf";

function shortUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

function projectLinks(project: Project) {
  return [
    project.live && { href: project.live, label: shortUrl(project.live) },
    project.repo && { href: project.repo, label: "GitHub" },
  ].filter(Boolean) as { href: string; label: string }[];
}

/**
 * Le reste du site (vrai contenu de `content/`) dans l'époque validée.
 * Version condensée des 4 skins : même langage visuel, sans dépendre des
 * providers du site (Concierge, transition de skin).
 */
export function EraSections({ era, dict, locale }: Props & { era: Era }) {
  switch (era) {
    case "word":
      return <WordSections dict={dict} locale={locale} />;
    case "riso":
      return <RisoSections dict={dict} locale={locale} />;
    case "clean":
      return <VercelSections dict={dict} locale={locale} />;
    case "markdown":
      return <MarkdownSections dict={dict} locale={locale} />;
  }
}

/* ------------------------------------------------------------------ 1997 */

function WordHeading({ id, number, title }: { id: string; number: string; title: string }) {
  return (
    <h2
      id={id}
      className="mt-10 mb-3 scroll-mt-6 font-[Arial,Helvetica,sans-serif] text-[19px] font-bold first:mt-0"
    >
      {parseInt(number, 10)}.&nbsp;&nbsp;{title}
    </h2>
  );
}

function WordSections({ dict, locale }: Props) {
  const marquee =
    Array(6).fill(dict.contact.marquee).join(" ✳︎ ") + " ✳︎ ";
  return (
    <div className="bg-[#868a8e] px-2 pt-2 pb-12 text-black sm:px-6">
      <div className="mx-auto max-w-[820px] border border-black/30 bg-white px-5 py-9 font-[Times_New_Roman,Times,serif] text-[15px] leading-relaxed shadow-[3px_3px_8px_rgba(0,0,0,0.45)] sm:px-16">
        <section>
          <WordHeading id="lab-about" number={dict.about.number} title={dict.about.title} />
          {dict.about.body.map((p, i) => (
            <p key={i} className="mb-2 indent-8 text-justify">
              {p}
            </p>
          ))}
        </section>

        <section>
          <WordHeading id="lab-projects" number={dict.projects.number} title={dict.projects.title} />
          {featuredProjects.map((project, i) => (
            <div key={project.slug} className="mb-7">
              {project.media && (
                <figure className="mx-auto w-full max-w-[460px]">
                  <div className="border-2 border-black p-1">
                    <Image
                      src={project.media.coverDesktop.src}
                      alt={project.name}
                      width={project.media.coverDesktop.width}
                      height={project.media.coverDesktop.height}
                      sizes="100px"
                      className="lab-pixelated aspect-16/10 w-full object-cover object-top"
                    />
                  </div>
                  <figcaption className="mt-1 text-center text-[13px] italic">
                    {dict.word.figure} {i + 1} : {project.name} ({dict.projects.kinds[project.kind]}, {project.year})
                  </figcaption>
                </figure>
              )}
              <p className="mt-2 text-justify">
                <b>{project.name}.</b> {dict.projects.summaries[project.slug]}
              </p>
              <p className="text-[14px]">
                <u>{dict.word.stackLabel}</u> : {project.tags.join(", ")}
                {projectLinks(project).map((link) => (
                  <Fragment key={link.href}>
                    {" · "}
                    <a href={link.href} target="_blank" rel="noreferrer" className="word-link">
                      {link.label}
                    </a>
                  </Fragment>
                ))}
              </p>
            </div>
          ))}
        </section>

        <section>
          <WordHeading id="lab-experience" number={dict.experience.number} title={dict.experience.title} />
          <table className="w-full border-collapse text-[14px]">
            <tbody>
              {experience.map((entry) => (
                <Fragment key={entry.slug}>
                  <tr>
                    <td className="border border-black px-2 py-1 align-top font-bold">
                      {entry.period[locale]}
                    </td>
                    <td className="border border-black px-2 py-1 align-top">
                      {entry.title[locale]}
                      <br />
                      <i>{entry.place[locale]}</i>
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2} className="border border-black px-2 py-1 text-[13px]">
                      {entry.description[locale]}
                    </td>
                  </tr>
                </Fragment>
              ))}
            </tbody>
          </table>
        </section>

        <section>
          <WordHeading id="lab-photos" number={dict.photos.number} title={dict.photos.title} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-5">
            {photos.map((photo, i) => (
              <figure key={photo.file} className={cn(i % 3 === 1 && "translate-y-3")}>
                <Image
                  src={photo.file}
                  alt={photo.alt[locale]}
                  width={photo.width}
                  height={photo.height}
                  sizes="120px"
                  className="lab-pixelated aspect-4/3 w-full border border-black object-cover"
                />
                <figcaption className="mt-0.5 text-[12px] italic">
                  {dict.word.figure} {i + 5} : {photo.location}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section>
          <WordHeading id="lab-contact" number={dict.contact.number} title={dict.contact.title} />
          <p>{dict.contact.catch}</p>
          <ul className="mt-2 list-disc pl-8">
            <li>
              <a href={`mailto:${site.email}`} className="word-link">
                {dict.contact.emailButton}
              </a>
            </li>
            <li>
              <a href={site.cvPath} download={CV_NAME} className="word-link">
                {dict.contact.cvButton}
              </a>{" "}
              <i className="text-[13px]">(.pdf, 1 page)</i>
            </li>
            {(["linkedin", "github", "instagram"] as const).map((key) => (
              <li key={key}>
                <a href={site.links[key]} target="_blank" rel="noreferrer" className="word-link">
                  {dict.personas[key].label}
                </a>{" "}
                - {dict.personas[key].tagline}
              </li>
            ))}
          </ul>
          <div className="mt-8 overflow-hidden border-2 border-black bg-[#c0c0c0] py-1">
            <div className="flex w-max animate-marquee text-[13px] font-bold whitespace-nowrap">
              <span>{marquee}</span>
              <span aria-hidden>{marquee}</span>
            </div>
          </div>
          <p className="mt-6 text-center text-[13px] italic">
            © {new Date().getFullYear()} - {dict.footer.credits}
          </p>
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 2018 */

const INK_BG: Record<Photo["ink"], string> = {
  rose: "bg-rose",
  blue: "bg-blue",
  sun: "bg-sun",
  leaf: "bg-leaf",
};

function RisoHeading({ id, number, title }: { id: string; number: string; title: string }) {
  return (
    <div className="mb-10">
      <p className="mb-2 font-mono text-sm font-bold tracking-widest uppercase opacity-80">
        {number} -
      </p>
      <h2
        id={id}
        className="display-title scroll-mt-6 text-[clamp(2.2rem,9vw,5.5rem)] [text-shadow:-3px_2px_0_var(--color-rose),3px_-2px_0_var(--color-blue)]"
      >
        {title}
      </h2>
    </div>
  );
}

function RisoSections({ dict, locale }: Props) {
  return (
    <div className="font-display text-ink">
      <section className="bg-paper px-6 py-20">
        <div className="mx-auto max-w-3xl">
          <RisoHeading id="lab-about" number={dict.about.number} title={dict.about.title} />
          <div className="space-y-5 text-lg leading-relaxed font-medium">
            {dict.about.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y-3 border-ink bg-sun px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <RisoHeading id="lab-projects" number={dict.projects.number} title={dict.projects.title} />
          <ul className="grid gap-8 md:grid-cols-2">
            {featuredProjects.map((project, i) => (
              <li
                key={project.slug}
                className={cn(
                  "border-3 border-ink bg-paper shadow-[8px_8px_0_var(--color-ink)]",
                  i % 2 ? "rotate-[0.6deg]" : "-rotate-[0.6deg]",
                )}
              >
                {project.media && (
                  <div className="relative overflow-hidden border-b-3 border-ink bg-rose">
                    <Image
                      src={project.media.coverDesktop.src}
                      alt={project.name}
                      width={project.media.coverDesktop.width}
                      height={project.media.coverDesktop.height}
                      sizes="(min-width: 768px) 45vw, 90vw"
                      className="aspect-16/10 w-full object-cover object-top contrast-125 grayscale mix-blend-multiply"
                    />
                    <div aria-hidden className="lab-halftone" />
                  </div>
                )}
                <div className="p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="display-title text-3xl">{project.name}</h3>
                    <span className="font-mono text-xs font-bold opacity-60">
                      {dict.projects.kinds[project.kind]} · {project.year}
                    </span>
                  </div>
                  <p className="mt-3 leading-relaxed font-medium">
                    {dict.projects.summaries[project.slug]}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2 border-t-3 border-ink/20 pt-3">
                    {project.tags.map((tag) => (
                      <span key={tag} className="border-2 border-ink px-2 py-0.5 font-mono text-[11px] font-bold uppercase">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-blue px-6 py-20 text-paper">
        <div className="mx-auto max-w-4xl">
          <RisoHeading id="lab-experience" number={dict.experience.number} title={dict.experience.title} />
          <ol className="border-t-3 border-paper">
            {experience.map((entry) => (
              <li key={entry.slug} className="border-b-3 border-paper py-5">
                <p className="font-mono text-xs font-bold tracking-wide uppercase opacity-80">
                  {entry.period[locale]} · {entry.place[locale]}
                </p>
                <h3 className="display-title mt-1 text-2xl">{entry.title[locale]}</h3>
                <p className="mt-2 text-sm leading-relaxed opacity-85">
                  {entry.description[locale]}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-paper px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <RisoHeading id="lab-photos" number={dict.photos.number} title={dict.photos.title} />
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3">
            {photos.map((photo, i) => (
              <figure
                key={photo.file}
                className={cn(
                  "border-3 border-ink p-1.5 shadow-[5px_5px_0_var(--color-ink)]",
                  INK_BG[photo.ink],
                  i % 2 ? "rotate-2" : "-rotate-1",
                )}
              >
                <Image
                  src={photo.file}
                  alt={photo.alt[locale]}
                  width={photo.width}
                  height={photo.height}
                  sizes="(min-width: 768px) 30vw, 45vw"
                  className="aspect-square w-full object-cover"
                />
                <figcaption className="mt-1 truncate font-mono text-[10px] font-bold uppercase">
                  {photo.location}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ink px-6 py-20 text-paper">
        <div className="mx-auto max-w-4xl">
          <RisoHeading id="lab-contact" number={dict.contact.number} title={dict.contact.title} />
          <p className="text-xl leading-snug font-medium">{dict.contact.catch}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={`mailto:${site.email}`}
              className="border-3 border-paper bg-rose px-4 py-2 font-mono text-sm font-bold text-ink uppercase shadow-[5px_5px_0_var(--color-sun)]"
            >
              {dict.contact.emailButton}
            </a>
            <a
              href={site.cvPath}
              download={CV_NAME}
              className="border-3 border-paper bg-paper px-4 py-2 font-mono text-sm font-bold text-ink uppercase"
            >
              {dict.contact.cvButton} ↗
            </a>
          </div>
          <p className="mt-12 font-mono text-xs opacity-60">© {new Date().getFullYear()} - {dict.footer.credits}</p>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ 2024 */

function VercelShell({
  id,
  number,
  title,
  children,
}: {
  id: string;
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-auto max-w-5xl border-t border-white/10 px-6 py-16">
      <p className="mb-3 font-geist-m text-xs tracking-wide text-[#a1a1a1]">{number}</p>
      <h2 id={id} className="mb-8 scroll-mt-6 text-2xl font-semibold tracking-tight md:text-3xl">
        {title}
      </h2>
      {children}
    </section>
  );
}

function VercelSections({ dict, locale }: Props) {
  return (
    <div className="bg-black pb-10 font-geist text-[#ededed]">
      <VercelShell id="lab-about" number={dict.about.number} title={dict.about.title}>
        <div className="max-w-2xl space-y-4 leading-7 text-[#a1a1a1]">
          {dict.about.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </VercelShell>

      <VercelShell id="lab-projects" number={dict.projects.number} title={dict.projects.title}>
        <ul className="grid gap-4 md:grid-cols-2">
          {featuredProjects.map((project) => (
            <li key={project.slug} className="overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0a]">
              {project.media && (
                <Image
                  src={project.media.coverDesktop.src}
                  alt={project.name}
                  width={project.media.coverDesktop.width}
                  height={project.media.coverDesktop.height}
                  sizes="(min-width: 768px) 45vw, 90vw"
                  className="aspect-16/10 w-full border-b border-white/10 object-cover object-top"
                />
              )}
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold">{project.name}</h3>
                  <span className="rounded-full border border-white/10 px-2 py-0.5 font-geist-m text-[11px] text-[#a1a1a1]">
                    {dict.projects.kinds[project.kind]} · {project.year}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-[#a1a1a1]">
                  {dict.projects.summaries[project.slug]}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                  {project.tags.map((tag) => (
                    <span key={tag} className="rounded-md bg-white/6 px-2 py-0.5 font-geist-m text-[11px] text-[#ededed]">
                      {tag}
                    </span>
                  ))}
                  {projectLinks(project).map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="ml-auto font-geist-m text-[11px] text-[#3b82f6]"
                    >
                      {link.label} ↗
                    </a>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </VercelShell>

      <VercelShell id="lab-experience" number={dict.experience.number} title={dict.experience.title}>
        <ol className="max-w-2xl space-y-7 border-l border-white/10 pl-6">
          {experience.map((entry) => (
            <li key={entry.slug} className="relative">
              <span
                aria-hidden
                className="absolute top-1.5 -left-[1.85rem] size-2.5 rounded-full border-2 border-black bg-[#3b82f6]"
              />
              <p className="font-geist-m text-xs text-[#a1a1a1]">{entry.period[locale]}</p>
              <h3 className="mt-1 font-semibold">{entry.title[locale]}</h3>
              <p className="text-sm text-[#a1a1a1]">{entry.place[locale]}</p>
              <p className="mt-1.5 text-sm leading-6 text-[#a1a1a1]">{entry.description[locale]}</p>
            </li>
          ))}
        </ol>
      </VercelShell>

      <VercelShell id="lab-photos" number={dict.photos.number} title={dict.photos.title}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {photos.map((photo) => (
            <figure key={photo.file} className="overflow-hidden rounded-lg border border-white/10">
              <Image
                src={photo.file}
                alt={photo.alt[locale]}
                width={photo.width}
                height={photo.height}
                sizes="(min-width: 768px) 30vw, 45vw"
                className="aspect-4/3 w-full object-cover"
              />
            </figure>
          ))}
        </div>
      </VercelShell>

      <VercelShell id="lab-contact" number={dict.contact.number} title={dict.contact.title}>
        <div className="rounded-xl border border-white/10 bg-[#0a0a0a] p-6">
          <p className="text-[#a1a1a1]">{dict.contact.catch}</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <a href={`mailto:${site.email}`} className="inline-flex h-10 items-center rounded-full bg-white px-4 text-sm font-medium text-black">
              {dict.contact.emailButton}
            </a>
            <a href={site.cvPath} download={CV_NAME} className="inline-flex h-10 items-center rounded-full border border-white/15 px-4 text-sm font-medium">
              {dict.contact.cvButton}
            </a>
          </div>
        </div>
        <p className="mt-10 font-geist-m text-xs text-[#666]">© {new Date().getFullYear()} {dict.footer.credits}</p>
      </VercelShell>
    </div>
  );
}

/* ------------------------------------------------------------------ 2026 */

function MdHeading({ id, number, title }: { id: string; number: string; title: string }) {
  return (
    <h2 id={id} className="mt-14 mb-4 scroll-mt-6 text-base font-bold first:mt-0">
      <span aria-hidden className="font-normal text-[#9a958b]">
        ##{" "}
      </span>
      {number} - {title}
    </h2>
  );
}

const MD_MUTED = "text-[#9a958b]";

function MarkdownSections({ dict, locale }: Props) {
  return (
    <div className="bg-[#faf9f6] font-geist-m text-[13.5px] leading-7 text-[#262521]">
      <article className="mx-auto max-w-[740px] px-5 pt-10 pb-20 sm:px-8">
        <MdHeading id="lab-about" number={dict.about.number} title={dict.about.title} />
        <div className="space-y-4">
          {dict.about.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <MdHeading id="lab-projects" number={dict.projects.number} title={dict.projects.title} />
        <div className="space-y-9">
          {featuredProjects.map((project) => (
            <div key={project.slug}>
              <h3 className="font-bold">
                <span aria-hidden className={cn("font-normal", MD_MUTED)}>
                  ###{" "}
                </span>
                {project.name}
              </h3>
              <p className={MD_MUTED}>
                *{dict.projects.kinds[project.kind]} · {project.year}*
              </p>
              <p className="mt-1">{dict.projects.summaries[project.slug]}</p>
              {project.media && (
                <>
                  <p className="mt-2 truncate text-[12px] text-[#858076]">
                    ![{project.name}]({project.media.coverDesktop.src})
                  </p>
                  <Image
                    src={project.media.coverDesktop.src}
                    alt={project.name}
                    width={project.media.coverDesktop.width}
                    height={project.media.coverDesktop.height}
                    sizes="(min-width: 768px) 360px, 70vw"
                    className="mt-1 aspect-16/10 w-full max-w-[360px] rounded border border-[#e6e2d8] object-cover object-top"
                  />
                </>
              )}
              <p className="mt-2">
                <span className={MD_MUTED}>- </span>stack: {project.tags.map((t) => `\`${t}\``).join(" ")}
              </p>
              {projectLinks(project).map((link) => (
                <p key={link.href}>
                  <span className={MD_MUTED}>- [</span>
                  <a href={link.href} target="_blank" rel="noreferrer" className="text-[#00875a] underline decoration-[#00875a]/40 underline-offset-4">
                    {link.label}
                  </a>
                  <span className={MD_MUTED}>]</span>
                </p>
              ))}
            </div>
          ))}
        </div>

        <MdHeading id="lab-experience" number={dict.experience.number} title={dict.experience.title} />
        <ul className="space-y-4">
          {experience.map((entry) => (
            <li key={entry.slug}>
              <p>
                <span className={MD_MUTED}>- </span>
                <b>**{entry.period[locale]}**</b> {entry.title[locale]}, <i>{entry.place[locale]}</i>
              </p>
              <p className="pl-[2ch] text-[#55524b]">{entry.description[locale]}</p>
            </li>
          ))}
        </ul>

        <MdHeading id="lab-photos" number={dict.photos.number} title={dict.photos.title} />
        <div className="grid grid-cols-3 gap-2">
          {photos.map((photo) => (
            <figure key={photo.file}>
              <Image
                src={photo.file}
                alt={photo.alt[locale]}
                width={photo.width}
                height={photo.height}
                sizes="(min-width: 768px) 220px, 30vw"
                className="aspect-square w-full rounded border border-[#e6e2d8] object-cover"
              />
              <figcaption className="truncate text-[10px] text-[#858076]">![{photo.location}]</figcaption>
            </figure>
          ))}
        </div>

        <MdHeading id="lab-contact" number={dict.contact.number} title={dict.contact.title} />
        <p>{dict.contact.catch}</p>
        <ul className="mt-2">
          {[
            { href: `mailto:${site.email}`, label: dict.contact.emailButton },
            { href: site.cvPath, label: dict.contact.cvButton },
            ...(["linkedin", "github", "instagram"] as const).map((key) => ({
              href: site.links[key],
              label: dict.personas[key].label,
            })),
          ].map((link) => (
            <li key={link.href}>
              <span className={MD_MUTED}>- [</span>
              <a href={link.href} className="text-[#00875a] underline decoration-[#00875a]/40 underline-offset-4">
                {link.label}
              </a>
              <span className={MD_MUTED}>]</span>
            </li>
          ))}
        </ul>
        <p className={cn("mt-12 text-[12px]", MD_MUTED)}>
          --- <br />© {new Date().getFullYear()} {dict.footer.credits}
        </p>
      </article>
    </div>
  );
}
