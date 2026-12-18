/**
 * Sitemap entries from public content only. Archive pages are listed only
 * when they have at least one public item, matching the routes themselves.
 */
import type { MetadataRoute } from "next";
import { getPublic, getPublicPublications, publicSeries, type LoadOptions } from "@/lib/content/loader";
import { absoluteUrl } from "./site";

/** Live pages that are not content-driven. Add each new page when it launches. */
export const STATIC_ROUTES: { path: string; priority: number }[] = [{ path: "/", priority: 1 }];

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
  return out;
}
