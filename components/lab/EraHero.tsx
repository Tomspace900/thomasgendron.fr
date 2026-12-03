import type { ReactNode } from "react";
import type { Dictionary, Locale } from "@/content/i18n";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import type { Era } from "./eras";

type HeroProps = {
  dict: Dictionary;
  locale: Locale;
};

/**
 * Le premier écran, dans chacune des 4 époques.
 *
 * Contrainte clé du lab : les 4 versions partagent la MÊME géométrie
 * (sourire, nom, accroche, actions aux mêmes hauteurs). Quand deux époques
 * sont superposées et découpées (store, grattage, lenticulaire), la ligne de
 * coupe traverse le même mot dans les deux styles : c'est ça qui fait
 * comprendre « même contenu, autre époque » sans aucune explication.
 */
export function EraHero({
  era,
  dict,
  locale,
}: HeroProps & { era: Era }) {
  switch (era) {
    case "word":
      return <WordHero dict={dict} locale={locale} />;
    case "riso":
      return <RisoHero dict={dict} locale={locale} />;
    case "clean":
      return <VercelHero dict={dict} locale={locale} />;
    case "markdown":
      return <MarkdownHero dict={dict} locale={locale} />;
  }
}

function Frame({
  className,
  decor,
  chrome,
  footer,
  eyebrow,
  name,
  tagline,
  extra,
  center = false,
  bodyClassName,
}: {
  className: string;
  decor?: ReactNode;
  chrome?: ReactNode;
  footer?: ReactNode;
  eyebrow: ReactNode;
  name: ReactNode;
  tagline: ReactNode;
  extra: ReactNode;
  center?: boolean;
  bodyClassName?: string;
}) {
  return (
    <div className={cn("relative size-full overflow-hidden", className)}>
      {decor}
      <div
        className={cn(
          "absolute inset-x-0 top-[23%] mx-auto w-full max-w-[46rem] px-6 sm:px-10",
          center && "text-center",
          bodyClassName,
        )}
      >
        <div className={cn("flex h-7 items-end", center && "justify-center")}>
          {eyebrow}
        </div>
        <div
          className={cn(
            "mt-2 flex h-[clamp(7.5rem,40vw,16rem)] flex-col justify-center",
            center && "items-center",
          )}
        >
          {name}
        </div>
        <div className="mt-3 min-h-14">{tagline}</div>
        <div className={cn("mt-5", center && "flex justify-center")}>
          {extra}
        </div>
      </div>
      {chrome}
      {footer}
    </div>
  );
}

/* ------------------------------------------------------------------ 1997 */

