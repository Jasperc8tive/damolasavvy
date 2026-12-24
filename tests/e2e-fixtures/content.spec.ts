import { axe } from "../helpers/axe";
import { expect, test } from "@playwright/test";
import { buildOutputContains, expectValidJsonLd } from "../helpers/seo";

/**
 * Phase 2 acceptance against the fixture build (npm run build:fixtures):
 * production SEO is on, and the fixtures cover published, draft, scheduled
 * and in-review items.
 */
const SITE = "https://damolasavvy.vercel.app";
const ESSAY = "/perspectives/fixture-published-essay/";

test.describe("published template", () => {
  test("renders with canonical URL, indexing and Open Graph", async ({ page }) => {
    const res = await page.goto(ESSAY);
    expect(res?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fixture: published essay");
    await expect(page).toHaveTitle("Fixture: published essay · DamolaSavvy");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE}${ESSAY}`);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Test fixture/);
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "en_GB");
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
    await expect(page.locator('meta[property="article:published_time"]')).toHaveAttribute("content", "2026-01-15");
  });

  test("its social image is the article's own and renders", async ({ page, request }) => {
    await page.goto(ESSAY);
    const og = await page.locator('meta[property="og:image"]').first().getAttribute("content");
    expect(og).toContain("/perspectives/fixture-published-essay/opengraph-image");
    const img = await request.get(new URL(og!).pathname);
    expect(img.status()).toBe(200);
    expect(img.headers()["content-type"]).toContain("image/png");
  });

  test("shows classification, contents, sources and update history", async ({ page }) => {
    await page.goto(ESSAY);
    await expect(page.getByText("Working concept", { exact: true }).first()).toBeVisible();
    await expect(page.locator(".ds-essay-notes dl")).toContainText("TerritoryIntegration");
    const toc = page.getByRole("navigation", { name: "In this essay" });
    await expect(toc.getByRole("link", { name: "First section" })).toHaveAttribute("href", "#first-section");
    await expect(page.locator("h2#first-section")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Sources" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Update history" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText("Perspectives");
  });

  test("reading tools change the text size, copy the link and follow progress", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto(ESSAY);
    const prose = page.locator("#reading > .ds-prose");
    const size = () => prose.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    const before = await size();
    const tools = page.getByRole("group", { name: "Reading tools" });
    await tools.getByRole("button", { name: "Larger text" }).click();
    expect(await size()).toBeGreaterThan(before);
    await expect(tools.getByRole("button", { name: "Larger text" })).toHaveAttribute("aria-pressed", "true");
    await tools.getByRole("button", { name: "Copy link" }).click();
    await expect(tools.getByRole("status")).toHaveText("Link copied.");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/fixture-published-essay\/$/);
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await expect(page.locator(".ds-read-share")).toHaveText("100% read");
  });

  test("the journal and essay link only to live pages and fit a small phone", async ({ page, request }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    for (const path of ["/perspectives/", ESSAY]) {
      await page.goto(path);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main")).not.toContainText(/subscribe|preview|planned|prototype/i);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      const hrefs = await page.locator('main a[href^="/"]').evaluateAll((all) => all.map((a) => a.getAttribute("href")!));
      for (const href of new Set(hrefs)) expect((await request.get(href)).status(), `${path} → ${href}`).toBe(200);
    }
  });

  test("structured data is valid: WebSite, Organization, Person, Article, BreadcrumbList", async ({ page }) => {
    await page.goto(ESSAY);
    const nodes = await expectValidJsonLd(page);
    expect(nodes.map((n) => n["@type"]).sort()).toEqual(["Article", "BreadcrumbList", "Organization", "Person", "WebSite"]);
    const article = nodes.find((n) => n["@type"] === "Article")!;
    expect(article).toMatchObject({ headline: "Fixture: published essay", datePublished: "2026-01-15", dateModified: "2026-02-01" });
  });

  test("archives have valid structured data", async ({ page }) => {
    for (const p of ["/perspectives/", "/insights/series/the-savvy-perspective/"]) {
      await page.goto(p);
      await expectValidJsonLd(page);
    }
  });

  test("no serious or critical accessibility issues", async ({ page }) => {
    for (const p of ["/perspectives/", ESSAY, "/insights/series/the-savvy-perspective/"]) {
      await page.goto(p);
      const results = await (await axe(page)).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(blocking.map((v) => `${p} ${v.id}: ${v.help}`)).toEqual([]);
    }
  });

  test("URLs without a trailing slash redirect to the canonical form", async ({ request }) => {
    const res = await request.get(ESSAY.slice(0, -1), { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers()["location"]).toBe(ESSAY);
  });
});

test.describe("publication gate", () => {
  for (const p of [
    "/perspectives/fixture-draft-essay/",
    "/perspectives/fixture-scheduled-essay/",
    "/insights/fixture-review-insight/",
  ]) {
    test(`non-public item is a 404: ${p}`, async ({ request }) => {
      expect((await request.get(p)).status()).toBe(404);
    });
  }

  test("a series with no public item has no archive", async ({ request }) => {
    expect((await request.get("/insights/series/the-human-behind-the-purchase/")).status()).toBe(404);
    expect((await request.get("/insights/series/the-savvy-perspective/")).status()).toBe(200);
  });

  test("archives list public items only", async ({ page }) => {
    await page.goto("/insights/series/the-savvy-perspective/");
    await expect(page.getByRole("link", { name: "Fixture: published essay" })).toBeVisible();
    await expect(page.locator("main")).not.toContainText(/draft essay|scheduled essay/);
    await page.goto("/perspectives/");
    await expect(page.locator("main")).not.toContainText(/draft essay|scheduled essay/);
  });

  test("sitemap lists public pages only", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toContain(`${SITE}${ESSAY}`);
    expect(xml).toContain(`${SITE}/insights/series/the-psychology-of-search/`);
    expect(xml).not.toMatch(/draft|scheduled|review|the-human-behind-the-purchase|design-system/);
  });

  test("search index lists public items only", async ({ request }) => {
    const json = await (await request.get("/search-index.json")).json();
    expect(json.items.map((r: { id: string }) => r.id)).toEqual(["DS-PS-900", "DS-SP-900"]);
  });

  test("robots allows crawling and points to the sitemap", async ({ request }) => {
    const txt = await (await request.get("/robots.txt")).text();
    expect(txt).toContain("Allow: /");
    expect(txt).toContain("Disallow: /design-system/");
    expect(txt).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  });

  test("non-public text is absent from the build output", () => {
    for (const needle of [
      "DRAFT-SENTINEL-FIXTURE",
      "SCHEDULED-SENTINEL-FIXTURE",
      "REVIEW-SENTINEL-FIXTURE",
      "Fixture: draft essay",
      "Fixture: scheduled essay",
      "Fixture: insight in review",
      "Case-study fixture body",
    ]) {
      expect(buildOutputContains(".next-fixtures", needle), needle).toEqual([]);
    }
    // Sanity check: the scan does find public text.
    expect(buildOutputContains(".next-fixtures", "PUBLISHED-FIXTURE-BODY").length).toBeGreaterThan(0);
  });

  test("default social image renders", async ({ request }) => {
    const res = await request.get("/og/default.png");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
  });
});

test.describe("work and standalone pages", () => {
  test("selected work lists published case studies only", async ({ page, request }) => {
    await page.goto("/work/");
    await expect(page.getByRole("link", { name: "Fixture: published case" })).toBeVisible();
    await expect(page.locator("main")).not.toContainText("Fixture case study");
    expect((await request.get("/work/fixture-case-study/")).status()).toBe(404);
  });

  test("a case study leads with role and scope, then the consented testimonial", async ({ page }) => {
    await page.goto("/work/fixture-published-case/");
    const text = await page.locator("main").innerText();
    expect(text.indexOf("Website strategy")).toBeLessThan(text.indexOf("PUBLISHED-CASE-FIXTURE-BODY"));
    await expect(page.locator("blockquote")).toContainText("FIXTURE-TESTIMONIAL-QUOTE");
    await expect(page.getByRole("heading", { name: "Outcomes" })).toHaveCount(0);
  });

  test("a published standalone page renders with its table", async ({ page }) => {
    const res = await page.goto("/privacy/");
    expect(res?.status()).toBe(200);
    await expect(page.locator("main table")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE}/privacy/`);
  });

  test("navigation shows destinations once they have public content", async ({ page }) => {
    await page.goto("/");
    const header = page.locator("header.ds-header");
    await header.getByRole("button", { name: "Menu" }).click();
    await expect(header.getByRole("link", { name: "Perspectives", exact: true })).toBeVisible();
    await expect(page.locator("footer").getByRole("link", { name: "Selected Work" })).toBeVisible();
    await expect(page.locator("footer").getByRole("link", { name: "Privacy" })).toBeVisible();
    await expect(page.locator("footer").getByRole("link", { name: "Terms" })).toHaveCount(0);
  });

  test("the homepage features public perspectives", async ({ page }) => {
    await page.goto("/");
    const essay = page.getByRole("link", { name: "Fixture: published essay" });
    await expect(essay).toBeVisible();
    await expect(essay).toHaveAttribute("href", /^\/perspectives\/.+\/$/);
  });

  test("no serious accessibility issues on work and page templates", async ({ page }) => {
    for (const p of ["/work/", "/work/fixture-published-case/", "/privacy/", "/"]) {
      await page.goto(p);
      const results = await (await axe(page)).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${p}: ${v.id}`)).toEqual([]);
    }
  });
});
