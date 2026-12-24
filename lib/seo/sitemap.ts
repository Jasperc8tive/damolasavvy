/**
 * Sitemap entries from public content only. Archive pages are listed only
 * when they have at least one public item, matching the routes themselves.
 */
import type { MetadataRoute } from "next";
import { getPublic, getPublicPublications, publicSeries, type LoadOptions } from "@/lib/content/loader";
import { STANDARD_PAGES } from "@/lib/ds/live";
import { absoluteUrl } from "./site";

/** Live pages that are not content-driven. Add each new page when it launches. */
export const STATIC_ROUTES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/expertise/", priority: 0.9 },
  { path: "/think/", priority: 0.8 },
  { path: "/learn/", priority: 0.8 },
  { path: "/apply/", priority: 0.8 },
  { path: "/about/", priority: 0.8 },
  { path: "/start-here/", priority: 0.8 },
  { path: "/contact/", priority: 0.5 },
];

export function buildSitemap(opts: LoadOptions = {}): MetadataRoute.Sitemap {
  const out: MetadataRoute.Sitemap = STATIC_ROUTES.map((r) => ({ url: absoluteUrl(r.path), priority: r.priority }));

  const perspectives = getPublic("perspectives", opts);
  const insights = getPublic("insights", opts);
  if (perspectives.length) out.push({ url: absoluteUrl("/perspectives/"), priority: 0.8 });
  if (insights.length) out.push({ url: absoluteUrl("/insights/"), priority: 0.8 });

  for (const e of getPublicPublications(opts)) {
    out.push({
      url: absoluteUrl(e.href),
      lastModified: e.data.updatedAt ?? e.data.publishedAt,
      priority: 0.7,
    });
  }
  for (const s of publicSeries(opts)) out.push({ url: absoluteUrl(s.href), priority: 0.6 });

  const work = getPublic("work", opts);
  if (work.length) out.push({ url: absoluteUrl("/work/"), priority: 0.7 });
  for (const e of work) out.push({ url: absoluteUrl(e.href), lastModified: e.data.updatedAt ?? e.data.publishedAt, priority: 0.6 });

  const frameworks = getPublic("frameworks", opts);
  if (frameworks.length) out.push({ url: absoluteUrl("/frameworks/"), priority: 0.8 });
  for (const e of frameworks) out.push({ url: absoluteUrl(e.href), lastModified: e.data.updatedAt ?? e.data.publishedAt, priority: 0.8 });

  for (const e of [...getPublic("tools", opts), ...getPublic("advisory", opts), ...getPublic("programme", opts)]) {
    out.push({ url: absoluteUrl(e.href), lastModified: e.data.updatedAt ?? e.data.publishedAt, priority: 0.7 });
  }

  const resources = getPublic("resources", opts);
  if (resources.length) out.push({ url: absoluteUrl("/resources/"), priority: 0.7 });
  for (const e of resources) out.push({ url: absoluteUrl(e.href), lastModified: e.data.updatedAt ?? e.data.publishedAt, priority: 0.7 });

  const pages = getPublic("pages", opts).filter((e) => (STANDARD_PAGES as readonly string[]).includes(e.slug));
  for (const e of pages) out.push({ url: absoluteUrl(e.href), lastModified: e.data.updatedAt ?? e.data.publishedAt, priority: 0.3 });
  return out;
}