function WordHero({ dict, locale }: HeroProps) {
  const toolbar = locale === "fr" ? ["G", "I", "S"] : ["B", "I", "U"];
  return (
    <Frame
      className="bg-[#868a8e] text-black"
      center
      decor={
        <div
          aria-hidden
          className="absolute inset-x-2 top-[78px] bottom-8 mx-auto max-w-[820px] border border-black/30 bg-white shadow-[3px_3px_8px_rgba(0,0,0,0.45)]"
        >
          <div className="h-3.5 border-b border-[#c0c0c0] bg-[#f4f4f4] bg-[repeating-linear-gradient(90deg,#9a9a9a_0_1px,transparent_1px_11px)] bg-size-[100%_5px] bg-bottom bg-no-repeat" />
          <p className="absolute inset-x-0 bottom-3 text-center font-[Arial,Helvetica,sans-serif] text-[12px] text-black/55">
            ▼ {dict.hero.scroll}
          </p>
        </div>
      }
      chrome={
        <div className="absolute inset-x-0 top-0 font-[Arial,Helvetica,sans-serif] text-[12px] select-none">
          <div className="flex h-[22px] items-center justify-between gap-2 bg-[linear-gradient(90deg,#000080_0%,#1084d0_100%)] pr-0.5 pl-1.5 text-white">
            <p className="flex min-w-0 items-center gap-1.5 font-bold">
              <span
                aria-hidden
                className="grid size-3.5 shrink-0 place-items-center bg-white text-[9px] leading-none font-black text-[#000080]"
              >
                W
              </span>
              <span className="truncate">{dict.word.docTitle}</span>
            </p>
            <span aria-hidden className="flex shrink-0 gap-0.5">
              {["_", "□", "✕"].map((glyph) => (
                <span
                  key={glyph}
                  className="w95-raised grid h-4 w-[18px] place-items-center text-[9px] leading-none font-bold text-black"
                >
                  {glyph}
                </span>
              ))}
            </span>
          </div>
          <div
            aria-hidden
            className="flex h-5 items-center overflow-hidden border-b border-[#808080] bg-[#c0c0c0] px-1 whitespace-nowrap"
          >
            {dict.word.menus.map((menu) => (
              <span key={menu} className="px-1.5">
                <span className="underline">{menu[0]}</span>
                {menu.slice(1)}
              </span>
            ))}
          </div>
          <div
            aria-hidden
            className="flex h-7 items-center gap-1 overflow-hidden border-b border-[#404040] bg-[#c0c0c0] px-1"
          >
            <span className="w95-sunken flex h-5 w-[124px] shrink-0 items-center justify-between pl-1 text-[11px]">
              Times New Roman
              <span className="w95-raised grid h-4 w-3.5 place-items-center text-[8px]">
                ▼
              </span>
            </span>
            <span className="w95-sunken flex h-5 w-9 shrink-0 items-center justify-between pl-1 text-[11px]">
              12
              <span className="w95-raised grid h-4 w-3.5 place-items-center text-[8px]">
                ▼
              </span>
            </span>
            {toolbar.map((letter, i) => (
              <span
                key={letter}
                className={cn(
                  "w95-raised grid size-[22px] shrink-0 place-items-center text-[13px]",
                  i === 0 && "font-bold",
                  i === 1 && "font-serif italic",
                  i === 2 && "underline",
                )}
              >
                {letter}
              </span>
            ))}
            {[0, 1, 2].map((n) => (
              <span
                key={n}
                className="w95-raised flex size-[22px] shrink-0 flex-col items-center justify-center gap-[2px]"
              >
                {[10, 6, 10].map((w, j) => (
                  <span
                    key={j}
                    className="h-px bg-black"
                    style={{ width: n === 1 ? w : 10, marginLeft: n === 2 ? 10 - w : 0 }}
                  />
                ))}
              </span>
            ))}
          </div>
        </div>
      }
      footer={
        <div
          aria-hidden
          className="w95-raised absolute inset-x-0 bottom-0 flex h-6 items-center overflow-hidden border-b-0 px-2 font-[Arial,Helvetica,sans-serif] text-[11px] whitespace-pre select-none"
        >
          {dict.word.pageInfo}
        </div>
      }
      eyebrow={
        <p className="font-[Times_New_Roman,Times,serif] text-[17px]">
          {dict.hero.hello}
        </p>
      }
      name={
        <h1 className="wordart text-[clamp(3.3rem,16.5vw,7rem)] leading-[0.95]">
          <span className="block">Thomas</span>
          <span className="block">Gendron</span>
        </h1>
      }
      tagline={
        <p className="mx-auto max-w-md font-[Times_New_Roman,Times,serif] text-[18px] leading-snug italic">
          {dict.hero.tagline}
          <span
            aria-hidden
            className="lab-caret ml-0.5 inline-block h-[1.05em] w-px translate-y-[0.15em] bg-black"
          />
        </p>
      }
      extra={
        <p className="font-[Times_New_Roman,Times,serif] text-[16px]">
          <a href="#lab-projects" className="word-link">
            {dict.projects.title}
          </a>
          <span className="mx-2">·</span>
          <a href={site.cvPath} download className="word-link">
            {dict.contact.cvButton}
          </a>
        </p>
      }
    />
  );
}

/* ------------------------------------------------------------------ 2018 */

const SPLAT =
  "M57.2,-2.4C54.0,11.1 43.2,16.9 34.7,24.5C26.1,32.0 15.6,38.3 6.0,42.9C-3.7,47.5 -10.7,55.0 -23.3,52.0C-35.8,48.9 -65.9,35.5 -69.1,24.5C-72.3,13.5 -49.2,-3.3 -42.4,-13.9C-35.7,-24.6 -37.7,-31.0 -28.7,-39.4C-19.7,-47.7 -2.3,-61.3 11.4,-64.2C25.2,-67.1 46.4,-66.9 54.0,-56.6C61.6,-46.3 60.5,-15.9 57.2,-2.4Z";
const DROP =
  "M64.2,-5.2C64.9,9.6 50.7,42.2 37.7,51.9C24.6,61.7 -0.6,58.6 -14.0,53.4C-27.4,48.2 -35.8,33.4 -42.7,20.8C-49.6,8.2 -60.8,-7.7 -55.4,-22.2C-50.0,-36.7 -25.1,-63.7 -10.3,-66.0C4.6,-68.4 21.3,-46.6 33.7,-36.4C46.2,-26.3 63.6,-19.9 64.2,-5.2Z";

