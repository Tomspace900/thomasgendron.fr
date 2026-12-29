import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import "@/app/globals.css";
import "@/app/system.css";
import { fontClassName } from "@/lib/fonts";
import { isSkin, skinMeta, tintOf } from "@/components/skins/meta";
import { dictionaries, isLocale, locales } from "@/content/i18n";
import { COLOR_SCHEME_COOKIE } from "@/lib/colorScheme";
import { site } from "@/content/site";

type Params = { params: Promise<{ locale: string; skin: string }> };

export const dynamicParams = false;

/**
 * Une page statique par couple (langue, skin), servie par le CDN. L'URL
 * publique reste `/` : `proxy.ts` choisit la variante selon les cookies.
 */
export function generateStaticParams() {
  return locales.flatMap((locale) =>
    skinMeta.map(({ name }) => ({ locale, skin: name })),
  );
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = dictionaries[locale];
  return {
    metadataBase: new URL(site.url),
    alternates: { canonical: "/" },
    // Le `<title>` est rendu par `SiteShell` : il change avec la langue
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
export async function generateViewport({ params }: Params): Promise<Viewport> {
  const { skin } = await params;
  if (!isSkin(skin)) notFound();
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

/**
 * Thème forcé (cookie), posé avant le premier affichage : la page étant
 * statique, le serveur ne peut plus le connaître.
 */
const colorSchemeScript = `(function(){var m=document.cookie.match(/(?:^|;\\s*)${COLOR_SCHEME_COOKIE}=(light|dark)(?:;|$)/);if(m)document.documentElement.dataset.colorScheme=m[1]})()`;

export default async function RootLayout({
  children,
  params,
}: Readonly<{ children: React.ReactNode }> & Params) {
  const { locale, skin } = await params;
  if (!isLocale(locale) || !isSkin(skin)) notFound();

  return (
    <html
      lang={locale}
      data-skin={skin}
      className={`${fontClassName} antialiased`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: colorSchemeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
