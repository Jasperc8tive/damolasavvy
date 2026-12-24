import { expect, test } from "@playwright/test";
import { buildOutputContains, expectValidJsonLd } from "../helpers/seo";

/**
 * Phase 2/3 checks on the real build: approved pages are public, and local
 * builds are not production, so everything must be closed to crawlers.
 */
test.describe("real content build", () => {
  test("the draft gate check is not built anywhere", async ({ request }) => {
    expect((await request.get("/perspectives/draft-gate-check/")).status()).toBe(404);
    expect(buildOutputContains(".next", "DRAFT-GATE-SENTINEL-CONTENT")).toEqual([]);
    expect(buildOutputContains(".next", "Draft gate check")).toEqual([]);
  });

  test("the thirteen approved essays, three insights and two worksheets are published", async ({ request }) => {
    const res = await request.get("/perspectives/growth-begins-with-understanding-people/");
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain("A person does not wake up one morning");
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml.match(/\/perspectives\/[a-z-]+\/<\/loc>/g)).toHaveLength(13);
    expect(xml.match(/\/insights\/(?!series\/)[a-z-]+\/<\/loc>/g)).toHaveLength(3);
    expect(xml.match(/\/resources\/[a-z-]+\/<\/loc>/g)).toHaveLength(2);
  });

  test("the self-assessment is published, and the Terms and theory pages refer to it", async ({ request, page }) => {
    const tool = "/tools/digital-alignment-self-assessment/";
    expect((await page.goto(tool))?.status()).toBe(200);
    await expect(page.locator("main")).toContainText("not the research-grade Digital Disconnect Index");
    await expect(page.locator("main")).not.toContainText("Not published");
    expect(await (await request.get("/sitemap.xml")).text()).toContain(`<loc>https://damolasavvy.vercel.app${tool}</loc>`);
    await page.goto("/terms/");
    await expect(page.locator("main")).toContainText("We do not store them or receive them.");
    await page.goto("/research/digital-disconnect/");
    await expect(page.locator("main")).not.toContainText("future educational self-assessment");
    await expect(page.locator(`main a[href="${tool}"]`)).toHaveCount(1);
  });

  test("the framework pages are published and labelled as unproven", async ({ request, page }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const p of ["/frameworks/", "/frameworks/connected-growth/", "/research/digital-disconnect/"]) {
      expect((await page.goto(p))?.status(), p).toBe(200);
      await expect(page.locator("main"), p).not.toContainText(/Not published|prototype/i);
      await expect(page.locator("main"), p).toContainText(/Developing theory|validation pending/);
      expect(xml).toContain(`<loc>https://damolasavvy.vercel.app${p}</loc>`);
    }
  });

  test("approved policy pages are published, with no review notes", async ({ page }) => {
    for (const p of ["/privacy/", "/terms/", "/editorial-policy/"]) {
      const res = await page.goto(p);
      expect(res?.status(), p).toBe(200);
      await expect(page.locator("main"), p).not.toContainText(/For legal review|To confirm|Draft for Damola|Not published/);
    }
    await page.goto("/editorial-policy/");
    await expect(page.locator("main table")).toHaveCount(1);
  });

  test("approved case studies are published, without percentage results", async ({ request, page }) => {
    for (const slug of ["rj4", "campusshelf", "rj4-medspa", "interior-specifics", "skirttique", "total-blinds", "offisdesign", "restination", "zyonel-academy"]) {
      expect((await request.get(`/work/${slug}/`)).status(), slug).toBe(200);
    }
    await page.goto("/work/rj4/");
    await expect(page.locator("main")).not.toContainText("%");
    await expect(page.getByRole("heading", { name: "Outcomes" })).toHaveCount(0);
  });

  test("the research pages are published, and describe planned work only", async ({ request, page }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const p of ["/research/", "/research/nigerian-digital-disconnect-study/"]) {
      expect((await page.goto(p))?.status(), p).toBe(200);
      await expect(page.locator("main"), p).not.toContainText(/Not published|prototype/i);
      await expect(page.locator("main .ds-chip").first(), p).toHaveText("Proposed");
      expect(xml).toContain(`<loc>https://damolasavvy.vercel.app${p}</loc>`);
    }
    await expect(page.locator("main")).toContainText("Recruitment not open");
  });

  test("empty archives do not exist", async ({ request }) => {
    for (const p of ["/insights/series/if-i-owned-this-business/", "/insights/series/savvy-conversations/"]) {
      expect((await request.get(p)).status(), p).toBe(404);
    }
  });

  test("sitemap and search index hold no unpublished content", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toContain("<loc>https://damolasavvy.vercel.app/</loc>");
    expect(xml).toContain("<loc>https://damolasavvy.vercel.app/about/</loc>");
    expect(xml).toContain("<loc>https://damolasavvy.vercel.app/work/rj4/</loc>");
    expect(xml).toContain("<loc>https://damolasavvy.vercel.app/privacy/</loc>");
    expect(xml).not.toMatch(/draft-gate/);
    expect(xml).not.toContain("draft-gate-check");
    const json = await (await request.get("/search-index.json")).json();
    expect(json.items).toHaveLength(16);
    expect(JSON.stringify(json)).not.toMatch(/draft gate check|draft-gate/i);
    expect(xml).toContain("<loc>https://damolasavvy.vercel.app/think/</loc>");
    expect(xml).not.toContain("/search/");
  });

  test("outside production, robots and pages are noindex", async ({ request, page }) => {
    const txt = await (await request.get("/robots.txt")).text();
    expect(txt).toContain("Disallow: /");
    expect(txt).not.toContain("Allow: /");
    for (const p of ["/", "/about/", "/design-system/"]) {
      await page.goto(p);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    }
  });

  test("platform structured data is valid", async ({ page }) => {
    await page.goto("/design-system/");
    const nodes = await expectValidJsonLd(page);
    expect(nodes.map((n) => n["@type"]).sort()).toEqual(["Organization", "Person", "WebSite"]);

    await page.goto("/expertise/");
    const services = (await expectValidJsonLd(page)).filter((n) => n["@type"] === "ProfessionalService");
    expect(services).toHaveLength(1);
  });

  test("pages use the DamolaSavvy social image", async ({ page }) => {
    for (const p of ["/", "/about/", "/design-system/"]) {
      await page.goto(p);
      await expect(page.locator('meta[property="og:image"]').first(), p).toHaveAttribute("content", /\/og\/default\.png$/);
    }
  });

  test("trailing slash: page URLs redirect, files do not", async ({ request }) => {
    const res = await request.get("/design-system", { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers()["location"]).toBe("/design-system/");
    expect((await request.get("/sitemap.xml", { maxRedirects: 0 })).status()).toBe(200);
    expect((await request.get("/search-index.json", { maxRedirects: 0 })).status()).toBe(200);
  });

  test("Advisory is published, with the email address while the form is switched off", async ({ request, page }) => {
    test.skip(!!process.env.RESEND_API_KEY, "The form is switched on in this build: see tests/e2e-fixtures/advisory.spec.ts");
    expect((await page.goto("/advisory/"))?.status()).toBe(200);
    await expect(page.locator("main")).not.toContainText("Not published");
    const enquiry = page.getByRole("region", { name: "Tell me about your business." });
    await expect(enquiry.locator("form")).toHaveCount(0);
    await expect(enquiry.locator('a[href^="mailto:"]')).toHaveCount(1);
    expect(await (await request.get("/sitemap.xml")).text()).toContain("<loc>https://damolasavvy.vercel.app/advisory/</loc>");
  });

  test("the enquiry address rejects anything that is not an enquiry", async ({ request }) => {
    // Invalid body: the handler rejects it before any email is sent.
    const res = await request.post("/api/enquiry", { data: "not json", headers: { "content-type": "application/json" } });
    expect(res.status()).toBe(400);
  });
});