function TwoLines() {
  return (
    <>
      <span className="block">Thomas</span>
      <span className="block">Gendron</span>
    </>
  );
}

function RisoHero({ dict }: HeroProps) {
  return (
    <Frame
      className="bg-rose font-display text-ink"
      decor={
        <>
          <svg
            aria-hidden
            viewBox="-80 -80 160 160"
            className="absolute top-[11%] -right-10 size-44 rotate-12 text-sun mix-blend-multiply sm:right-[6%] sm:size-56"
            fill="currentColor"
          >
            <path d={SPLAT} />
          </svg>
          <svg
            aria-hidden
            viewBox="-80 -80 160 160"
            className="absolute bottom-[7%] -left-8 size-36 -rotate-6 text-blue mix-blend-multiply sm:left-[4%]"
            fill="currentColor"
          >
            <path d={DROP} />
          </svg>
          <div aria-hidden className="lab-grain" />
        </>
      }
      chrome={
        <div className="absolute inset-x-0 top-0 flex items-center p-4">
          <span className="-rotate-2 border-3 border-ink bg-sun px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider uppercase shadow-[3px_3px_0_var(--color-ink)]">
            Thomas Gendron
          </span>
        </div>
      }
      footer={
        <p
          aria-hidden
          className="absolute inset-x-0 bottom-5 text-center font-mono text-xs font-bold tracking-widest uppercase"
        >
          ↓ {dict.hero.scroll} ↓
        </p>
      }
      eyebrow={
        <p className="font-mono text-sm font-bold tracking-widest uppercase">
          {dict.hero.hello}
        </p>
      }
      name={
        <h1 className="display-title relative text-[clamp(2.9rem,12.6vw,8rem)]">
          <span
            aria-hidden
            className="absolute inset-0 translate-x-[5px] -translate-y-[3px] text-blue mix-blend-multiply select-none"
          >
            <TwoLines />
          </span>
          <span
            aria-hidden
            className="absolute inset-0 -translate-x-[4px] translate-y-[3px] text-sun mix-blend-multiply select-none"
          >
            <TwoLines />
          </span>
          <span className="relative">
            <TwoLines />
          </span>
        </h1>
      }
      tagline={
        <p className="max-w-xl border-l-4 border-ink pl-4 text-lg leading-snug font-medium sm:text-xl">
          {dict.hero.tagline}
        </p>
      }
      extra={
        <div className="flex flex-wrap gap-3">
          <a
            href="#lab-projects"
            className="border-3 border-ink bg-paper px-3 py-1.5 font-mono text-xs font-bold uppercase shadow-[4px_4px_0_var(--color-ink)]"
          >
            {dict.projects.title} →
          </a>
          <a
            href="#lab-contact"
            className="border-3 border-ink bg-sun px-3 py-1.5 font-mono text-xs font-bold uppercase shadow-[4px_4px_0_var(--color-ink)]"
          >
            {dict.contact.title}
          </a>
        </div>
      }
    />
  );
}

/* ------------------------------------------------------------------ 2024 */

const GRID_MASK = {
  maskImage: "radial-gradient(ellipse at 50% 35%, #000 25%, transparent 75%)",
  WebkitMaskImage:
    "radial-gradient(ellipse at 50% 35%, #000 25%, transparent 75%)",
};

function VercelHero({ dict }: HeroProps) {
  return (
    <Frame
      className="bg-black font-geist text-[#ededed]"
      center
      decor={
        <>
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.07)_1px,transparent_1px)] bg-size-[44px_44px]"
            style={GRID_MASK}
          />
          <div
            aria-hidden
            className="absolute top-[8%] left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-[#0070f3]/25 blur-3xl"
          />
        </>
      }
      chrome={
        <div className="absolute inset-x-0 top-0 flex h-14 items-center justify-between border-b border-white/10 bg-black/60 px-5 backdrop-blur-md">
          <span className="flex items-center gap-2 text-sm font-semibold tracking-tight">
            <svg aria-hidden viewBox="0 0 24 24" className="size-4 fill-current">
              <path d="M12 2 24 22H0z" />
            </svg>
            Thomas Gendron
          </span>
          <span className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-black">
            {dict.contact.title}
          </span>
        </div>
      }
      footer={
        <>
          <p
            aria-hidden
            className="absolute bottom-5 left-5 inline-flex items-center gap-2 font-geist-m text-[11px] text-[#a1a1a1]"
          >
            <span className="size-2 rounded-full bg-[#50e3c2] shadow-[0_0_8px_#50e3c2]" />
            Ready · thomasgendron.fr
          </p>
          <p
            aria-hidden
            className="absolute right-5 bottom-5 font-geist-m text-[11px] text-[#666]"
          >
            ↓ {dict.hero.scroll}
          </p>
        </>
      }
      eyebrow={
        <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-[#a1a1a1]">
          <span aria-hidden className="size-1.5 rounded-full bg-[#3b82f6]" />
          {dict.hero.hello}
        </p>
      }
      name={
        <h1 className="bg-linear-to-b from-white to-[#8f8f8f] bg-clip-text pb-1 text-[clamp(3.2rem,15vw,8rem)] leading-[0.95] font-semibold tracking-[-0.05em] text-transparent">
          <TwoLines />
        </h1>
      }
      tagline={
        <p className="mx-auto max-w-md text-[17px] leading-relaxed text-[#a1a1a1]">
          {dict.hero.tagline}
        </p>
      }
      extra={
        <div className="flex flex-wrap justify-center gap-2.5">
          <a
            href="#lab-projects"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-medium text-black"
          >
            {dict.projects.title} <span aria-hidden>→</span>
          </a>
          <a
            href="#lab-contact"
            className="inline-flex h-10 items-center rounded-full border border-white/15 bg-white/5 px-4 text-sm font-medium"
          >
            {dict.contact.title}
          </a>
        </div>
      }
    />
  );
}

