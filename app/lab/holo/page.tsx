import type { Metadata } from "next";
import { LabFrame } from "@/components/lab/LabBar";
import { labCopy } from "@/components/lab/copy";
import { HoloPrototype } from "@/components/lab/holo/HoloPrototype";
import { getDictionary } from "@/lib/dictionary";

export const metadata: Metadata = { title: "Lab B · La Carte holo" };

export default async function HoloPage() {
  const { locale, dict } = await getDictionary();
  return (
    <LabFrame locale={locale} label={`B · ${labCopy[locale].holo.name}`}>
      <HoloPrototype dict={dict} locale={locale} />
    </LabFrame>
  );
}
