import type { Metadata } from "next";
import { LabFrame } from "@/components/lab/LabBar";
import { labCopy } from "@/components/lab/copy";
import { FouillePrototype } from "@/components/lab/fouille/FouillePrototype";
import { getDictionary } from "@/lib/dictionary";

export const metadata: Metadata = { title: "Lab C · La Fouille" };

export default async function FouillePage() {
  const { locale, dict } = await getDictionary();
  return (
    <LabFrame locale={locale} label={`C · ${labCopy[locale].fouille.name}`}>
      <FouillePrototype dict={dict} locale={locale} />
    </LabFrame>
  );
}
