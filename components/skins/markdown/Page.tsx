import type { PageProps } from "../types";
import { DocumentBody } from "./DocumentBody";

/**
 * Lecteur Markdown pur et lumineux (fond papier #faf9f6).
 * Même contenu et même ordre de sections que les trois autres styles,
 * avec bascule instantanée Brut (.md) ↔ Rendu.
 */
export function Page(props: PageProps) {
  return <DocumentBody {...props} />;
}
