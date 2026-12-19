import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { DDT_INTERFACES } from "@/lib/ds/taxonomy";
import { expectValidJsonLd } from "../helpers/seo";

/**
 * Savvy Research (Board 10.20.09) with its real copy, published only in the
 * fixture build (scripts/with-fixtures.mjs).
 */
const OVERVIEW = "/research/";
const STUDY = "/research/nigerian-digital-disconnect-study/";

test.describe("research pages", () => {
  test("render with one h1, valid structured data and a place in the navigation", async ({ page, request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const p of [OVERVIEW, STUDY]) {
      expect((await page.goto(p))?.status(), p).toBe(200);
      await expect(page.locator("h1"), p).toHaveCount(1);
      await expect(page.locator("main"), p).not.toContainText(/prototype|Not published/i);
      await expectValidJsonLd(page);
      expect(xml).toContain(`<loc>https://damolasavvy.vercel.app${p}</loc>`);
    }
    const header = page.locator("header.ds-header");
    await header.getByRole("button", { name: "Think" }).click();
    await expect(header.getByRole("link", { name: "Research", exact: true })).toBeVisible();
  });

  test("planned work is always labelled as planned", async ({ page }) => {
    await page.goto(OVERVIEW);
    const main = page.locator("main");
    await expect(main).toContainText("No report published.");
    await expect(main).toContainText("not completed milestones or guaranteed commitments");
    await expect(main).toContainText("This is not yet a published research archive.");
    await expect(main.locator("ol.ds-cells li").filter({ hasText: "/ Proposed" })).toHaveCount(4);
    await page.goto(STUDY);
    await expect(main.locator(".ds-chip").first()).toHaveText("Proposed");
    await expect(main).toContainText("Protocol approval and recruitment have not occurred.");
    await expect(main).toContainText("not recruitment counts or completed observations");
    await expect(main).toContainText("Recruitment not open");
  });

  test("the study page collects nothing", async ({ page }) => {
    await page.goto(STUDY);
    await expect(page.locator("main").locator("form, input, textarea, select, a[href^='mailto:']")).toHaveCount(0);
  });

  test("the eight interfaces keep the theory's order", async ({ page }) => {
    await page.goto(STUDY);
    await expect(page.getByRole("region", { name: "Where connections may break." }).locator("li .ds-question")).toHaveText([...DDT_INTERFACES]);
  });

  test("every library link reaches a real section", async ({ page }) => {
    await page.goto(OVERVIEW);
    const hrefs = await page
      .locator(".ds-library-row a")
      .evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
    expect(hrefs).toHaveLength(5);
    for (const href of hrefs) {
      expect((await page.goto(href))?.status() ?? 200, href).toBe(200);
      const { hash } = new URL(href);
      if (hash) await expect(page.locator(hash), href).toHaveCount(1);
    }
  });

  test("the homepage, About and theory pages lead to the research", async ({ page }) => {
    for (const [from, to] of [["/", OVERVIEW], ["/about/", OVERVIEW], ["/research/digital-disconnect/", STUDY]]) {
      await page.goto(from);
      await expect(page.locator(`main a[href="${to}"]`), from).toHaveCount(1);
    }
  });

  for (const width of [360, 768, 1280]) {
    test(`${width}px: no serious axe issues, no horizontal overflow`, async ({ page }) => {
      test.setTimeout(120_000);
      // Axe must measure settled colours, not a hover fade.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height: 900 });
      for (const p of [OVERVIEW, STUDY, "/"]) {
        await page.goto(p);
        await page.locator("main details").evaluateAll((all) => all.forEach((d) => ((d as HTMLDetailsElement).open = true)));
        const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
        const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(serious.map((v) => `${p}: ${v.id}`)).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), p).toBeLessThanOrEqual(0);
      }
    });
  }
});
