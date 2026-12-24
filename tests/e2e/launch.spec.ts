import { axe } from "../helpers/axe";
import { expect, test, type Page } from "@playwright/test";
import { expectValidJsonLd } from "../helpers/seo";

/**
 * Phase 3 acceptance (minimum viable launch site) on the real build.
 * Stage 12 gate items covered here: working navigation with no links to
 * unfinished pages (D9), keyboard and mobile critical paths, accessibility,
 * the platform 404, and the old portfolio anchors.
 */
const LAUNCH_PAGES = ["/", "/think/", "/learn/", "/apply/", "/search/", "/about/", "/start-here/", "/contact/", "/work/", "/advisory/"];
/** Layout and accessibility of these three: tests/e2e-fixtures/frameworks.spec.ts. */
const FRAMEWORK_PAGES = ["/frameworks/", "/frameworks/connected-growth/", "/research/digital-disconnect/"];
/** Layout and accessibility: tests/e2e-fixtures/research.spec.ts. */
const RESEARCH_PAGES = ["/research/", "/research/nigerian-digital-disconnect-study/"];
/** Full journey: tests/e2e-fixtures/assessment.spec.ts. */
const TOOL_PAGES = ["/tools/digital-alignment-self-assessment/"];

async function internalLinks(page: Page): Promise<string[]> {
  const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  const origin = new URL(page.url()).origin;
  return [
    ...new Set(
      hrefs
        .filter((h) => h.startsWith(origin))
        .map((h) => new URL(h).pathname)
        .filter((p) => !/\.(png|webp|mp4|webm|xml|json|txt)$/.test(p)),
    ),
  ];
}

