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
    <>
      <Hero dict={dict} />
      <About dict={dict} />
      <Projects dict={dict} locale={locale} />
      <Experience dict={dict} locale={locale} />
      <Photos dict={dict} locale={locale} />
      <Debrief dict={dict} />
      <Contact
        dict={dict}
        locale={locale}
        personas={personas}
        contactQr={contactQr}
      />
    </>
  );
}
