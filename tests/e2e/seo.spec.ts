import { expect, test } from "@playwright/test";
import { buildOutputContains, expectValidJsonLd } from "../helpers/seo";

/**
 * Phase 2 checks on the real build. Nothing is published yet, and local
 * builds are not production, so everything must be closed to crawlers.
 */
test.describe("real content build", () => {
  test("the draft gate check is not built anywhere", async ({ request }) => {
    expect((await request.get("/perspectives/draft-gate-check/")).status()).toBe(404);
    expect(buildOutputContains(".next", "DRAFT-GATE-SENTINEL-CONTENT")).toEqual([]);
    expect(buildOutputContains(".next", "Draft gate check")).toEqual([]);
  });

  test("empty archives do not exist", async ({ request }) => {
    for (const p of ["/perspectives/", "/insights/", "/insights/series/the-savvy-perspective/"]) {
      expect((await request.get(p)).status(), p).toBe(404);
    }
  });

  test("sitemap and search index hold no unpublished content", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toContain("<loc>https://damolasavvy.vercel.app/</loc>");
    expect(xml).not.toContain("draft-gate-check");
    const json = await (await request.get("/search-index.json")).json();
    expect(json.items).toEqual([]);
  });

  test("outside production, robots and pages are noindex", async ({ request, page }) => {
    const txt = await (await request.get("/robots.txt")).text();
    expect(txt).toContain("Disallow: /");
    expect(txt).not.toContain("Allow: /");
    for (const p of ["/", "/design-system/"]) {
      await page.goto(p);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    }
  });

  test("platform structured data is valid", async ({ page }) => {
    await page.goto("/design-system/");
    const nodes = await expectValidJsonLd(page);
    expect(nodes.map((n) => n["@type"]).sort()).toEqual(["Organization", "Person", "WebSite"]);
  });

  test("platform pages use the DamolaSavvy social image, not the portfolio one", async ({ page }) => {
    await page.goto("/design-system/");
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /\/og\/default\.png$/);
    await page.goto("/");
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /opengraph-image/);
  });

  test("trailing slash: page URLs redirect, files do not", async ({ request }) => {
    const res = await request.get("/design-system", { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers()["location"]).toBe("/design-system/");
    expect((await request.get("/sitemap.xml", { maxRedirects: 0 })).status()).toBe(200);
    expect((await request.get("/search-index.json", { maxRedirects: 0 })).status()).toBe(200);
  });

  test("the portfolio enquiry API still answers at its old address", async ({ request }) => {
    // Invalid body: the handler rejects it before any email is sent.
    const res = await request.post("/api/enquiry", { data: "not json", headers: { "content-type": "application/json" } });
    expect(res.status()).toBe(400);
  });
});
