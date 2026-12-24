/**
 * Structured data, typed against schema.org via schema-dts so invalid
 * properties fail typecheck. Names follow decision D1: the person is Damola
 * Doyin Felix (alternate name Damola Savvy); the site and publisher are
 * DamolaSavvy.
 */
import type { Article, BreadcrumbList, CollectionPage, Organization, Person, ProfessionalService, WebSite, WithContext } from "schema-dts";
import { SITE } from "@/lib/constants";
import { BRAND } from "@/lib/ds/taxonomy";
import { absoluteUrl, SITE_URL } from "./site";

export const ORG_ID = `${SITE_URL}/#organization`;
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function personLd(): WithContext<Person> {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": PERSON_ID,
    name: BRAND.fullName,
    alternateName: BRAND.author,
    jobTitle: BRAND.designation,
    url: absoluteUrl("/"),
    homeLocation: { "@type": "Place", name: SITE.location },
    sameAs: [SITE.linkedin],
    worksFor: { "@id": ORG_ID },
  };
}

export function organizationLd(): WithContext<Organization> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: BRAND.name,
    url: absoluteUrl("/"),
    slogan: BRAND.philosophy,
    founder: { "@id": PERSON_ID },
    logo: absoluteUrl("/icon.png"),
  };
}

export function websiteLd(): WithContext<WebSite> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: BRAND.name,
    url: absoluteUrl("/"),
    inLanguage: "en-GB",
    publisher: { "@id": ORG_ID },
  };
}

/**
 * The practice and what it offers (/expertise/). No street address, price or
 * rating is given, because none has been published.
 */
export function servicesLd(services: { id: string; name: string; text: string }[]): WithContext<ProfessionalService> {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/#practice`,
    name: BRAND.name,
    url: absoluteUrl("/expertise/"),
    image: absoluteUrl("/og/default.png"),
    founder: { "@id": PERSON_ID },
    parentOrganization: { "@id": ORG_ID },
    address: { "@type": "PostalAddress", addressLocality: "Lagos", addressCountry: "NG" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Expertise",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: s.name,
          description: s.text,
          url: `${absoluteUrl("/expertise/")}#${s.id}`,
        },
      })),
    },
  };
}

export function articleLd(input: {
  path: string;
  headline: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  section?: string;
  keywords?: string[];
  image?: string;
}): WithContext<Article> {
  const url = absoluteUrl(input.path);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: input.headline,
    description: input.description,
    url,
    mainEntityOfPage: url,
    datePublished: input.datePublished,
    dateModified: input.dateModified ?? input.datePublished,
    inLanguage: "en-GB",
    author: { "@type": "Person", "@id": PERSON_ID, name: BRAND.author },
    publisher: { "@type": "Organization", "@id": ORG_ID, name: BRAND.name },
    isPartOf: { "@id": WEBSITE_ID },
    ...(input.section ? { articleSection: input.section } : {}),
    ...(input.keywords?.length ? { keywords: input.keywords.join(", ") } : {}),
    ...(input.image ? { image: `${SITE_URL}${input.image}` } : {}),
  };
}

export function collectionLd(input: { path: string; name: string; description: string }): WithContext<CollectionPage> {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    inLanguage: "en-GB",
    isPartOf: { "@id": WEBSITE_ID },
  };
}

export function breadcrumbLd(trail: { name: string; path: string }[]): WithContext<BreadcrumbList> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: absoluteUrl(t.path),
    })),
  };
}
