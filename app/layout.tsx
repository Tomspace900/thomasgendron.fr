import type { Metadata } from "next";
import { headers } from "next/headers";
import { Archivo, Geist, Geist_Mono, Space_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { skins } from "@/components/skins";
import { SkinTransitionProvider } from "@/components/skins/SkinTransition";
import { ConciergeProvider } from "@/lib/concierge/ConciergeContext";
import { getDictionary } from "@/lib/dictionary";
import { getSkin } from "@/lib/skin";
import { site } from "@/content/site";
import { SURFACE_HEADER } from "@/lib/surface";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  axes: ["wdth"],
});

const spaceMono = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-space-mono",
});

// Fontes du skin clean - pas de preload : elles ne se chargent
// que quand le skin est actif (font-family scopée par data-skin).
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  preload: false,
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono-v",
  preload: false,
});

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

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${site.url}/#person`,
      name: site.name,
      url: site.url,
      jobTitle: "Ingénieur full-stack",
      worksFor: { "@type": "Organization", name: "Canal+" },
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
  const [{ locale, dict }, skin, requestHeaders] = await Promise.all([
    getDictionary(),
    getSkin(),
    headers(),
  ]);
  const fontVars = `${archivo.variable} ${spaceMono.variable} ${geist.variable} ${geistMono.variable} antialiased`;

  // Bac à sable /lab : shell nu, sans skin ni Concierge (voir lib/surface.ts).
  if (requestHeaders.get(SURFACE_HEADER) === "lab") {
    return (
      <html lang={locale} data-surface="lab" className={fontVars}>
        <body>{children}</body>
      </html>
    );
  }

  const S = skins[skin];

  return (
    <html
      lang={locale}
      data-skin={skin}
      className={fontVars}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <SkinTransitionProvider skin={skin} wordWaitLabel={dict.word.switching}>
          <ConciergeProvider locale={locale}>
            <S.Header dict={dict} locale={locale} skin={skin} />
            {children}
            <S.Chrome dict={dict} />
          </ConciergeProvider>
        </SkinTransitionProvider>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
