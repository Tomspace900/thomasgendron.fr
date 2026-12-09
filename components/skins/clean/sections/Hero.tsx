import type { Dictionary } from "@/content/i18n";

export function Hero({ dict }: { dict: Dictionary }) {
  return (
    <section id="top" className="mx-auto max-w-5xl px-6 pt-24 pb-16 md:pt-44">
      {/* Eyebrow façon Vercel : petit label discret, pas d'emoji */}
      <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-c-border bg-c-card px-3 py-1 text-xs font-medium text-c-muted">
        <span aria-hidden className="size-1.5 rounded-full bg-c-accent" />
        {dict.hero.hello}
      </p>
      <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">
        Thomas Gendron
      </h1>
      <p className="mt-4 max-w-xl text-lg text-c-muted md:text-xl">
        {dict.hero.tagline}
      </p>
    </section>
  );
}
