import { axe } from "../helpers/axe";
import { expect, test, type Page } from "@playwright/test";
import { expectValidJsonLd } from "../helpers/seo";

/**
 * Phase 3 acceptance (minimum viable launch site) on the real build.
 * Stage 12 gate items covered here: working navigation with no links to
 * unfinished pages (D9), keyboard and mobile critical paths, accessibility,
 * the platform 404, and the old portfolio anchors.
 */
const LAUNCH_PAGES = ["/", "/expertise/", "/think/", "/learn/", "/apply/", "/search/", "/about/", "/start-here/", "/contact/", "/work/", "/advisory/"];
/** Layout and accessibility of these three: tests/e2e-fixtures/frameworks.spec.ts. */
const FRAMEWORK_PAGES = ["/frameworks/", "/frameworks/connected-growth/", "/research/digital-disconnect/"];
/** Layout and accessibility: tests/e2e-fixtures/research.spec.ts. */
const RESEARCH_PAGES = ["/research/", "/research/nigerian-digital-disconnect-study/"];
/** Full journey: tests/e2e-fixtures/assessment.spec.ts. */
const TOOL_PAGES = ["/tools/digital-alignment-self-assessment/"];

/** The published essays, in reading order, and the archives they open. */
const ESSAYS = ["growth-begins-with-understanding-people", "the-human-behind-a-google-search", "a-website-can-be-beautiful-and-still-misunderstand-its-visitors", "the-digital-disconnect", "the-audience-you-think-you-know", "what-are-you-really-selling", "a-brand-promise-is-a-commercial-responsibility", "your-content-calendar-is-not-your-content-strategy", "the-knowledge-already-inside-your-business", "introducing-the-connected-growth-framework", "understanding-nigerian-business-from-within", "design-narrow-reach-wide", "satisfaction-is-not-the-end-of-wanting"].map((s) => `/perspectives/${s}/`);
const SERIES_PAGES = ["the-savvy-perspective", "the-psychology-of-search", "beyond-the-beautiful-website", "the-digital-disconnect", "the-human-behind-the-purchase", "what-are-you-really-selling", "the-meaning-of-brands", "content-with-intent", "connect-the-dots-with-damola", "the-african-business-lens"].map((s) => `/insights/series/${s}/`);
/** The published insights, in the order the Knowledge Library lists them. */
const INSIGHTS = ["two-selling-ideas-that-failed-their-tests", "too-much-choice-is-not-always-the-problem", "before-you-make-a-bigger-claim"].map((s) => `/insights/${s}/`);
const RESOURCES = ["/resources/customer-intelligence-canvas/", "/resources/customer-question-content-matrix/"];
const ESSAY_PAGES = ["/perspectives/", ...ESSAYS, "/insights/", ...INSIGHTS, ...SERIES_PAGES, "/resources/", ...RESOURCES];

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
  for (const p of [...LAUNCH_PAGES, ...FRAMEWORK_PAGES, ...RESEARCH_PAGES, ...TOOL_PAGES, ...ESSAY_PAGES]) {
    test(`${p} renders with one h1 and valid structured data`, async ({ page }) => {
      const res = await page.goto(p);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expectValidJsonLd(page);
    });
  }

  test("every internal link on the site leads to a page that exists", async ({ page }) => {
    test.slow(); // Visits every page in turn, so one page's time limit is too short.
    const seen = new Set<string>();
    const queue = ["/"];
    while (queue.length && seen.size < 90) {
      const path = queue.shift()!;
      if (seen.has(path)) continue;
      seen.add(path);
      const res = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(res?.status(), `link target ${path}`).toBe(200);
      for (const link of await internalLinks(page)) if (!seen.has(link)) queue.push(link);
    }
    const work = [...["rj4", "campusshelf", "rj4-medspa", "interior-specifics", "skirttique", "total-blinds", "offisdesign", "logos-and-heart", "restination", "zyonel-academy"].map((s) => `/work/${s}/`)];
    const policies = ["/privacy/", "/terms/", "/editorial-policy/"];
    expect([...seen].sort()).toEqual([...LAUNCH_PAGES, ...FRAMEWORK_PAGES, ...RESEARCH_PAGES, ...TOOL_PAGES, ...ESSAY_PAGES, ...work, ...policies].sort());
  });

  test("the header shows four sections, one action and where you are", async ({ page }) => {
    await page.goto("/work/rj4/");
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(nav.getByRole("link")).toHaveText([/^Work$/, /^Expertise$/, /^Thinking$/, /^About$/, /^Start a conversation/]);
    await expect(nav.locator('[aria-current="page"]')).toHaveText("Work");
    await expect(nav.getByRole("link", { name: "Start a conversation" })).toHaveAttribute("href", "/advisory/");
  });

  test("the menu lists every live destination, and only those", async ({ page }) => {
    await page.goto("/");
    await page.locator("header.ds-header").getByRole("button", { name: "Menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    for (const name of ["Work", "Expertise", "Thinking", "About", "Start a conversation", "Think", "Perspectives", "Knowledge Library", "Research", "Learn", "Start Here", "Frameworks", "Digital Disconnect Theory", "Connected Growth Framework", "Apply", "Resources", "Selected Work", "Self-assessment", "Advisory", "Search", "Contact"]) {
      await expect(menu.getByRole("link", { name, exact: true })).toBeVisible();
    }
    for (const missing of ["Newsletter", "Conversations"]) {
      await expect(page.getByRole("link", { name: missing, exact: true })).toHaveCount(0);
    }
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
  });

  test("a menu link changes page and closes the menu", async ({ page }) => {
    await page.goto("/about/");
    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Work", exact: true }).click();
    await expect(page).toHaveURL(/\/work\/$/);
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
    await expect(page.locator("h1")).toBeInViewport();
    await expect.poll(() => page.locator("#main").evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });

  test("the header leaves on the way down and returns on the way up, or when something in it takes focus", async ({ page }) => {
    await page.goto("/");
    const header = page.locator(".ds-header");
    await page.mouse.wheel(0, 900);
    await expect(header).not.toBeInViewport();
    await page.mouse.wheel(0, -200);
    await expect(header).toBeInViewport({ ratio: 0.9 });
    await page.mouse.wheel(0, 600);
    await expect(header).not.toBeInViewport();
    await page.getByRole("button", { name: "Menu" }).focus();
    await expect(header).toBeInViewport({ ratio: 0.9 });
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
    await expect(page.locator(".ds-ledger > li")).toHaveCount(2);

    const filters = page.getByRole("group", { name: "Filter websites by field" });
    await filters.getByRole("button", { name: "Education" }).click();
    await expect(shown).toHaveCount(1);
    await expect(page.getByRole("status")).toHaveText("1 of 8 websites shown");
    await expect(filters.getByRole("button", { name: "Education" })).toHaveAttribute("aria-pressed", "true");

    await filters.getByRole("button", { name: "All" }).click();
    await expect(shown).toHaveCount(8);
  });

  test("the homepage opens with eight client sites, each leading to its case study", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const sites = page.getByRole("list", { name: /Client websites/ }).getByRole("link");
    await expect(sites).toHaveText(["RJ4 MedSpa", "Skirttique", "RJ4", "OffisDesign", "CampusShelf", "Logos & Heart", "Total Blinds Concept", "Interior Specifics"]);
    // Headline, introduction and both actions fit the first screen, clear of the sites.
    const lowest = await sites.nth(2).evaluate((el) => el.getBoundingClientRect().top);
    for (const name of ["Explore selected work", "Explore my thinking"]) {
      const link = page.getByRole("main").getByRole("link", { name }).first();
      await expect(link).toBeInViewport();
      expect((await link.boundingBox())!.y).toBeLessThan(lowest);
    }
    await sites.nth(7).click();
    await expect(page).toHaveURL(/\/work\/interior-specifics\/$/);
  });

  test("on a phone the sites are wide enough to tap", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto("/");
    const widths = await page.locator(".ds-elev a:visible").evaluateAll((all) => all.map((a) => a.getBoundingClientRect().width));
    expect(widths).toHaveLength(6);
    expect(Math.min(...widths)).toBeGreaterThanOrEqual(40);
  });

  test("with reduced motion, or without JavaScript, the homepage is complete", async ({ browser, baseURL }) => {
    for (const options of [{ reducedMotion: "reduce" }, { javaScriptEnabled: false }] as const) {
      const context = await browser.newContext({ baseURL, viewport: { width: 1280, height: 800 }, ...options });
      const page = await context.newPage();
      await page.goto("/");
      await expect(page.locator(".ds-elev a")).toHaveCount(8);
      for (const project of await page.locator(".ds-exhibit > li").all()) {
        await project.scrollIntoViewIfNeeded();
        await expect(project.getByRole("img")).toBeVisible();
        await expect(project.getByRole("link")).toBeVisible();
      }
      await page.getByText("Brand & Strategic Thinking").first().click();
      await expect(page.getByText("Positioning, differentiation, audience intelligence")).toBeVisible();
      await context.close();
    }
  });

  test("homepage recordings play on screen, and one button pauses them", async ({ page }) => {
    await page.goto("/");
    const first = page.locator(".ds-exhibit video").first();
    await first.scrollIntoViewIfNeeded();
    await expect.poll(() => first.evaluate((v: HTMLVideoElement) => v.error?.message ?? v.currentTime > 0.3)).toBe(true);
    await page.getByRole("button", { name: "Pause recordings" }).click();
    await expect.poll(() => first.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  });

  test("every website on the work page says that Damola developed it (D27)", async ({ page }) => {
    await page.goto("/work/");
    const roles = await page.locator(".ds-show > li").evaluateAll((all) =>
      all.map((li) => [...li.querySelectorAll("dl > div")].find((d) => d.querySelector("dt")?.textContent === "My role")?.querySelector("dd")?.textContent),
    );
    expect(roles).toHaveLength(8);
    for (const role of roles) expect(role).toMatch(/development/i);
  });

  test("a project page shows the client's website page by page (D28)", async ({ page, request }) => {
    for (const slug of ["rj4", "campusshelf", "rj4-medspa", "interior-specifics", "skirttique", "total-blinds", "offisdesign", "logos-and-heart"]) {
      await page.goto(`/work/${slug}/`);
      const screens = page.locator(".ds-case-screens img");
      await expect(screens, slug).toHaveCount(9);
      for (const srcset of await screens.evaluateAll((all) => all.map((i) => (i as HTMLImageElement).srcset))) {
        for (const src of srcset.split(", ")) expect((await request.head(src.split(" ")[0])).status(), src).toBe(200);
      }
      const ground = await page.locator(".ds-case-open").evaluate((el) => getComputedStyle(el).backgroundColor);
      await expect(page.locator(".ds-header"), slug).toHaveCSS("background-color", ground);
    }
    await page.goto("/work/skirttique/");
    await expect(page.getByRole("img", { name: "A product page, from the Skirttique website" })).toHaveCount(1);
    await page.goto("/work/restination/");
    await expect(page.locator(".ds-case-screens")).toHaveCount(0);
  });

  test("project details open from anywhere, close on Escape and add nothing new", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/work/skirttique/");
    const main = page.locator("main");
    const before = await main.locator("h2").allTextContents();
    const open = page.getByRole("button", { name: "Project details" });
    await expect(open).toBeVisible();
    await page.mouse.wheel(0, 3000);
    await expect(open).toBeInViewport();
    await open.click();
    const details = page.getByRole("dialog", { name: "Skirttique: project details" });
    await expect(details).toContainText("Website development, brand strategy and e-commerce strategy");
    for (const heading of before.filter((h) => /^The /.test(h))) await expect(details.getByRole("heading", { name: heading })).toBeVisible();
    // One column on a phone: the story is under the facts, not beside them.
    const [facts, story] = await Promise.all([details.locator("dl").boundingBox(), details.locator(".ds-prose").boundingBox()]);
    expect(story!.y).toBeGreaterThan(facts!.y + facts!.height);
    const { violations } = await (await axe(page)).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(details).toBeHidden();
    await expect(open).toBeFocused();
    expect(await main.locator("h2").allTextContents()).toEqual(before);
  });

  test("expertise shows each capability with the projects whose scope records it", async ({ page }) => {
    await page.goto("/expertise/");
    await expect(page.locator(".ds-expertise h2")).toHaveText(["Website Architecture", "Brand & Strategic Thinking", "Search & Digital Growth", "Consumer & Conversion Intelligence"]);
    const brand = page.getByRole("list", { name: "Projects that used Brand & Strategic Thinking" });
    await expect(brand.getByRole("link", { name: "Skirttique" })).toBeVisible();
    await expect(brand.getByRole("link", { name: "Interior Specifics" })).toHaveCount(0);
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
        .poll(() => page.locator(`#${id}`).evaluate((el) => Math.abs(el.getBoundingClientRect().top - 92)))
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

  test("Think, Learn and Apply link only to live pages", async ({ page, request }) => {
    test.setTimeout(60_000);
    for (const path of ["/think/", "/learn/", "/apply/"]) {
      await page.goto(path);
      await expect(page.getByRole("navigation", { name: "Pathways" }).locator('[aria-current="page"]')).toHaveCount(1);
      await expect(page.locator("main")).not.toContainText(/planned|preview|prototype/i);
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
    await expect(page.locator("main")).toContainText("Growth begins with understanding people");

    const box = page.getByLabel("Search the website");
    await box.fill("skirttique");
    // Title matches come first, then pages that only mention the name.
    await expect(results.getByRole("link", { name: "What are you really selling?" })).toBeVisible();
    await expect(results.first().getByRole("link")).toHaveAttribute("href", "/work/skirttique/");
    // "Semi-structured interviews" appears only inside the study.
    await box.fill("interviews");
    await expect(results.getByRole("link", { name: "The Nigerian Digital Disconnect Study" })).toBeVisible();
    await box.fill("zzzz");
    await expect(page.getByText("Nothing matches yet.")).toBeVisible();
    await page.getByRole("button", { name: "Reset" }).click();
    await page.getByLabel("Content type").selectOption("Worksheet");
    await expect(results).toHaveCount(9);
  });

  test("Start here and The Savvy Perspective list every essay, the founding one first", async ({ page }) => {
    const listed = async (p: string) => {
      await page.goto(p);
      const hrefs = await page.locator('main a[href^="/perspectives/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
      return [...new Set(hrefs)].filter((h) => h !== "/perspectives/");
    };
    expect(await listed("/perspectives/")).toEqual(ESSAYS);
    // Start here has its own order: four parts, each beginning with a question.
    const path = await listed("/start-here/");
    expect(path[0]).toBe(ESSAYS[0]);
    expect([...path].sort()).toEqual([...ESSAYS].sort());
    await expect(page.locator("main")).toContainText("Thirteen essays, in four parts.");
  });

  test("the self-assessment shows a real project at each step, or says why not", async ({ page, request }) => {
    await page.goto(TOOL_PAGES[0]);
    await page.getByRole("button", { name: "Begin self-assessment" }).click();
    await page.getByRole("button", { name: "Start questions" }).click();
    const main = page.locator("main");
    for (let step = 1; step <= 8; step++) {
      for (const i of [0, 1]) await main.locator("fieldset").nth(i).getByRole("radio").first().check();
      await main.getByText(step < 8 ? "See a real project" : "Why there is no example here").click();
      await expect(main.getByText("In your business:")).toBeVisible();
      const link = main.getByRole("link", { name: /^Read the case study/ });
      await expect(link).toHaveCount(step < 8 ? 1 : 0);
      if (step < 8) expect((await request.get((await link.getAttribute("href"))!)).status()).toBe(200);
      await expect(main).not.toContainText(/hypothetical/i);
      if (step === 1) {
        const { violations } = await (await axe(page)).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
        expect(violations).toEqual([]);
      }
      if (step < 8) await main.getByRole("button", { name: "Next interface" }).click();
    }
  });

  test("the hub pages lead into the published pieces", async ({ page }) => {
    for (const [p, section, links] of [["/learn/", "subjects", 13], ["/think/", "questions", 5], ["/apply/", "noticing", 12]] as const) {
      await page.goto(p);
      await expect(page.locator(`section[aria-labelledby="${section}"] a`), p).toHaveCount(links);
    }
  });

  test("the Knowledge Library lists every insight, then every essay", async ({ page }) => {
    await page.goto("/insights/");
    const hrefs = await page.locator("main article a[href], main li a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
    const pieces = [...new Set(hrefs)].filter((h) => /^\/(insights|perspectives)\/[a-z-]+\/$/.test(h));
    expect(pieces).toEqual([...INSIGHTS, ...ESSAYS]);
  });

  test("each essay and insight has one standout quote, its sources or note, and no internal file codes", async ({ page }) => {
    for (const p of [...ESSAYS, ...INSIGHTS]) {
      await page.goto(p);
      await expect(page.locator("main blockquote strong"), p).toHaveCount(1);
      await expect(page.locator("main"), p).toContainText("Editorial note:");
      await expect(page.locator("main"), p).not.toContainText(/Not published|Mind card|\b[KT]-0\d\d\b/);
    }
  });

  test("each worksheet has its worked example, its essay and the editable sheet, and Apply opens it", async ({ page }) => {
    for (const p of RESOURCES) {
      await page.goto(p);
      const main = page.locator("main");
      await expect(main.getByRole("heading", { name: /^A worked example/ })).toHaveCount(1);
      await expect(main).toContainText("Not tested as a tool");
      await expect(main).not.toContainText(/Mind source|\b[KT]-0\d\d\b/);
      await expect(main.getByRole("link", { name: "Fill in the editable sheet" })).toHaveAttribute("href", "/frameworks/connected-growth/#tools");
      expect(await main.locator('a[href^="/perspectives/"]').count()).toBeGreaterThan(0);
    }
    await page.goto("/apply/");
    for (const p of RESOURCES) await expect(page.locator(`section[aria-labelledby="tools"] a[href="${p}"]`)).toHaveCount(1);
  });

  // Three groups, so that none runs out of time as the library grows.
  for (const [group, paths] of [
    ["essays", ESSAYS],
    ["insights, lists and worksheets", [...INSIGHTS, "/insights/", "/perspectives/", "/resources/", ...RESOURCES]],
    ["hub pages", ["/start-here/", "/learn/", "/think/", "/apply/"]],
  ] as const) {
    test(`${group} pass accessibility checks and fit a phone`, async ({ page }) => {
      test.slow();
      await page.setViewportSize({ width: 320, height: 700 });
      for (const p of paths) {
        await page.goto(p);
        const { violations } = await (await axe(page)).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
        expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${p}: ${v.id}`)).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), p).toBeLessThanOrEqual(0);
      }
    });
  }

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
    await expect(page.locator('main a[href^="mailto:"]')).toHaveCount(1);
    await expect(page.locator("form")).toHaveCount(0);
  });
});

test.describe("launch pages: accessibility and layout", () => {
  for (const width of [360, 768, 1280]) {
    test(`${width}px: no serious axe issues, no horizontal overflow`, async ({ page }) => {
      test.setTimeout(120_000); // every page, each with a full axe scan
      await page.setViewportSize({ width, height: 900 });
      for (const p of [...LAUNCH_PAGES, "/work/rj4/", "/work/total-blinds/", "/work/rj4-medspa/", "/work/zyonel-academy/", "/privacy/", "/no-such-page/"]) {
        await page.goto(p);
        const results = await (await axe(page)).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
        const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(serious.map((v) => `${p}: ${v.id}`)).toEqual([]);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, p).toBeLessThanOrEqual(0);
      }
    });
  }

  test("no page is wider than the screen at the widths visitors use", async ({ page }) => {
    test.setTimeout(120_000);
    for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      for (const p of ["/", "/work/", "/expertise/", "/work/restination/", "/work/interior-specifics/", "/advisory/"]) {
        await page.goto(p);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${p} at ${width}`).toBeLessThanOrEqual(0);
      }
    }
  });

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
