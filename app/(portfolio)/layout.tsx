import type { Metadata, Viewport } from "next";
import { isIndexable } from "@/lib/seo/site";
import "../globals.css";
import { SITE } from "@/lib/constants";
import { FAQ, SERVICE_CATEGORIES } from "@/content/site-content";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { Chrome } from "@/components/chrome/Chrome";

/*
 * The current live portfolio. Moved here unchanged from app/layout.tsx so the
 * DamolaSavvy platform can be built beside it in app/(platform). Retired when
 * the Phase 3 homepage replaces it (decisions D2, D12).
 */

export const viewport: Viewport = {
  themeColor: "#FAFAF8",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: { default: SITE.title, template: "%s — Damola Doyin" },
  description: SITE.description,
  keywords: [
    "Damola Doyin",
    "Website Developer",
    "Web Designer",
    "Digital Experience Designer",
    "UX UI Designer",
    "Website Development",
    "Conversion-Focused Website Design",
    "Strategic Website Design",
    "Web Design Lagos",
  ],
  authors: [{ name: SITE.fullName }],
  creator: SITE.fullName,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE.url,
    title: SITE.title,
    description: SITE.description,
    siteName: SITE.name,
  },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description },
  // Production only; previews and local builds are noindex (Phase 2).
  robots: isIndexable()
    ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } }
    : { index: false, follow: false },
  alternates: { canonical: SITE.url },
};

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE.fullName,
  alternateName: SITE.name,
  url: SITE.url,
  email: SITE.email,
  telephone: SITE.phone,
  sameAs: [SITE.linkedin],
  jobTitle: "Website Developer & Digital Experience Designer",
  description: SITE.description,
  address: { "@type": "PostalAddress", addressLocality: "Lagos", addressCountry: "NG" },
  knowsAbout: [
    "Website Development",
    "Digital Experience Design",
    "User Experience Design",
    "Conversion Rate Optimization",
    "SEO",
    "Brand Strategy",
  ],
  makesOffer: SERVICE_CATEGORIES.map((service) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Service", name: service.title, description: service.body },
  })),
};

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* General Sans from Fontshare. React hoists these <link>s into <head>. */}
      <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="" />
      <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="" />
      <link
        rel="stylesheet"
        href="https://api.fontshare.com/v2/css?f[]=general-sans@300,400,500,600&display=swap"
        precedence="default"
      />
      <noscript>
        <style>{`.pre-reveal{opacity:1!important;filter:none!important;transform:none!important}`}</style>
      </noscript>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <a href="#work" className="skip-link">
        Skip to content
      </a>
      {/* Chrome sits inside the provider so the menu and back-to-top can
          scroll through Lenis instead of fighting it. */}
      <SmoothScrollProvider>
        <Chrome />
        <main id="top">{children}</main>
      </SmoothScrollProvider>
    </>
  );
}
