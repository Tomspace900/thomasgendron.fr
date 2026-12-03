import type { Metadata } from "next";
import Link from "next/link";
import { LabLocaleSwitch } from "@/components/lab/LabBar";
import { labCopy } from "@/components/lab/copy";
import { ERA_PALETTE, ERAS } from "@/components/lab/eras";
import { getDictionary } from "@/lib/dictionary";

export const metadata: Metadata = { title: "Lab · Changer d'époque" };

const PROTOTYPES = [
  { key: "store", letter: "A", href: "/lab/store" },
  { key: "holo", letter: "B", href: "/lab/holo" },
  { key: "fouille", letter: "C", href: "/lab/fouille" },
] as const;

export default async function LabIndex() {
  const { locale, dict } = await getDictionary();
  const copy = labCopy[locale];
  const colon = locale === "fr" ? " : " : ": ";

  return (
    <main className="mx-auto min-h-svh max-w-3xl px-5 pt-6 pb-16 font-geist-m text-[#f2f0ea]">
      <header className="flex items-center justify-between text-[11px] text-white/50">
        <Link href="/" className="hover:text-white">
          ← thomasgendron.fr
        </Link>
        <LabLocaleSwitch locale={locale} />
      </header>

      <h1 className="mt-10 font-geist text-[clamp(2rem,9vw,3.4rem)] leading-[0.95] font-semibold tracking-[-0.04em]">
        {copy.lab.title}
      </h1>
      <p className="mt-4 max-w-xl text-[13px] leading-relaxed text-white/65">{copy.lab.intro}</p>

      {/* Les 4 époques, dans l'ordre */}
      <ol className="mt-6 flex gap-1.5 text-[10px]">
        {ERAS.map((era) => (
          <li key={era} className="flex-1">
            <span
              className="block h-1.5 rounded-full"
              style={{ background: ERA_PALETTE[era].bg, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.15)" }}
            />
            <span className="mt-1.5 block text-white/80">{dict.skinEras[era].year}</span>
            <span className="block text-white/40">{dict.skins[era]}</span>
          </li>
        ))}
      </ol>

      <ul className="mt-10 space-y-4">
        {PROTOTYPES.map(({ key, letter, href }) => {
          const p = copy[key];
          return (
            <li key={key}>
              <Link
                href={href}
                className="group grid grid-cols-[4.5rem_1fr] gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-white/30 hover:bg-white/[0.06] sm:grid-cols-[7rem_1fr] sm:p-5"
              >
                <Thumb kind={key} />
                <div className="min-w-0">
                  <p className="flex items-baseline gap-2">
                    <span className="text-[11px] text-white/40">{letter}</span>
                    <span className="font-geist text-[22px] leading-none font-semibold tracking-[-0.03em]">
                      {p.name}
                    </span>
                  </p>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-white/75">{p.tagline}</p>
                  <dl className="mt-3 space-y-1.5 text-[11.5px] leading-snug">
                    <div>
                      <dt className="inline text-white/40">{copy.lab.gesture}{colon}</dt>
                      <dd className="inline text-white/80">{p.gesture}</dd>
                    </div>
                    <div>
                      <dt className="inline text-white/40">{copy.lab.bet}{colon}</dt>
                      <dd className="inline text-white/80">{p.bet}</dd>
                    </div>
                    <div>
                      <dt className="inline text-white/40">{copy.lab.risk}{colon}</dt>
                      <dd className="inline text-white/80">{p.risk}</dd>
                    </div>
                  </dl>
                  <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-black">
                    {copy.lab.open} {letter}
                    <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
                      →
                    </span>
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

/** Une vignette muette qui résume la mécanique de chaque prototype. */
function Thumb({ kind }: { kind: (typeof PROTOTYPES)[number]["key"] }) {
  const base = "relative aspect-[5/7] w-full self-start overflow-hidden rounded-lg";
  if (kind === "store") {
    return (
      <div aria-hidden className={base} style={{ background: ERA_PALETTE.markdown.bg }}>
        <div className="absolute inset-x-0 top-0 h-[58%] border-b-2 border-black/40" style={{ background: ERA_PALETTE.word.bg }}>
          <div className="absolute inset-x-1.5 top-1.5 bottom-0 bg-white" />
        </div>
        <span className="absolute top-0 right-[22%] h-[72%] w-px bg-black/60" />
        <span className="absolute top-[72%] right-[22%] size-2.5 translate-x-1/2 rounded-full bg-black" />
      </div>
    );
  }
  if (kind === "holo") {
    return (
      <div aria-hidden className={`${base} grid place-items-center bg-[#1a1a1e]`}>
        <div className="relative h-[78%] w-[76%] -rotate-6 overflow-hidden rounded-md" style={{ background: ERA_PALETTE.riso.bg }}>
          <div
            className="absolute inset-0"
            style={{
              background: ERA_PALETTE.clean.bg,
              maskImage: "repeating-linear-gradient(90deg, #000 0 2px, transparent 2px 4px)",
              WebkitMaskImage: "repeating-linear-gradient(90deg, #000 0 2px, transparent 2px 4px)",
            }}
          />
          <div className="lab-foil absolute inset-0 opacity-70" />
        </div>
      </div>
    );
  }
  return (
    <div aria-hidden className={base} style={{ background: ERA_PALETTE.markdown.bg }}>
      <div
        className="absolute inset-0"
        style={{
          background: ERA_PALETTE.clean.bg,
          clipPath: "path('M10 40a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z M26 34a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z M44 44a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z')",
        }}
      />
      <span className="absolute bottom-[14%] left-1/2 grid size-6 -translate-x-1/2 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff3b0,#e1b12c_55%,#a37406)] text-[7px] font-bold text-[#6b4700]">
        €
      </span>
    </div>
  );
}