test.describe("launch pages", () => {
  for (const p of [...LAUNCH_PAGES, ...FRAMEWORK_PAGES, ...RESEARCH_PAGES, ...TOOL_PAGES]) {
    test(`${p} renders with one h1 and valid structured data`, async ({ page }) => {
      const res = await page.goto(p);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expectValidJsonLd(page);
    });
  }

  test("every internal link on the site leads to a page that exists", async ({ page, request }) => {
    test.slow(); // Visits every page in turn, so one page's time limit is too short.
    const seen = new Set<string>();
    const queue = ["/"];
    while (queue.length && seen.size < 60) {
      const path = queue.shift()!;
      if (seen.has(path)) continue;
      seen.add(path);
      const res = await request.get(path);
      expect(res.status(), `link target ${path}`).toBe(200);
      await page.goto(path);
      for (const link of await internalLinks(page)) if (!seen.has(link)) queue.push(link);
    }
    const work = [...["rj4", "campusshelf", "rj4-medspa", "interior-specifics", "skirttique", "total-blinds", "offisdesign", "logos-and-heart", "restination", "zyonel-academy"].map((s) => `/work/${s}/`)];
    const policies = ["/privacy/", "/terms/", "/editorial-policy/"];
    expect([...seen].sort()).toEqual([...LAUNCH_PAGES, ...FRAMEWORK_PAGES, ...RESEARCH_PAGES, ...TOOL_PAGES, ...work, ...policies].sort());
  });

  test("the menu lists every live destination, and only those", async ({ page }) => {
    await page.goto("/");
    const header = page.locator("header.ds-header");
    await header.getByRole("button", { name: "Menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    for (const name of ["Work", "About", "Work with me", "Think", "Research", "Start Here", "Frameworks", "Digital Disconnect Theory", "Connected Growth Framework", "Selected Work", "Self-assessment", "Advisory"]) {
      await expect(menu.getByRole("link", { name, exact: true })).toBeVisible();
    }
    await expect(menu.getByRole("link", { name: "Work with me" })).toHaveAttribute("href", "/advisory/");
    for (const missing of ["Newsletter", "Knowledge Library", "Perspectives", "Conversations", "Resources"]) {
      await expect(page.getByRole("link", { name: missing, exact: true })).toHaveCount(0);
    }
  });

  test("a menu link changes page behind the silk, which then opens again", async ({ page }) => {
    await page.goto("/about/");
    // The silk is closed for about half a second, so every state is written down with the page it covered.
    await page.evaluate(() => {
      const curtain = document.querySelector<HTMLElement>(".ds-passage")!;
      const seen: string[] = ((window as unknown as { seen: string[] }).seen = []);
      new MutationObserver(() => seen.push(`${curtain.dataset.state} ${location.pathname}`)).observe(curtain, { attributeFilter: ["data-state"] });
    });
    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Work", exact: true }).click();
    await expect(page).toHaveURL(/\/work\/$/);
    await expect.poll(() => page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual(["closed /about/", "open /work/"]);
    await expect(page.locator("h1")).toBeInViewport();
    await expect(page.locator(".ds-passage")).toBeHidden();
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
  });

  test("the showcase lists the chosen websites in order and filters them by field", async ({ page }) => {
    await page.goto("/work/");
    const shown = page.locator(".ds-show > li:visible");
    await expect(shown.getByRole("heading")).toContainText([
      "RJ4",
      "RJ4 MedSpa",
      "Skirttique",
      "CampusShelf",
      "Interior Specifics",
      "Total Blinds Concept",
      "OffisDesign",
      "Logos & Heart",
    ]);
    await expect(page.locator(".ds-projects > li")).toHaveCount(2);

    const filters = page.getByRole("group", { name: "Filter websites by field" });
    await filters.getByRole("button", { name: "Education" }).click();
    await expect(shown).toHaveCount(1);
    await expect(page.getByRole("status")).toHaveText("1 of 8 websites shown");
    await expect(filters.getByRole("button", { name: "Education" })).toHaveAttribute("aria-pressed", "true");

    // A name in the opening still reaches a project the filter had hidden.
    await page.getByRole("navigation", { name: "Websites in the showcase" }).getByRole("link", { name: "Skirttique" }).click();
    await expect(shown).toHaveCount(8);
    await expect(page.locator("#work-skirttique")).toBeInViewport();
  });

  test("scrolling the homepage parts the silk on each website in turn, then on a client's words", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const stage = page.locator(".ds-theatre");
    const to = (act: number) =>
      page.evaluate((n) => {
        const s = document.querySelector<HTMLElement>(".ds-theatre")!;
        scrollTo({ top: (n / 6) * (s.offsetHeight - innerHeight), behavior: "instant" });
      }, act);
    await expect(stage).toHaveAttribute("data-scene", "opening");
    await expect(stage.getByRole("article")).toHaveCount(5);
    for (const [i, name] of ["Skirttique", "Interior Specifics", "RJ4", "Total Blinds Concept", "Logos & Heart"].entries()) {
      await to(i + 0.95);
      const act = stage.getByRole("article").nth(i);
      await expect(act).toHaveAttribute("data-shown", "");
      await expect(act).toHaveAttribute("data-named", "");
      await expect(act.getByRole("link")).toHaveText(name);
      await expect.poll(() => act.locator("video").evaluate((v: HTMLVideoElement) => !v.paused)).toBe(true);
    }
    await to(6);
    await expect(stage).toHaveAttribute("data-scene", "words");

    // One control stops the cloth and every recording.
    await to(1.95);
    await stage.getByRole("button", { name: "Pause motion" }).click();
    await expect.poll(() => stage.locator("video").evaluateAll((all) => all.every((v) => (v as HTMLVideoElement).paused))).toBe(true);
  });

  test("tabbing to a website on the homepage brings it on stage", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await expect(page.locator(".ds-theatre")).toHaveAttribute("data-scene", "opening");
    await page.getByRole("link", { name: "Discuss your business" }).focus();
    await page.keyboard.press("Tab");
    const act = page.locator(".ds-act").first();
    await expect(act.getByRole("link")).toBeFocused();
    await expect(act).toHaveAttribute("data-named", "");
  });

  test("with reduced motion, or without JavaScript, the homepage is an ordinary page", async ({ browser, baseURL }) => {
    for (const options of [{ reducedMotion: "reduce" }, { javaScriptEnabled: false }] as const) {
      const context = await browser.newContext({ baseURL, viewport: { width: 1280, height: 800 }, ...options });
      const page = await context.newPage();
      await page.goto("/");
      for (const act of await page.locator(".ds-act").all()) {
        await act.scrollIntoViewIfNeeded();
        await expect(act.getByRole("link")).toBeInViewport();
        await expect(act.getByRole("img")).toBeVisible();
      }
      await context.close();
    }
  });

  test("recordings play only on screen and one button pauses them", async ({ page }) => {
    await page.goto("/work/");
    const paused = (slug: string) => page.locator(`#work-${slug} video`).evaluate((v: HTMLVideoElement) => v.paused);
    await page.locator("#work-rj4 .ds-show-frame").scrollIntoViewIfNeeded();
    await expect.poll(() => paused("rj4")).toBe(false);
    expect(await paused("total-blinds")).toBe(true);
    await page.getByRole("button", { name: "Pause recordings" }).click();
    await expect.poll(() => paused("rj4")).toBe(true);
    await expect(page.getByRole("button", { name: "Play recordings" })).toBeVisible();
  });

  // A file can load and still fail to decode, which leaves the visitor with a still.
  for (const [label, width] of [["phone", 390], ["tablet", 768], ["desktop", 1280]] as const) {
    test(`every recording decodes and runs on a ${label}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/work/");
      for (const project of await page.locator(".ds-show > li").all()) {
        await project.locator(".ds-show-frame").scrollIntoViewIfNeeded();
        const video = project.locator("video");
        await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.error?.message ?? v.currentTime > 0.5)).toBe(true);
      }
    });
  }

  test("with reduced motion the showcase stays still until asked", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/work/");
    await expect(page.getByRole("button", { name: "Play recordings" })).toBeVisible();
    await page.locator("#work-rj4 .ds-show-frame").scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const videos = await page.locator(".ds-show video").evaluateAll((all) => all.map((v) => (v as HTMLVideoElement).paused));
    expect(videos).toEqual(Array(8).fill(true));
  });

  test("the showcase is complete without JavaScript", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto("/work/");
    await expect(page.locator(".ds-show > li:visible")).toHaveCount(8);
    await context.close();
  });

  test("jump links land on their section, although sections below the opening are drawn late", async ({ page }) => {
    for (const id of ["expertise", "research", "work"]) {
      await page.goto("about:blank");
      await page.goto(`/about/#${id}`);
      await expect
        .poll(() => page.locator(`#${id}`).evaluate((el) => Math.abs(el.getBoundingClientRect().top - 24)))
        .toBeLessThanOrEqual(40); // one line of text: fonts can arrive after the jump
    }
  });

  test("the section links under each long opening lead to a section on that page", async ({ page }) => {
    for (const path of [
      "/research/",
      "/research/nigerian-digital-disconnect-study/",
      "/research/digital-disconnect/",
      "/frameworks/connected-growth/",
    ]) {
      await page.goto(path);
      const links = page.getByRole("navigation", { name: "On this page" }).getByRole("link");
      await expect(links).toHaveCount(5);
      for (const href of await links.evaluateAll((all) => all.map((a) => a.getAttribute("href")!))) {
        await expect(page.locator(href), `${path}${href}`).toHaveCount(1);
      }
    }
  });

  test("Think, Learn and Apply link only to live pages and mention no unpublished essay", async ({ page, request }) => {
    test.setTimeout(60_000);
    for (const path of ["/think/", "/learn/", "/apply/"]) {
      await page.goto(path);
      await expect(page.getByRole("navigation", { name: "Pathways" }).locator('[aria-current="page"]')).toHaveCount(1);
      await expect(page.locator("main")).not.toContainText(/growth begins with understanding|planned|preview|prototype/i);
      const hrefs = await page.locator("main a").evaluateAll((all) => [...new Set(all.map((a) => a.getAttribute("href")!))]);
      for (const href of hrefs) {
        const [to, id] = href.split("#");
        const res = await request.get(to || path);
        expect(res.status(), `${path} → ${href}`).toBe(200);
        if (id) expect(await res.text(), `${path} → ${href}`).toContain(`id="${id}"`);
      }
    }
  });

  test("search finds pages by title, by words deep in the page and by type", async ({ page }) => {
    await page.goto("/search/");
    const results = page.locator(".ds-results > li");
    const all = await results.count();
    expect(all).toBeGreaterThan(25);
    await expect(page.getByRole("status")).toHaveText(`${all} of ${all} entries`);
    await expect(page.locator("main")).not.toContainText("Growth begins with understanding people");

    const box = page.getByLabel("Search the website");
    await box.fill("skirttique");
    await expect(results).toHaveCount(1);
    await expect(results.getByRole("link")).toHaveAttribute("href", "/work/skirttique/");
    // "Semi-structured interviews" appears only inside the study.
    await box.fill("interviews");
    await expect(results.getByRole("link", { name: "The Nigerian Digital Disconnect Study" })).toBeVisible();
    await box.fill("zzzz");
    await expect(page.getByText("Nothing matches yet.")).toBeVisible();
    await page.getByRole("button", { name: "Reset" }).click();
    await page.getByLabel("Content type").selectOption("Worksheet");
    await expect(results).toHaveCount(9);
  });

  test("the author portrait is Damola's own photograph", async ({ page }) => {
    for (const p of ["/", "/about/"]) {
      await page.goto(p);
      const img = page.locator(".ds-portrait img");
      await expect(img).toHaveCount(1);
      await expect(img).toHaveAttribute("src", "/portraits/damola-doyin-felix.webp");
      await expect(img).toHaveAttribute("alt", /Portrait of Damola/);
    }
    const res = await page.request.get("/portraits/damola-doyin-felix.webp");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/webp");
  });

  test("old portfolio anchors forward to their new pages", async ({ page }) => {
    await page.goto("/#enquiry");
    await expect(page).toHaveURL(/\/advisory\/#enquiry$/);
    await page.goto("/#contact");
    await expect(page).toHaveURL(/\/contact\/$/);
    await page.goto("/#work");
    await expect(page).toHaveURL(/\/work\/$/);
  });

  test("unknown pages return the platform 404", async ({ page }) => {
    const res = await page.goto("/no-such-page/");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page isn’t here.");
    await expect(page.locator(".ds-header")).toHaveCount(1);
  });

  test("contact offers working channels and no form", async ({ page }) => {
    await page.goto("/contact/");
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(1);
    await expect(page.locator("form")).toHaveCount(0);
  });
});

