import fs from "node:fs";
import { axe } from "../helpers/axe";
import { expect, test } from "@playwright/test";
import { CGF_LAYERS, CGF_OPERATIONS, DDT_INTERFACES } from "@/lib/ds/taxonomy";
import { expectValidJsonLd } from "../helpers/seo";

/**
 * The framework pages (Boards 10.20.10 and 10.20.11) with their real copy,
 * published only in the fixture build (scripts/with-fixtures.mjs).
 */
const THEORY = "/research/digital-disconnect/";
const FRAMEWORK = "/frameworks/connected-growth/";
const PAGES = ["/frameworks/", THEORY, FRAMEWORK];

test.describe("framework pages", () => {
  test("render with one h1 and valid structured data, and appear in the navigation", async ({ page }) => {
    for (const p of PAGES) {
      expect((await page.goto(p))?.status(), p).toBe(200);
      await expect(page.locator("h1"), p).toHaveCount(1);
      await expectValidJsonLd(page);
    }
    const header = page.locator("header.ds-header");
    await header.getByRole("button", { name: "Menu" }).click();
    for (const name of ["Frameworks", "Digital Disconnect Theory", "Connected Growth Framework"]) {
      await expect(header.getByRole("link", { name, exact: true })).toBeVisible();
    }
  });

  test("each page states its unproven status", async ({ page }) => {
    await page.goto(THEORY);
    await expect(page.locator("main")).toContainText("Developing theory");
    await expect(page.locator("main")).toContainText("Working concept / Not validated");
    await expect(page.locator("main")).toContainText("No validated thresholds, norms or predictive claims.");
    await page.goto(FRAMEWORK);
    await expect(page.locator("main")).toContainText("Proposed methodology · validation pending");
    await expect(page.locator("main")).toContainText("No causal efficacy");
    for (const p of PAGES) {
      await page.goto(p);
      await expect(page.locator("main"), p).not.toContainText(/prototype/i);
    }
  });

  test("examples come from real projects, and claim no result", async ({ page }) => {
    for (const p of [THEORY, FRAMEWORK]) {
      await page.goto(p);
      await expect(page.locator("main"), p).not.toContainText(/hypothetical (example|business|implementation|Nigerian)|If I owned|flooring/i);
      await expect(page.locator("main"), p).toContainText(/no results are claimed/);
    }
  });

  test("the eight interfaces keep their order and open one at a time", async ({ page }) => {
    await page.goto(THEORY);
    const buttons = page.locator("ol.ds-explorer .ds-explorer-btn");
    await expect(buttons).toHaveCount(8);
    for (const [i, name] of DDT_INTERFACES.entries()) {
      await expect(buttons.nth(i).locator(".ds-explorer-label")).toHaveText(name);
      await buttons.nth(i).focus();
      await page.keyboard.press("Enter");
      await expect(buttons.nth(i)).toHaveAttribute("aria-expanded", "true");
      await expect(page.locator(".ds-explorer-panel:visible")).toHaveCount(1);
      await expect(page.getByRole("region", { name })).toContainText("In a real project");
    }
  });

  test("six layers and eight operations keep their order", async ({ page }) => {
    await page.goto(FRAMEWORK);
    const lists = page.locator("ol.ds-explorer");
    await expect(lists).toHaveCount(2);
    await expect(lists.nth(0).locator(".ds-explorer-btn")).toHaveCount(CGF_LAYERS.length);
    await expect(lists.nth(1).locator(".ds-explorer-btn")).toHaveCount(CGF_OPERATIONS.length);
    for (const [i, name] of CGF_LAYERS.entries()) {
      await expect(lists.nth(0).locator(".ds-explorer-btn").nth(i)).toContainText(name);
    }
    for (const [i, name] of CGF_OPERATIONS.entries()) {
      await expect(lists.nth(1).locator(".ds-explorer-btn").nth(i)).toContainText(name);
    }
  });

  test("on a phone the open panel sits directly under its button", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(THEORY);
    const button = page.locator(".ds-explorer-btn").nth(2);
    await button.click();
    const a = (await button.boundingBox())!;
    const b = (await page.locator(".ds-explorer-panel:visible").boundingBox())!;
    expect(Math.abs(b.y - (a.y + a.height))).toBeLessThanOrEqual(2);
  });

  test("worksheets: notes are kept per tool, exported to a file and never sent or stored", async ({ page }) => {
    await page.goto(FRAMEWORK);
    const requests: string[] = [];
    const open = page.getByRole("button", { name: "Open worksheet Claim–Proof Matrix" });
    await open.click();
    const dialog = page.getByRole("dialog", { name: "Claim–Proof Matrix" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("textbox")).toHaveCount(4);

    await dialog.getByRole("button", { name: "Export notes" }).click();
    await expect(dialog.getByRole("status")).toHaveText("Enter at least one note before exporting.");

    page.on("request", (r) => {
      if (!r.url().startsWith("blob:")) requests.push(r.url());
    });
    await dialog.getByLabel("01. Proposed brand claim").fill("WORKSHEET-NOTE");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      dialog.getByRole("button", { name: "Export notes" }).click(),
    ]);
    expect(download.suggestedFilename()).toBe("CGF-05-notes.txt");
    expect(fs.readFileSync(await download.path(), "utf8")).toContain("Proposed brand claim\nWORKSHEET-NOTE");
    expect(requests).toEqual([]);
    expect(await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]))).not.toContain("WORKSHEET");

    await page.keyboard.press("Escape");
    await expect(open).toBeFocused();
    await page.getByRole("button", { name: "Open worksheet Business Reality Brief" }).click();
    await expect(page.getByRole("dialog").getByRole("textbox").first()).toHaveValue("");
    await page.keyboard.press("Escape");
    await open.click();
    await expect(dialog.getByLabel("01. Proposed brand claim")).toHaveValue("WORKSHEET-NOTE");
    await dialog.getByRole("button", { name: "Clear notes" }).click();
    await expect(dialog.getByLabel("01. Proposed brand claim")).toHaveValue("");
  });

  test("without JavaScript every interface is readable", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto(THEORY);
    await expect(page.locator(".ds-explorer-panel:visible")).toHaveCount(8);
    await context.close();
  });

  for (const width of [360, 768, 1024, 1280]) {
    test(`${width}px: no serious axe issues, no horizontal overflow`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.setViewportSize({ width, height: 900 });
      for (const p of PAGES) {
        await page.goto(p);
        const opener = page.getByRole("button", { name: "Open worksheet Business Reality Brief" });
        if (p === FRAMEWORK) await opener.click();
        const results = await (await axe(page)).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
        const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(serious.map((v) => `${p}: ${v.id} ${v.nodes[0]?.target}`)).toEqual([]);
        if (p === FRAMEWORK) {
          await page.keyboard.press("Escape");
          // The pointer is on the button again, which fades to its hover colours: judge them once they are reached.
          await opener.hover();
          await opener.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
          const behind = await (await axe(page)).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
          expect(behind.violations.map((v) => `${p}: ${v.id} ${v.nodes[0]?.target}`)).toEqual([]);
        }
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, p).toBeLessThanOrEqual(0);
        // Words must not spill out of the narrow columns (Linux fonts run wider).
        const spills = await page
          .locator(".ds-cells > li, .ds-explorer-btn, .ds-explorer-panel")
          .evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent?.slice(0, 40)));
        expect(spills, p).toEqual([]);
      }
    });
  }
});
