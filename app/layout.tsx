import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE } from "@/lib/constants";
import { FAQ, SERVICE_CATEGORIES } from "@/content/site-content";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { Chrome } from "@/components/chrome/Chrome";

export const viewport: Viewport = {
  themeColor: "#FAFAF8",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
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
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    /* `js` gates .pre-reveal — <noscript> below re-shows the copy when scripts
       are unavailable. Set here rather than from a client script so the server
       and client markup match. */
    <html lang="en" className="js">
      <head>
        {/* General Sans from Fontshare. Linked here rather than @imported from
            globals.css: an @import that lands after other rules in the built
            CSS is ignored, so the face never loaded. Preconnect both hosts so
            the CSS and the woff2 files start early. */}
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=general-sans@300,400,500,600&display=swap"
        />
      </head>
      <body>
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
      </body>
    </html>
  );
}
