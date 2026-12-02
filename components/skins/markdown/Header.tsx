import { buildLlmsTxt } from "@/lib/llms";
import type { HeaderProps } from "../types";
import { HeaderBar } from "./HeaderBar";

/**
 * Barre de document minimaliste façon éditeur Markdown : nom du fichier,
 * volume estimé, bascule Brut ↔ Rendu, copie du .md et lien /llms.txt.
 */
export function Header({ dict, locale }: HeaderProps) {
  const rawMarkdown = buildLlmsTxt(locale);
  const bytes = new TextEncoder().encode(rawMarkdown).length;
  const sizeKb = (bytes / 1024).toFixed(1);
  const approxTokens = Math.round(rawMarkdown.length / 4 / 10) * 10;

  return (
    <HeaderBar
      dict={dict}
      locale={locale}
      rawMarkdown={rawMarkdown}
      approxTokens={approxTokens}
      sizeKb={sizeKb}
    />
  );
}
