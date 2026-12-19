import fs from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { DDT_INTERFACES } from "@/lib/ds/taxonomy";
import { expectValidJsonLd } from "../helpers/seo";

/**
 * The self-assessment (Board 10.20.12) with its real copy, published only in
 * the fixture build (scripts/with-fixtures.mjs).
 */
const TOOL = "/tools/digital-alignment-self-assessment/";
const heading = (page: Page) => page.locator("main h1");

const C = "Consistently, with evidence";
const P = "Partly or inconsistently";
const G = "Not currently in place";
const U = "Insufficient evidence / unsure";
const N = "Not applicable";
/** Board 10.20.12's own illustrative responses. */
const ANSWERS: [string, string][] = [[G, U], [P, C], [C, C], [P, G], [U, N], [P, C], [G, P], [C, U]];

async function begin(page: Page) {
  await page.goto(TOOL);
  await page.getByRole("button", { name: "Begin self-assessment" }).click();
  await expect(heading(page)).toHaveText("Start with your business.");
}

async function choose(page: Page, [first, second]: [string, string]) {
  const groups = page.locator("main fieldset");
  await groups.nth(0).getByRole("radio", { name: first, exact: true }).check();
  await groups.nth(1).getByRole("radio", { name: second, exact: true }).check();
}

async function answerAll(page: Page) {
  await page.getByRole("button", { name: "Start questions" }).click();
  for (const [i, pair] of ANSWERS.entries()) {
    await expect(heading(page)).toHaveText(`${DDT_INTERFACES[i]}.`);
    await choose(page, pair);
    await page.getByRole("button", { name: i === 7 ? "Review responses" : "Next interface", exact: true }).last().click();
  }
  await expect(heading(page)).toHaveText("Review your reflection.");
}

