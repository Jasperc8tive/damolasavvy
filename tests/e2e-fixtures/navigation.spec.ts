import { expect, test } from "@playwright/test";

/**
 * Header navigation behaviour (Board 10.20.18), run on the fixture build:
 * the real build has too few live destinations for all three groups, since
 * links to unfinished pages are removed (D9).
 */
test.describe("navigation", () => {
  test("Think / Learn / Apply disclosures: open, Escape closes and returns focus", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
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
    await page.goto("/");
    const apply = page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Apply" });
    await apply.click();
    await expect(apply).toHaveAttribute("aria-expanded", "true");
    await page.locator("h1").click();
    await expect(apply).toHaveAttribute("aria-expanded", "false");
  });

  test("below 768px the navigation sits behind a Menu toggle", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Menu" });
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(toggle).toBeVisible();
    await expect(nav).toBeHidden();

    await toggle.click();
    await expect(page.getByRole("button", { name: "Close" })).toHaveAttribute("aria-expanded", "true");
    await expect(nav).toBeVisible();

    await nav.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByRole("banner").getByRole("link", { name: "Selected Work" })).toBeVisible();

    // First Escape closes the panel, second closes the compact menu.
    await page.keyboard.press("Escape");
    await expect(nav.getByRole("button", { name: "Apply" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(nav).toBeHidden();
    await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
  });
});

