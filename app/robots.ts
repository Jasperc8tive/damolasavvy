import type { MetadataRoute } from "next";
import { isIndexable, SITE_URL } from "@/lib/seo/site";

/**
 * Production: crawl everything except the API and the component catalogue.
 * Previews and local builds: crawl nothing.
 */
export default function robots(): MetadataRoute.Robots {
  if (!isIndexable()) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/design-system/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
