/**
 * Metadata factory for platform pages: title, description, canonical URL,
 * Open Graph (en_GB), Twitter card and indexing rules in one place.
 */
import type { Metadata } from "next";
import { BRAND } from "@/lib/ds/taxonomy";
import { absoluteUrl, canonicalPath, isIndexable } from "./site";

export const DEFAULT_OG_IMAGE = "/og/default.png";

export type PageMetaInput = {
  title: string;
  description: string;
  /** Site path, e.g. "/perspectives/growth-begins/". */
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  section?: string;
  tags?: string[];
  /**
   * OG image path. Omit for the brand default; pass null when the route has
   * its own opengraph-image file (Next then supplies the hashed URL).
   */
  image?: string | null;
  /** Force noindex (e.g. catalogue, unpublished preview). */
  noindex?: boolean;
};

export function pageMetadata(input: PageMetaInput): Metadata {
  const canonical = canonicalPath(input.path);
  const image = input.image === undefined ? DEFAULT_OG_IMAGE : input.image;
  const indexable = isIndexable() && !input.noindex;

  return {
    title: input.title,
    description: input.description,
    alternates: { canonical },
    robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
    authors: (input.authors ?? [BRAND.author]).map((name) => ({ name })),
    openGraph: {
      type: input.type ?? "website",
      siteName: BRAND.name,
      locale: "en_GB",
      url: absoluteUrl(canonical),
      title: input.title,
      description: input.description,
      ...(image ? { images: [{ url: image, width: 1200, height: 630, alt: input.title }] } : {}),
      ...(input.type === "article"
        ? {
            publishedTime: input.publishedTime,
            modifiedTime: input.modifiedTime ?? input.publishedTime,
            authors: input.authors ?? [BRAND.author],
            section: input.section,
            tags: input.tags,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      ...(image ? { images: [image] } : {}),
    },
  };
}