test.describe("self-assessment", () => {
  test("introduction states its limits and the page is in the navigation", async ({ page }) => {
    expect((await page.goto(TOOL))?.status()).toBe(200);
    await expectValidJsonLd(page);
    await expect(page.locator("main")).toContainText("Educational tool, not the research-grade Digital Disconnect Index.");
    await expect(page.locator("main")).toContainText("produces no numerical alignment or disconnect score");
    await expect(page.locator("main")).not.toContainText(/prototype/i);
    const header = page.locator("header.ds-header");
    await header.getByRole("button", { name: "Apply" }).click();
    await expect(header.getByRole("link", { name: "Self-assessment" })).toHaveAttribute("href", TOOL);
    await page.goto("/research/digital-disconnect/");
    await expect(page.getByRole("link", { name: "Open the educational self-assessment" })).toBeVisible();
  });

  test("the whole journey gives a descriptive profile, no score, and sends or stores nothing", async ({ page }) => {
    test.setTimeout(60_000);
    await begin(page);
    const sent: string[] = [];
    page.on("request", (r) => {
      if (r.method() !== "GET" || r.postData()) sent.push(`${r.method()} ${r.url()}`);
    });
    await page.getByLabel("Business size").selectOption("2–9 people");
    await answerAll(page);
    await expect(page.locator("main")).toContainText("16 of 16 prompts answered.");
    await page.getByRole("button", { name: "View my reflection" }).click();

    await expect(heading(page)).toHaveText("See where to investigate next.");
    await expect(heading(page)).toBeFocused();
    const main = page.locator("main");
    const overview = page.getByRole("complementary", { name: "Reflection overview" });
    await expect(overview).toContainText("No numerical score generated");
    await expect(overview.locator("dd")).toHaveText(["16 of 16", "5 of 8", "12 of 15"]);
    await expect(overview).toContainText("3 interfaces include insufficient evidence. 1 response marked not applicable.");
    await expect(main).not.toContainText("%");
    await expect(main).toContainText("Context: 2–9 people");

    const rows = page.locator(".ds-profile-row");
    await expect(rows).toHaveCount(8);
    const categories = ["Reported gap", "Partial practice", "Reported consistent", "Reported gap", "Evidence needed", "Partial practice", "Reported gap", "Evidence needed"];
    for (const [i, c] of categories.entries()) await expect(rows.nth(i).locator(".ds-chip")).toHaveText(c);

    const first = page.getByRole("region", { name: "Investigate reported gaps first." }).locator("ol > li h3");
    await expect(first).toHaveText([
      "Customer–Business",
      "Brand–Content",
      "Website–Commercial Experience",
      "Customer–Value",
      "Search–Website",
    ]);

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Export summary" }).first().click(),
    ]);
    expect(download.suggestedFilename()).toBe("DamolaSavvy_Educational_Reflection.txt");
    const text = fs.readFileSync(await download.path(), "utf8");
    expect(text).toContain("No numerical score.");
    expect(text).toContain("Business size: 2–9 people");
    expect(text).toContain("Customer–Business — Reported gap");

    expect(sent).toEqual([]);
    const stored = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]));
    expect(stored).not.toMatch(/aligned|partial|unknown|2–9/);
    expect(page.url()).toMatch(/#results$/);
  });

  test("both prompts need an answer, and the message moves focus to the missing one", async ({ page }) => {
    await begin(page);
    await page.getByRole("button", { name: "Start questions" }).click();
    await page.locator("main fieldset").nth(0).getByRole("radio", { name: U }).check();
    await page.getByRole("button", { name: "Next interface" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Choose a response" })).toBeVisible();
    await expect(page.locator("main fieldset").nth(1).getByRole("radio").first()).toBeFocused();
    await expect(heading(page)).toHaveText("Customer–Business.");
  });

  test("Back moves through the steps and keeps answers; leaving for another page keeps them too", async ({ page }) => {
    await begin(page);
    await page.getByRole("button", { name: "Start questions" }).click();
    await choose(page, [G, P]);
    await page.getByRole("button", { name: "Next interface" }).click();
    await expect(heading(page)).toHaveText("Customer–Value.");
    await page.goBack();
    await expect(heading(page)).toHaveText("Customer–Business.");
    await expect(page.getByRole("radio", { name: G }).first()).toBeChecked();

    await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Home" }).click();
    await expect(page).toHaveURL(/3101\/$/);
    await page.goBack();
    await expect(heading(page)).toHaveText("Customer–Business.");
    await expect(page.getByRole("radio", { name: G }).first()).toBeChecked();
  });

  test("a reload clears the answers, and a step address alone opens the introduction", async ({ page }) => {
    await begin(page);
    await page.getByRole("button", { name: "Start questions" }).click();
    await choose(page, [G, P]);
    page.on("dialog", (d) => void d.accept());
    await page.reload();
    await expect(heading(page)).toHaveText("Where might your business be disconnected?");
    await expect(page.getByRole("button", { name: "Begin self-assessment" })).toBeVisible();
    expect(new URL(page.url()).hash).toBe("");
    await page.goto(`${TOOL}#results`);
    await expect(heading(page)).toHaveText("Where might your business be disconnected?");
  });

  test("start over asks first, then clears everything", async ({ page }) => {
    await begin(page);
    await page.getByRole("button", { name: "Start questions" }).click();
    await choose(page, [G, P]);
    await page.getByRole("button", { name: "Start over" }).click();
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByRole("radio", { name: G }).first()).toBeChecked();
    await page.getByRole("button", { name: "Start over" }).click();
    await page.getByRole("button", { name: "Clear and restart" }).click();
    await expect(heading(page)).toHaveText("Where might your business be disconnected?");
    await page.getByRole("button", { name: "Begin self-assessment" }).click();
    await page.getByRole("button", { name: "Start questions" }).click();
    await expect(page.locator("main input:checked")).toHaveCount(0);
  });

  for (const width of [360, 768, 1280]) {
    test(`${width}px: no axe issues and no overflow on any screen`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width, height: 900 });
      // Measure settled colours, not a button caught halfway through its hover fade.
      await page.emulateMedia({ reducedMotion: "reduce" });
      const check = async (name: string) => {
        const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
        expect(results.violations.map((v) => `${name}: ${v.id} ${v.nodes[0]?.target}`)).toEqual([]);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, name).toBeLessThanOrEqual(0);
        await expect(page.locator("h1"), name).toHaveCount(1);
      };
      await page.goto(TOOL);
      await check("introduction");
      await page.getByRole("button", { name: "Begin self-assessment" }).click();
      await check("context");
      await page.getByRole("button", { name: "Start questions" }).click();
      await page.getByRole("button", { name: "Next interface" }).click();
      await check("questions with an error");
      await page.goBack();
      await answerAll(page);
      await check("review");
      await page.getByRole("button", { name: "View my reflection" }).click();
      await expect(heading(page)).toHaveText("See where to investigate next.");
      await check("results");
    });
  }
});
