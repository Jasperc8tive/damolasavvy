/**
 * Site-wide URL and indexing rules.
 *
 * - Host: damolasavvy.vercel.app (decision D7).
 * - Trailing slashes on every page URL (Stage 10 route map; next.config
 *   `trailingSlash: true`). Files such as /sitemap.xml keep no slash.
 * - Only the production deployment is indexable. Previews and local builds
 *   are noindex, so drafts and test builds never reach search engines.
 */
import { SITE } from "@/lib/constants";

export const SITE_URL = SITE.url.replace(/\/$/, "");

/** Normalise a site path to the canonical trailing-slash form. */
export function canonicalPath(path: string): string {
  const [pathname, rest = ""] = path.split(/(?=[?#])/);
  if (/\.[a-z0-9]+$/i.test(pathname)) return path; // file, e.g. /sitemap.xml
  const withLead = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return (withLead.endsWith("/") ? withLead : `${withLead}/`) + rest;
}

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${canonicalPath(path)}`;
}

/**
 * True only on the production deployment. `SITE_INDEXABLE=true` lets the
 * fixture build exercise production SEO output locally; it never applies on
 * Vercel previews.
 */
export function isIndexable(): boolean {
  if (process.env.VERCEL_ENV === "production") return true;
  if (process.env.VERCEL_ENV === "preview") return false;
  return process.env.SITE_INDEXABLE === "true";
}
