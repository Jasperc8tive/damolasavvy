import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Phase 1 acceptance tests for the platform foundation (design-system route).
 * Board 10.20.18: responsive contract, keyboard and accessibility checks.
 */

const DS = "/design-system/";

test.describe("routes", () => {
  test("current portfolio still renders at /", async ({ page }) => {
    const res = await page.goto("/");
    expect(res?.status()).toBe(200);
    // Platform styles must not leak into the portfolio.
    await expect(page.locator(".ds-root")).toHaveCount(0);
  });

  test("design-system catalogue renders and is not indexable", async ({ page }) => {
    const res = await page.goto(DS);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: "Design system" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page).toHaveTitle("Design system · DamolaSavvy");
  });
});

test.describe("responsive contract", () => {
  const widths: { width: number; columns: number }[] = [
    { width: 320, columns: 4 },
    { width: 390, columns: 4 },
    { width: 639, columns: 4 },
    { width: 640, columns: 8 },
    { width: 767, columns: 8 },
    { width: 768, columns: 8 },
    { width: 1023, columns: 8 },
    { width: 1024, columns: 12 },
    { width: 1440, columns: 12 },
    { width: 1920, columns: 12 },
  ];

  for (const { width, columns } of widths) {
    test(`${width}px: ${columns} columns, no horizontal overflow`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(DS);
      const cols = await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue("--ds-columns").trim(),
      );
      expect(cols).toBe(String(columns));
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("content width never exceeds 1320px", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 900 });
    await page.goto(DS);
    const width = await page.locator("main .ds-wrap").first().evaluate((el) => el.getBoundingClientRect().width);
    expect(width).toBeLessThanOrEqual(1320);
  });
});

test.describe("accessibility", () => {
  for (const width of [390, 1440]) {
    test(`axe: no serious or critical issues at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(DS);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(
        blocking.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`),
      ).toEqual([]);
    });
  }

  test("skip link moves focus to main content", async ({ page }) => {
    await page.goto(DS);
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#main")).toBeFocused();
  });

  test("interactive targets are at least 44px tall", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(DS);
    const small = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>("main .ds-btn, main .ds-tab, main .ds-input, header button"))
        .filter((el) => el.offsetParent !== null)
        .filter((el) => el.getBoundingClientRect().height < 44)
        .map((el) => el.outerHTML.slice(0, 80)),
    );
    expect(small).toEqual([]);
  });

  test("reduced motion sets the motion token to 0ms", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(DS);
    const motion = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--ds-motion").trim(),
    );
    expect(motion).toBe("0ms");
    await context.close();
  });
});

test.describe("navigation", () => {
  test("Think / Learn / Apply disclosures: open, Escape closes and returns focus", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(DS);
    const nav = page.getByRole("navigation", { name: "Main" });
    const think = nav.getByRole("button", { name: "Think" });
    await expect(think).toHaveAttribute("aria-expanded", "false");

    await think.click();
    await expect(think).toHaveAttribute("aria-expanded", "true");
    const header = page.getByRole("banner");
    await expect(header.getByRole("link", { name: "Perspectives", exact: true })).toBeVisible();

    // Switching groups swaps the panel.
    await nav.getByRole("button", { name: "Learn" }).click();
    await expect(think).toHaveAttribute("aria-expanded", "false");
    await expect(header.getByRole("link", { name: "Start Here" })).toBeVisible();

    await header.getByRole("link", { name: "Start Here" }).focus();
    await page.keyboard.press("Escape");
    await expect(nav.getByRole("button", { name: "Learn" })).toHaveAttribute("aria-expanded", "false");
    await expect(nav.getByRole("button", { name: "Learn" })).toBeFocused();
  });

  test("clicking outside closes the menu panel", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(DS);
    const apply = page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Apply" });
    await apply.click();
    await expect(apply).toHaveAttribute("aria-expanded", "true");
    await page.locator("h1").click();
    await expect(apply).toHaveAttribute("aria-expanded", "false");
  });

  test("below 768px the navigation sits behind a Menu toggle", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(DS);
    const toggle = page.getByRole("button", { name: "Menu" });
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(toggle).toBeVisible();
    await expect(nav).toBeHidden();

    await toggle.click();
    await expect(page.getByRole("button", { name: "Close" })).toHaveAttribute("aria-expanded", "true");
    await expect(nav).toBeVisible();

    await nav.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByRole("banner").getByRole("link", { name: "Self-assessment" })).toBeVisible();

    // First Escape closes the panel, second closes the compact menu.
    await page.keyboard.press("Escape");
    await expect(nav.getByRole("button", { name: "Apply" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(nav).toBeHidden();
    await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
  });
});

test.describe("components", () => {
  test("tabs follow the arrow / Home / End keyboard pattern", async ({ page }) => {
    await page.goto(DS);
    const tablist = page.getByRole("tablist", { name: "Pathways" });
    const think = tablist.getByRole("tab", { name: "Think" });
    const learn = tablist.getByRole("tab", { name: "Learn" });
    const apply = tablist.getByRole("tab", { name: "Apply" });

    await think.focus();
    await page.keyboard.press("ArrowRight");
    await expect(learn).toBeFocused();
    await expect(learn).toHaveAttribute("aria-selected", "true");
    await expect(think).toHaveAttribute("tabindex", "-1");

    await page.keyboard.press("End");
    await expect(apply).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(think).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(apply).toBeFocused();
    await page.keyboard.press("Home");
    await expect(think).toBeFocused();
  });

  test("dialog opens, closes on Escape and returns focus", async ({ page }) => {
    await page.goto(DS);
    const trigger = page.getByRole("button", { name: "Open example dialog" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Example dialog" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("form demo validates locally and says nothing was sent", async ({ page }) => {
    await page.goto(DS);
    await page.getByRole("button", { name: "Check the form" }).click();
    const email = page.getByLabel("Email address");
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(email).toBeFocused();
    await expect(page.getByText("Enter an email address.")).toBeVisible();

    await email.fill("reader@example.com");
    await page.getByLabel("I have read the privacy notice.").check();
    await page.getByRole("button", { name: "Check the form" }).click();
    await expect(page.getByText("Local preview complete. Nothing was sent.")).toBeVisible();
  });

  test("draft and proposed cards show their status as text", async ({ page }) => {
    await page.goto(DS);
    await expect(page.getByText("Status: Draft")).toBeVisible();
    await expect(page.getByText("Status: Proposed")).toBeVisible();
  });
});
