import { Hero } from "./sections/Hero";
import { About } from "./sections/About";
import { Projects } from "./sections/Projects";
import { Experience } from "./sections/Experience";
import { Photos } from "./sections/Photos";
import { Debrief } from "./sections/Debrief";
import { Contact } from "./sections/Contact";
import { InkWipe } from "./fx/InkWipe";
import type { PageProps } from "../types";

export function Page({ dict, locale, personas, contactQr }: PageProps) {
  return (
    <>
      <Hero dict={dict} />
      <InkWipe from="bg-rose" to="bg-paper" />
      <About dict={dict} />
      <InkWipe from="bg-paper" to="bg-sun" />
      <Projects dict={dict} locale={locale} />
      <InkWipe from="bg-sun" to="bg-blue" />
      <Experience dict={dict} locale={locale} />
      <InkWipe from="bg-blue" to="bg-paper" />
      <Photos dict={dict} locale={locale} />
      <InkWipe from="bg-paper" to="bg-leaf" />
      <Debrief dict={dict} />
      <InkWipe from="bg-leaf" to="bg-ink" />
      <Contact
        dict={dict}
        locale={locale}
        personas={personas}
        contactQr={contactQr}
      />
    </>
  );
}
