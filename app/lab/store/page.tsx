import type { Metadata } from "next";
import { LabFrame } from "@/components/lab/LabBar";
import { labCopy } from "@/components/lab/copy";
import { StorePrototype } from "@/components/lab/store/StorePrototype";
import { getDictionary } from "@/lib/dictionary";

export const metadata: Metadata = { title: "Lab A · Le Store" };

export default async function StorePage() {
  const { locale, dict } = await getDictionary();
  return (
    <LabFrame locale={locale} label={`A · ${labCopy[locale].store.name}`}>
      <StorePrototype dict={dict} locale={locale} />
    </LabFrame>
  );
}
