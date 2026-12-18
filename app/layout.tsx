import type { Metadata } from "next";
import { SITE } from "@/lib/constants";
import { isIndexable } from "@/lib/seo/site";

/**
 * Minimal root layout shared by both route groups:
 * - app/(portfolio): the current live portfolio homepage (until Phase 3)
 * - app/(platform):  the DamolaSavvy platform
 * Each group's layout brings its own styles, fonts, chrome and metadata.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  // Previews and local builds are never indexed; pages may only tighten this.
  ...(isIndexable() ? {} : { robots: { index: false, follow: false } }),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    /* `js` gates the portfolio's .pre-reveal animations; its layout re-shows
       the copy in <noscript>. Harmless for platform routes. */
    <html lang="en-GB" className="js">
      <body>{children}</body>
    </html>
  );
}
