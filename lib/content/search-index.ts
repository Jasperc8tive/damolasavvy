/**
 * Build-time search index (Stage 10: keyword, series, territory, format,
 * collection; approved public index only). Built from public entries only,
 * so drafts can never be found. Served as static JSON at /search-index.json.
 */
import { classification, getPublicPublications, type LoadOptions } from "./loader";

export type SearchRecord = {
  id: string;
  title: string;
  description: string;
  href: string;
  series: string;
  seriesTitle: string;
  territory: string;
  collection: string;
  format: string;
  evidence: string;
  publishedAt: string;
};

export function buildSearchIndex(opts: LoadOptions = {}): SearchRecord[] {
  return getPublicPublications(opts).map((e) => {
    const c = classification(e);
    return {
      id: e.data.id,
      title: e.data.title,
      description: e.data.description,
      href: e.href,
      series: c.series.id,
      seriesTitle: c.series.title,
      territory: c.territory,
      collection: c.collection,
      format: e.data.format,
      evidence: e.data.evidence,
      publishedAt: e.data.publishedAt ?? "",
    };
  });
}
