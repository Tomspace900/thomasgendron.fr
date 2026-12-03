import Image from "next/image";
import type { Dictionary, Locale } from "@/content/i18n";
import { photos } from "@/content/photos";
import { featuredProjects } from "@/content/projects";
import { site } from "@/content/site";
import type { Era } from "../eras";

type FaceProps = { dict: Dictionary; locale: Locale };

/** Les technos phares déclarées dans les données structurées du site. */
const STACK = ["TypeScript", "React", "Next.js", "Node.js"];
const ART = photos.find((p) => p.file.endsWith("monument-valley.webp"))!;

/**
 * Une face de la carte de collection, par époque. Même format (5:7), même
 * contenu (nom, accroche, stack, projets phares, une photo), quatre éditions.
 */
export function EraCard({ era, dict, locale }: FaceProps & { era: Era }) {
  switch (era) {
    case "word":
      return <WordCard dict={dict} locale={locale} />;
    case "riso":
      return <RisoCard dict={dict} locale={locale} />;
    case "clean":
      return <VercelCard dict={dict} locale={locale} />;
    case "markdown":
      return <MarkdownCard dict={dict} locale={locale} />;
  }
}

function WordCard({ dict, locale }: FaceProps) {
  const field = "grid grid-cols-[4.6rem_1fr] gap-x-2 py-0.5";
  return (
    <div className="w95-raised flex size-full flex-col font-[Arial,Helvetica,sans-serif] text-[11px] text-black">
      <div className="flex h-[22px] shrink-0 items-center justify-between bg-[linear-gradient(90deg,#000080_0%,#1084d0_100%)] pr-0.5 pl-1.5 font-bold text-white">
        <span className="truncate">
          {dict.word.propertiesTitle} Thomas_Gendron.doc
        </span>
        <span className="flex gap-0.5">
          {["?", "✕"].map((g) => (
            <span key={g} className="w95-raised grid h-4 w-[18px] place-items-center text-[9px] text-black">
              {g}
            </span>
          ))}
        </span>
      </div>
      <div className="flex gap-0.5 px-1.5 pt-1.5">
        {[dict.word.tabGeneral, dict.word.tabPreview, dict.word.tabTech].map((tab, i) => (
          <span
            key={tab}
            className={
              i === 0
                ? "relative z-10 -mb-0.5 border-2 border-b-0 border-t-white border-r-[#404040] border-l-white bg-[#c0c0c0] px-2 pt-0.5 pb-1"
                : "mt-0.5 border-2 border-b-0 border-t-white border-r-[#404040] border-l-white px-2 pt-0.5 text-black/70"
            }
          >
            {tab}
          </span>
        ))}
      </div>
      <div className="mx-1.5 flex min-h-0 flex-1 flex-col border-2 border-t-white border-r-[#404040] border-b-[#404040] border-l-white px-2.5 py-2">
        <div className="flex items-center gap-3">
          <span className="relative grid h-10 w-8 shrink-0 place-items-center border border-black bg-white text-[10px] font-black text-[#000080] shadow-[2px_2px_0_#808080]">
            W
          </span>
          <p className="wordart text-[28px] leading-[0.95]">
            Thomas
            <br />
            Gendron
          </p>
        </div>
        <hr className="my-2 border-t border-b border-t-[#808080] border-b-white" />
        <div className={field}>
          <span>Type :</span>
          <span>{dict.hero.tagline}</span>
        </div>
        <div className={field}>
          <span>{dict.word.stackLabel} :</span>
          <span>{STACK.join(", ")}</span>
        </div>
        <div className={field}>
          <span>{dict.projects.title} :</span>
          <span>{featuredProjects.map((p) => p.name).join(", ")}</span>
        </div>
        <hr className="my-2 border-t border-b border-t-[#808080] border-b-white" />
        <div className="w95-sunken min-h-0 flex-1 p-0.5">
          <Image
            src={ART.file}
            alt={ART.alt[locale]}
            width={ART.width}
            height={ART.height}
            sizes="64px"
            className="lab-pixelated size-full object-cover"
          />
        </div>
        <p className="mt-1 truncate font-[Times_New_Roman,Times,serif] text-[11px] italic">
          {dict.word.figure} 1 : {ART.location}
        </p>
      </div>
      <div className="flex justify-end gap-1.5 p-1.5">
        <span className="w95-btn outline-1 -outline-offset-4 outline-black outline-dotted">
          {dict.word.okButton}
        </span>
        <span className="w95-btn">{locale === "fr" ? "Annuler" : "Cancel"}</span>
      </div>
    </div>
  );
}

