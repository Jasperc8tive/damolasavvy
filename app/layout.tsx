import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Manrope, Newsreader } from "next/font/google";
import "@/styles/ds/platform.css";
import { SiteHeader } from "@/components/ds/SiteHeader";
import { SiteFooter } from "@/components/ds/SiteFooter";
import { BRAND } from "@/lib/ds/taxonomy";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationLd, personLd, websiteLd } from "@/lib/seo/jsonld";
import { DEFAULT_OG_IMAGE } from "@/lib/seo/metadata";
import { SITE_URL, isIndexable } from "@/lib/seo/site";
import { liveNav } from "@/lib/ds/live";

/* Self-hosted at build time by next/font (decision: no third-party font CDN).
   Newsreader and Plex Mono are only ever set at 400; one weight each keeps the
   preloaded files small. Adding a weight here makes every page heavier. */
const newsreader = Newsreader({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-newsreader",
});
const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-plex-mono",
});

export const viewport: Viewport = {
  themeColor: "#F1EEE5",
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
          className={`ds-root ${newsreader.variable} ${manrope.variable} ${plexMono.variable}`}
        >
          <JsonLd data={[websiteLd(), organizationLd(), personLd()]} />
          <a href="#main" className="ds-skip">
            Skip to content
          </a>
          <SiteHeader primary={nav.primary} utility={nav.utility} action={nav.action} />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter
            primary={nav.primary}
            utility={nav.utility}
            legal={nav.legal}
          />
        </div>
      </body>
    </html>
  );
}