/* ------------------------------------------------------------------ 2026 */

function MarkdownHero({ dict }: HeroProps) {
  return (
    <Frame
      className="bg-[#faf9f6] font-geist-m text-[#1c1b18]"
      bodyClassName="pl-14 sm:pl-20"
      decor={
        <div
          aria-hidden
          className="absolute top-11 bottom-0 left-0 w-10 overflow-hidden border-r border-[#e6e2d8] bg-[#f3f0e8]/70 pt-3 text-center text-[10px] leading-7 text-[#b3ad9f] select-none"
        >
          {Array.from({ length: 40 }, (_, i) => (
            <div key={i}>{String(i + 1).padStart(2, "0")}</div>
          ))}
        </div>
      }
      chrome={
        <div className="absolute inset-x-0 top-0 flex h-11 items-end border-b border-[#e6e2d8] bg-[#f3f0e8] px-3">
          <span className="relative -mb-px flex items-center gap-2 rounded-t-md border border-b-0 border-[#cfc9bc] bg-[#faf9f6] px-3 py-1.5 text-[11px]">
            {dict.markdown.fileName}
            <span aria-hidden className="text-[#9a958b]">
              ×
            </span>
          </span>
          <span
            aria-hidden
            className="mb-2.5 ml-auto text-[10px] text-[#858076]"
          >
            UTF-8 · LF
          </span>
        </div>
      }
      footer={
        <p
          aria-hidden
          className="absolute bottom-5 left-14 text-[11px] text-[#9a958b] sm:left-20"
        >
          --- ↓ {dict.hero.scroll}
        </p>
      }
      eyebrow={
        <p className="text-xs text-[#858076]">
          &lt;!-- {dict.hero.hello} --&gt;
        </p>
      }
      name={
        <h1 className="text-[clamp(2.7rem,12.6vw,6.6rem)] leading-[1.04] font-bold tracking-[-0.02em]">
          <span className="block">
            <span aria-hidden className="font-normal text-[#9a958b]">
              #{" "}
            </span>
            Thomas
          </span>
          <span className="block pl-[2ch]">
            Gendron
            <span
              aria-hidden
              className="lab-caret ml-1 inline-block h-[0.78em] w-[0.42em] translate-y-[0.06em] bg-[#00875a]"
            />
          </span>
        </h1>
      }
      tagline={
        <p className="max-w-md text-[15px] leading-7 text-[#4a4740]">
          <span aria-hidden className="text-[#9a958b]">
            &gt;{" "}
          </span>
          {dict.hero.tagline}
        </p>
      }
      extra={
        <ul className="text-[14px] leading-7">
          {[
            { href: "#lab-projects", label: dict.projects.title },
            { href: "#lab-contact", label: dict.contact.title },
          ].map((link) => (
            <li key={link.href}>
              <span aria-hidden className="text-[#9a958b]">
                -{" "}
              </span>
              <span aria-hidden className="text-[#9a958b]">
                [
              </span>
              <a
                href={link.href}
                className="text-[#00875a] underline decoration-[#00875a]/40 underline-offset-4"
              >
                {link.label}
              </a>
              <span aria-hidden className="text-[#9a958b]">
                ]({link.href})
              </span>
            </li>
          ))}
        </ul>
      }
    />
  );
}
