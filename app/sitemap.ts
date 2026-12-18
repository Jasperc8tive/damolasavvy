import type { MetadataRoute } from "next";
import { buildSitemap } from "@/lib/seo/sitemap";

/** Generated from public content only (see lib/seo/sitemap.ts). */
export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap();
}
