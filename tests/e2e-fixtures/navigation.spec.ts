import { expect, test } from "@playwright/test";

/**
 * Header navigation behaviour (decision D16), run on the fixture build, which
 * has live destinations in every group: links to unfinished pages are removed
 * from the real one (D9).
 */
test.describe("navigation", () => {
  for (const width of [390, 1440]) {
    test(`${width}px: the menu opens, keeps focus inside, and Escape returns it`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/about/");
      const open = page.getByRole("button", { name: "Menu" });
      const menu = page.getByRole("dialog", { name: "Menu" });
      await expect(menu).toBeHidden();
      await open.click();
      await expect(menu).toBeVisible();
      for (const name of ["Perspectives", "Start Here", "Selected Work"]) {
        await expect(menu.getByRole("link", { name, exact: true })).toBeVisible();
      }
      await expect(menu.getByRole("link", { name: "About", exact: true })).toHaveAttribute("aria-current", "page");
      for (let i = 0; i < 24; i++) {
        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => !document.activeElement || document.activeElement === document.body || !!document.activeElement.closest("dialog"))).toBe(true);
      }
      await page.keyboard.press("Escape");
      await expect(menu).toBeHidden();
      await expect(open).toBeFocused();
    });
  }

  test("the Close button and a link to the same page both close the menu", async ({ page }) => {
    await page.goto("/about/");
    const menu = page.getByRole("dialog", { name: "Menu" });
    await page.getByRole("button", { name: "Menu" }).click();
    await menu.getByRole("button", { name: "Close" }).click();
    await expect(menu).toBeHidden();
    await page.getByRole("button", { name: "Menu" }).click();
    await menu.getByRole("link", { name: "About", exact: true }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/\/about\/$/);
  });
});
