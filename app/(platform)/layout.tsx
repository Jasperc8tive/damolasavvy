import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Manrope, Newsreader } from "next/font/google";
import "@/styles/ds/platform.css";
import { SiteHeader } from "@/components/ds/SiteHeader";
import { SiteFooter } from "@/components/ds/SiteFooter";
import { BRAND } from "@/lib/ds/taxonomy";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationLd, personLd, websiteLd } from "@/lib/seo/jsonld";
import { DEFAULT_OG_IMAGE } from "@/lib/seo/metadata";
import { isIndexable } from "@/lib/seo/site";

/* Self-hosted at build time by next/font (decision: no third-party font CDN). */
const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-newsreader",
});
const manrope = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-manrope" });
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-plex-mono",
});

export const viewport: Viewport = {
  themeColor: "#F1EEE5",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: { default: BRAND.name, template: `%s · ${BRAND.name}` },
  description: `${BRAND.philosophy} ${BRAND.name} is the knowledge platform of ${BRAND.author}, ${BRAND.designation}.`,
  authors: [{ name: BRAND.fullName }],
  // Pages set their own robots through pageMetadata(); this is the default.
  robots: isIndexable() ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { siteName: BRAND.name, locale: "en_GB", images: [DEFAULT_OG_IMAGE] },
};

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`ds-root ${newsreader.variable} ${manrope.variable} ${plexMono.variable}`}>
      <JsonLd data={[websiteLd(), organizationLd(), personLd()]} />
      <a href="#main" className="ds-skip">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
