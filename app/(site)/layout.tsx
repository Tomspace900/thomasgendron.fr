import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "../globals.css";
import "../system.css";
import { fontClassName } from "@/lib/fonts";
import { skins } from "@/components/skins";
import { tintOf } from "@/components/skins/meta";
import { SkinTransitionProvider } from "@/components/skins/SkinTransition";
import { Stage } from "@/components/system/Stage";
import { SystemLayer } from "@/components/system/SystemLayer";
import { ConciergeProvider } from "@/lib/concierge/ConciergeContext";
import { getDictionary } from "@/lib/dictionary";
import { getColorScheme } from "@/lib/colorSchemeServer";
import { getSkin } from "@/lib/skin";
import { site } from "@/content/site";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDictionary();
  return {
    metadataBase: new URL(site.url),
    alternates: { canonical: "/" },
    title: dict.meta.title,
    description: dict.meta.description,
    openGraph: {
      siteName: site.name,
      title: dict.meta.title,
      description: dict.meta.description,
      url: site.url,
      locale: locale === "fr" ? "fr_FR" : "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
    },
  };
}

/**
 * `viewportFit: cover` donne accès à `env(safe-area-inset-*)` (la pilule se
 * pose au-dessus de la barre d'accueil iOS) ; `themeColor` peint la barre du
 * navigateur à la teinte de l'époque dès la première image, le client la
 * met ensuite à jour (multitâche, changement de skin).
 */
export async function generateViewport(): Promise<Viewport> {
  const skin = await getSkin();
  return {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    themeColor: tintOf(skin),
  };
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${site.url}/#person`,
      name: site.name,
      url: site.url,
      jobTitle: site.jobTitle.fr,
      worksFor: { "@type": "Organization", name: site.org },
      alumniOf: { "@type": "CollegeOrUniversity", name: "EFREI Paris" },
      sameAs: Object.values(site.links),
      knowsAbout: [
        "TypeScript",
        "React",
        "Next.js",
        "Node.js",
        "NestJS",
        "Python",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      author: { "@id": `${site.url}/#person` },
    },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [{ locale, dict }, skin, colorScheme] = await Promise.all([
    getDictionary(),
    getSkin(),
    getColorScheme(),
  ]);
  const S = skins[skin];

  return (
    <html
      lang={locale}
      data-skin={skin}
      data-color-scheme={colorScheme}
      className={`${fontClassName} antialiased`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <SkinTransitionProvider skin={skin}>
          <ConciergeProvider locale={locale}>
            <SystemLayer dict={dict} locale={locale} skin={skin}>
              <Stage>
                <S.Header dict={dict} locale={locale} skin={skin} />
                {children}
                <S.Chrome dict={dict} />
              </Stage>
            </SystemLayer>
          </ConciergeProvider>
        </SkinTransitionProvider>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
