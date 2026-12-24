import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import localFont from "next/font/local";
import "@/styles/ds/platform.css";
import { SiteHeader } from "@/components/ds/SiteHeader";
import { Rise } from "@/components/site/Rise";
import { Turn } from "@/components/site/Turn";
import { SiteFooter } from "@/components/ds/SiteFooter";
import { BRAND } from "@/lib/ds/taxonomy";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationLd, personLd, websiteLd } from "@/lib/seo/jsonld";
import { DEFAULT_OG_IMAGE } from "@/lib/seo/metadata";
import { SITE_URL, isIndexable } from "@/lib/seo/site";
import { liveNav } from "@/lib/ds/live";

/* Self-hosted at build time by next/font (decision: no third-party font CDN).
   Newsreader's optical-size axis gives fine strokes to large titles and
   sturdier ones to small text. */
const newsreader = localFont({
  src: "../styles/fonts/newsreader-latin.woff2",
  weight: "300 400",
  adjustFontFallback: "Times New Roman",
  display: "swap",
  variable: "--font-newsreader",
});
const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
});
export const viewport: Viewport = {
  themeColor: "#F5F3EE",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: BRAND.name, template: `%s · ${BRAND.name}` },
  description: `${BRAND.philosophy} ${BRAND.name} is the knowledge platform of ${BRAND.author}, ${BRAND.designation}.`,
  authors: [{ name: BRAND.fullName }],
  // Pages set their own robots through pageMetadata(); this is the default.
  robots: isIndexable()
    ? { index: true, follow: true }
    : { index: false, follow: false },
  openGraph: {
    siteName: BRAND.name,
    locale: "en_GB",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nav = liveNav();
  return (
    <html lang="en-GB">
      <body>
        <div
          className={`ds-root ${newsreader.variable} ${manrope.variable}`}
          id="top"
        >
          <JsonLd data={[websiteLd(), organizationLd(), personLd()]} />
          <a href="#main" className="ds-skip">
            Skip to content
          </a>
          <SiteHeader main={nav.main} primary={nav.primary} utility={nav.utility} action={nav.action} />
          <Turn />
          <Rise />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter {...nav} />
        </div>
      </body>
    </html>
  );
}
