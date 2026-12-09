import type { Metadata } from "next";
import "../globals.css";
import { fontClassName } from "@/lib/fonts";
import { site } from "@/content/site";

/**
 * Racine des aperçus de skins (route /preview) : rien que le contenu, sans
 * couche système, sans concierge, sans Analytics. Le multitâche charge ces
 * pages en HTML, retire leurs scripts et les injecte figées dans ses cartes.
 */
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  robots: { index: false, follow: false },
};

export default function PreviewRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${fontClassName} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