test.describe("launch pages: accessibility and layout", () => {
  for (const width of [360, 768, 1280]) {
    test(`${width}px: no serious axe issues, no horizontal overflow`, async ({ page }) => {
      test.setTimeout(120_000); // eight pages, each with a full axe scan
      await page.setViewportSize({ width, height: 900 });
      for (const p of [...LAUNCH_PAGES, "/work/rj4/", "/work/total-blinds/", "/privacy/", "/no-such-page/"]) {
        await page.goto(p);
        const results = await (await axe(page)).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
        const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(serious.map((v) => `${p}: ${v.id}`)).toEqual([]);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, p).toBeLessThanOrEqual(0);
      }
    });
  }

  test("360px: tables stay inside the text column and scroll in their own box", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 900 });
    await page.goto("/privacy/");
    const boxes = page.locator("main .ds-table-scroll");
    await expect(boxes).toHaveCount(1);
    const fit = await boxes.first().evaluate((el) => {
      const box = el.getBoundingClientRect();
      const column = el.parentElement!.getBoundingClientRect();
      return { overColumn: Math.round(box.right - column.right), focusable: (el as HTMLElement).tabIndex === 0 };
    });
    expect(fit.overColumn).toBeLessThanOrEqual(0);
    expect(fit.focusable).toBe(true);
  });

  test("keyboard: skip link, then the first action on the homepage", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });
});
