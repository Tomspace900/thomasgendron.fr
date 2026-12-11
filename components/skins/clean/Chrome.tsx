import type { Dictionary, Locale } from "@/content/i18n";
import { VercelToolbar } from "./VercelToolbar";

/**
 * Overlays du skin clean : la Vercel Preview Toolbar (X-Ray Blueprint, Notes
 * Preview, Flags, Edge Runtime Logs, Speed Insights), masquée dans les aperçus
 * du multitâche via `data-preview-hide`.
 */
export function Chrome({ dict }: { dict: Dictionary }) {
  const locale: Locale =
    dict.header.skipToContent === "Skip to content" ? "en" : "fr";
  return <VercelToolbar locale={locale} />;
}