function RisoCard({ dict, locale }: FaceProps) {
  return (
    <div className="relative flex size-full flex-col overflow-hidden border-3 border-ink bg-rose p-3.5 font-display text-ink">
      <div aria-hidden className="lab-grain" />
      <div className="relative flex items-start justify-between">
        <p className="display-title text-[34px] [text-shadow:-3px_2px_0_var(--color-sun),3px_-2px_0_var(--color-blue)]">
          Thomas
          <br />
          Gendron
        </p>
        <span className="grid size-12 shrink-0 rotate-12 place-items-center rounded-full border-3 border-ink bg-sun font-mono text-[11px] font-bold">
          2018
        </span>
      </div>
      <div className="relative mt-3 -rotate-2 border-3 border-ink bg-blue shadow-[5px_5px_0_var(--color-ink)]">
        <Image
          src={ART.file}
          alt={ART.alt[locale]}
          width={ART.width}
          height={ART.height}
          sizes="320px"
          className="aspect-video w-full object-cover contrast-150 grayscale mix-blend-multiply"
        />
        <div aria-hidden className="lab-halftone" />
      </div>
      <p className="relative mt-4 border-l-4 border-ink pl-2.5 text-[13px] leading-snug font-semibold">
        {dict.hero.tagline}
      </p>
      <ul className="relative mt-auto space-y-0.5 font-mono text-[10px] font-bold uppercase">
        {featuredProjects.map((p) => (
          <li key={p.slug} className="flex justify-between border-b-2 border-ink/25">
            <span>{p.name}</span>
            <span>{p.year}</span>
          </li>
        ))}
      </ul>
      <div className="relative mt-2.5 flex flex-wrap gap-1">
        {STACK.map((t) => (
          <span key={t} className="border-2 border-ink bg-paper px-1.5 font-mono text-[9px] font-bold uppercase">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function VercelCard({ dict, locale }: FaceProps) {
  return (
    <div className="relative flex size-full flex-col overflow-hidden rounded-[18px] border border-white/12 bg-[#0a0a0a] p-4 font-geist text-[#ededed]">
      <div aria-hidden className="absolute -top-16 -right-16 size-48 rounded-full bg-[#0070f3]/30 blur-3xl" />
      <div className="relative flex items-center justify-between font-geist-m text-[10px] text-[#a1a1a1]">
        <span className="flex items-center gap-1.5 text-[#ededed]">
          <svg aria-hidden viewBox="0 0 24 24" className="size-3 fill-current">
            <path d="M12 2 24 22H0z" />
          </svg>
          {site.url.replace("https://www.", "")}
        </span>
        <span className="flex items-center gap-1.5 rounded-full border border-white/10 px-2 py-0.5">
          <span className="size-1.5 rounded-full bg-[#50e3c2] shadow-[0_0_6px_#50e3c2]" />
          Ready
        </span>
      </div>
      <div className="relative mt-3 overflow-hidden rounded-lg border border-white/10">
        <Image
          src={ART.file}
          alt={ART.alt[locale]}
          width={ART.width}
          height={ART.height}
          sizes="320px"
          className="aspect-video w-full object-cover"
        />
      </div>
      <p className="relative mt-3 bg-linear-to-b from-white to-[#8f8f8f] bg-clip-text text-[30px] leading-none font-semibold tracking-[-0.04em] text-transparent">
        Thomas Gendron
      </p>
      <p className="relative mt-1.5 text-[12px] leading-snug text-[#a1a1a1]">{dict.hero.tagline}</p>
      <ul className="relative mt-auto divide-y divide-white/8 text-[11px]">
        {featuredProjects.map((p) => (
          <li key={p.slug} className="flex justify-between py-1">
            <span>{p.name}</span>
            <span className="font-geist-m text-[#666]">{p.year}</span>
          </li>
        ))}
      </ul>
      <div className="relative mt-2 flex flex-wrap gap-1">
        {STACK.map((t) => (
          <span key={t} className="rounded-md bg-white/8 px-1.5 py-0.5 font-geist-m text-[9px]">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function MarkdownCard({ dict, locale }: FaceProps) {
  const k = "text-[#00875a]";
  const muted = "text-[#9a958b]";
  return (
    <div className="flex size-full flex-col overflow-hidden rounded-xl border border-[#cfc9bc] bg-[#faf9f6] font-geist-m text-[10.5px] leading-[1.55] text-[#1c1b18]">
      <div className="flex shrink-0 items-center justify-between border-b border-[#e6e2d8] bg-[#f3f0e8] px-3 py-1.5 text-[10px]">
        <span>thomasgendron.md</span>
        <span className={muted}>2026</span>
      </div>
      <div className="flex flex-1 flex-col p-3">
        <p className={muted}>---</p>
        <p>
          <span className={k}>name</span>: Thomas Gendron
        </p>
        <p>
          <span className={k}>role</span>: &quot;{dict.hero.tagline}&quot;
        </p>
        <p>
          <span className={k}>stack</span>: [{STACK.join(", ")}]
        </p>
        <p>
          <span className={k}>edition</span>: 2026
        </p>
        <p className={muted}>---</p>
        <p className="mt-2 text-[20px] leading-tight font-bold">
          <span className={`font-normal ${muted}`}># </span>
          Thomas
          <br />
          <span className="pl-[2ch]">Gendron</span>
          <span aria-hidden className="lab-caret ml-1 inline-block h-[0.8em] w-[0.42em] bg-[#00875a] align-[-0.05em]" />
        </p>
        <p className={`mt-2 truncate ${muted}`}>![{ART.location}](monument-valley.webp)</p>
        <Image
          src={ART.file}
          alt={ART.alt[locale]}
          width={ART.width}
          height={ART.height}
          sizes="160px"
          className="mt-1 aspect-video w-1/2 rounded border border-[#e6e2d8] object-cover"
        />
        <p className="mt-auto font-bold">
          <span className={`font-normal ${muted}`}>## </span>
          {dict.projects.title}
        </p>
        {featuredProjects.map((p) => (
          <p key={p.slug}>
            <span className={muted}>- </span>
            {p.name} <span className={muted}>({p.year})</span>
          </p>
        ))}
      </div>
    </div>
  );
}
