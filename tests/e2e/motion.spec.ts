import { expect, test } from "@playwright/test";

/**
 * Movement (decisions D17 and D19). Every test here is really about the same
 * promise: whatever moves, the visitor ends up with the whole page.
 */
const WAITING = "[data-waiting], ds-lines";

test.describe("movement", () => {
  for (const [from, link, to] of [
    ["/", ".ds-elev li:nth-child(8) a", "/work/interior-specifics/"],
    ["/work/", "#work-rj4 h3 a", "/work/rj4/"],
    ["/work/rj4/", ".ds-case-onward a", "/work/rj4-medspa/"],
  ] as const) {
    test(`a client website on ${from} opens into its case study`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      // A page that is not ready within the time limit in Turn.tsx changes without
      // the movement, and a busy test computer can be that slow. Broken fails every try.
      await expect(async () => {
        await page.goto(from);
        await expect(page.getByRole("button", { name: /recordings?$/ })).toBeVisible(); // Interactive.
        await page.evaluate(() => {
          const start = document.startViewTransition.bind(document);
          document.startViewTransition = ((update: () => Promise<void>) => {
            const change = start(update);
            const began = performance.now();
            const after = () => `${Math.round(performance.now() - began)} ms`;
            change.ready.then(
              () => {
                const moved = document.getAnimations().map((a) => (a.effect as KeyframeEffect).pseudoElement);
                const grew = moved.includes("::view-transition-group(ds-opening)");
                document.body.dataset.opened = grew ? "true" : `nothing grew, after ${after()}`;
              },
              (why) => (document.body.dataset.opened = `skipped after ${after()}: ${why}`),
            );
            return change;
          }) as typeof document.startViewTransition;
        });
        await page.locator(link).focus();
        await page.keyboard.press("Enter");
        await expect(page).toHaveURL(to);
        await expect(page.locator("body")).toHaveAttribute("data-opened", "true", { timeout: 2500 });
      }).toPass({ timeout: 25_000 });
      await expect(page.locator("html")).not.toHaveAttribute("data-opening");
      await expect(page.locator("main h1")).toBeVisible();
      await page.goBack();
      await expect(page).toHaveURL(from);
      await expect(page.locator("main h1")).toBeVisible();
      expect(errors).toEqual([]);
    });
  }

  test("a slow connection still opens the case study", async ({ page }) => {
    await page.route(/_rsc=/, async (route) => {
      await new Promise((done) => setTimeout(done, 1500));
      await route.continue();
    });
    await page.goto("/");
    await page.locator(".ds-elev li:nth-child(8) a").click();
    await expect(page).toHaveURL("/work/interior-specifics/");
    await expect(page.locator("main h1")).toHaveText("Interior Specifics");
    await expect(page.locator("html")).not.toHaveAttribute("data-opening");
  });

  test("a new tab is still a new tab", async ({ page, context }) => {
    await page.goto("/");
    const opened = context.waitForEvent("page");
    await page.locator(".ds-elev li:nth-child(8) a").click({ modifiers: ["ControlOrMeta"] });
    await opened;
    await expect(page).toHaveURL("/");
  });

  for (const path of ["/", "/about/", "/expertise/", "/work/skirttique/", "/advisory/", "/research/digital-disconnect/"]) {
    test(`every headline on ${path} arrives, once and unchanged`, async ({ page }) => {
      await page.goto(path);
      const words = () => page.locator("main :is(h1, h2)").evaluateAll((all) => all.map((h) => h.textContent));
      const before = await words();
      await page.waitForTimeout(300);
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height * 1.2; y += 500) {
        await page.mouse.wheel(0, 500);
        await page.waitForTimeout(60);
      }
      await expect(page.locator(WAITING)).toHaveCount(0);
      expect(await words()).toEqual(before);
    });
  }

  test("headlines are in place when the page is jumped through", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(300);
    await page.locator(".ds-bedrock").scrollIntoViewIfNeeded();
    await page.evaluate(() => scrollBy(0, 300));
    await expect(page.locator(".ds-bedrock")).not.toHaveAttribute("data-waiting");
    await expect(page.locator(".ds-strata li[data-waiting]")).toHaveCount(0);
  });

  test("with reduced motion nothing waits and nothing moves", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForTimeout(400);
    await expect(page.locator(WAITING)).toHaveCount(0);
    expect(await page.locator(".ds-exhibit .ds-frame").evaluateAll((all) => all.map((f) => getComputedStyle(f).clipPath))).toEqual(
      Array(await page.locator(".ds-exhibit .ds-frame").count()).fill("none"),
    );
    await page.evaluate(() => {
      document.startViewTransition = () => {
        throw new Error("moved");
      };
    });
    await page.locator(".ds-elev li:nth-child(8) a").click();
    await expect(page).toHaveURL("/work/interior-specifics/");
  });

  test("a work image is fully open by the time it is read", async ({ page }) => {
    await page.goto("/work/");
    const frame = page.locator(".ds-show > li:nth-child(4) .ds-frame");
    await frame.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect.poll(() => frame.evaluate((el) => getComputedStyle(el).clipPath)).toMatch(/^inset\(0(px|%)?\)$/);
  });
});
