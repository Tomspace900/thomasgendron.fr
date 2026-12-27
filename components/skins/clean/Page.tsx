import { MotionConfig } from "motion/react";
import { Hero } from "./sections/Hero";
import { About } from "./sections/About";
import { Projects } from "./sections/Projects";
import { Experience } from "./sections/Experience";
import { Photos } from "./sections/Photos";
import { Debrief } from "./sections/Debrief";
import { Contact } from "./sections/Contact";
import type { PageProps } from "../types";

export function Page({ dict, locale, personas, contactQr }: PageProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-5xl border-x border-c-border max-lg:overflow-x-clip">
        <Hero dict={dict} locale={locale} />
        <About dict={dict} locale={locale} />
        <Projects dict={dict} locale={locale} />
        <Experience dict={dict} locale={locale} />
        <Photos dict={dict} locale={locale} />
        <Debrief dict={dict} locale={locale} />
        <Contact
          dict={dict}
          locale={locale}
          personas={personas}
          contactQr={contactQr}
        />
      </div>
    </MotionConfig>
  );
}
