import fs from "node:fs";
import http from "node:http";
import { axe } from "../helpers/axe";
import { expect, test, type Page } from "@playwright/test";
import { expectValidJsonLd } from "../helpers/seo";

/**
 * Savvy Advisory (Board 10.20.16) with its real copy, published only in the
 * fixture build. Email goes to the stand-in Resend service below (port 3102,
 * see scripts/with-fixtures.mjs), so no real message is ever sent.
 */
type Mail = { key?: string; auth?: string; body: Record<string, unknown> };
let mails: Mail[] = [];
let mode: "accept" | "refuse" = "accept";
let service: http.Server;

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  service = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      const ok = mode === "accept";
      if (ok) {
        mails.push({
          key: req.headers["idempotency-key"] as string,
          auth: req.headers.authorization,
          body: JSON.parse(raw) as Record<string, unknown>,
        });
      }
      res.writeHead(ok ? 200 : 422, { "content-type": "application/json" });
      res.end(JSON.stringify(ok ? { id: "test-message" } : { statusCode: 422, name: "validation_error", message: "Refused" }));
    });
  });
  await new Promise<void>((resolve) => service.listen(3102, resolve));
});
test.afterAll(() => new Promise<void>((resolve) => void service.close(() => resolve())));

/** New visitor addresses for every run, so a retry is not held back by the limit its first try used up. */
const network = `10.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;
let visitor = 100;
test.beforeEach(async ({ page }) => {
  mails = [];
  mode = "accept";
  // A different address per test, so the per-connection limit applies to each alone.
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `${network}.${++visitor}` });
});

const form = (page: Page) => page.locator("main form").filter({ has: page.getByRole("button", { name: /Continue|Review enquiry|Send/ }) });

async function context(page: Page) {
  await page.getByLabel("Your name").fill("Ada Example");
  await page.getByLabel("Business name").fill("Example Floors");
  await page.getByLabel("Contact email").fill("ada@example.com");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Strategic challenge." })).toBeFocused();
}

async function toReview(page: Page) {
  await page.goto("/advisory/");
  await context(page);
  await page.getByLabel("Primary objective").fill("Understand why visitors leave.\nThen fix it.");
  await page.getByLabel("What have you tried?").fill("Nothing yet");
  await page.getByLabel("Area of interest").selectOption("Connected growth strategy");
  await page.getByRole("button", { name: "Review enquiry" }).click();
  await expect(page.getByRole("heading", { name: "Review your enquiry." })).toBeFocused();
}

const send = (page: Page) => page.getByRole("button", { name: "Send enquiry" }).click();

test("the page makes no promises and is linked from the menu, Contact and the old address", async ({ page }) => {
  expect((await page.goto("/advisory/"))?.status()).toBe(200);
  await expectValidJsonLd(page);
  const main = page.locator("main");
  await expect(main.locator("h1")).toHaveText("Build with intention.");
  await expect(main).toContainText("No price or availability is implied by this page.");
  await expect(main).not.toContainText(/prototype|preview|no live submission/i);
  const header = page.locator("header.ds-header");
  await header.getByRole("button", { name: "Menu" }).click();
  await expect(header.getByRole("link", { name: "Advisory" })).toHaveAttribute("href", "/advisory/");
  await page.goto("/contact/");
  await page.getByRole("link", { name: "Tell me about your business" }).click();
  await expect(page).toHaveURL(/\/advisory\/#enquiry$/);
  await page.goto("/#enquiry");
  await expect(page).toHaveURL(/\/advisory\/#enquiry$/);
});

test("the suitability reflection never decides eligibility", async ({ page }) => {
  await page.goto("/advisory/");
  await page.getByRole("button", { name: "Reflect on suitability" }).click();
  await expect(page.getByText("They do not disqualify you.")).toBeVisible();
  for (const box of await page.locator("main form").first().getByRole("checkbox").all()) await box.check();
  await page.getByRole("button", { name: "Reflect on suitability" }).click();
  await expect(page.getByText("Mutual suitability still requires discovery.")).toBeVisible();
});

test("missing and mistyped answers are explained beside the field", async ({ page }) => {
  await page.goto("/advisory/");
  await page.getByLabel("Contact email").fill("ada@example");
  await page.getByRole("textbox", { name: "Website" }).fill("not a site");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByLabel("Your name")).toBeFocused();
  await expect(page.getByLabel("Your name")).toHaveAccessibleDescription("Enter your name.");
  await expect(page.getByLabel("Contact email")).toHaveAccessibleDescription(/name@example\.com/);
  await expect(page.getByRole("textbox", { name: "Website" })).toHaveAccessibleDescription(/www\.example\.com/);
});

test("consent is required, then the enquiry is emailed and confirmed", async ({ page }) => {
  await toReview(page);
  await send(page);
  await expect(page.getByRole("checkbox", { name: /I agree/ })).toBeFocused();
  await expect(page.getByText("Confirm that we may use these details")).toBeVisible();
  expect(mails).toHaveLength(0);

  await page.getByRole("checkbox", { name: /I agree/ }).check();
  await send(page);
  await expect(page.getByRole("heading", { name: "Thank you. Your enquiry has been sent." })).toBeFocused();
  await expect(page.locator("main")).toContainText("No appointment has been booked and no payment requested.");

  expect(mails).toHaveLength(1);
  const { body, key } = mails[0];
  expect(key).toMatch(/^advisory-enquiry\/[0-9a-f-]{36}$/);
  expect(body.to).toEqual(["owner@example.com"]);
  expect(body.reply_to).toBe("ada@example.com");
  expect(body.subject).toBe("Savvy Advisory enquiry: Example Floors");
  expect(body.text).toContain("Primary objective\nUnderstand why visitors leave.\nThen fix it.");
  expect(body.text).toContain("Website\nNot provided");
  expect(body.html).toBeUndefined();

  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export a copy" }).click()]);
  expect(fs.readFileSync(await download.path(), "utf8")).toContain("Example Floors");
  const stored = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]));
  expect(stored).not.toContain("Example Floors");
});

test("a refused email is never reported as sent, and a retry uses the same id", async ({ page }) => {
  mode = "refuse";
  await toReview(page);
  await page.getByRole("checkbox", { name: /I agree/ }).check();
  const ids: string[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith("/api/enquiry/")) ids.push((r.postDataJSON() as { id: string }).id);
  });
  await send(page);
  const alert = form(page).getByRole("alert");
  await expect(alert).toContainText("Your enquiry was not sent");
  await expect(alert.getByRole("link")).toHaveAttribute("href", /^mailto:/);
  await expect(page.getByText("Thank you.")).toHaveCount(0);
  await expect(page.locator(".ds-review")).toContainText("Example Floors");

  mode = "accept";
  await send(page);
  await expect(page.getByRole("heading", { name: "Thank you. Your enquiry has been sent." })).toBeVisible();
  expect(ids).toHaveLength(2);
  expect(ids[0]).toBe(ids[1]);
});

test("a lost connection is reported as unconfirmed", async ({ page }) => {
  await toReview(page);
  await page.getByRole("checkbox", { name: /I agree/ }).check();
  await page.route("**/api/enquiry/", (r) => r.abort());
  await send(page);
  await expect(form(page).getByRole("alert")).toContainText("We could not confirm that your enquiry was sent.");
});

test("reading the Privacy notice and coming back keeps the answers", async ({ page }) => {
  await toReview(page);
  await page.locator("main form").last().getByRole("link", { name: "Privacy notice" }).click();
  await expect(page).toHaveURL(/\/privacy\/$/);
  await page.goBack();
  await expect(page.getByLabel("Business name")).toHaveValue("Example Floors");
});

test("the server checks everything again and limits repeated attempts", async ({ request }) => {
  const answers = { name: "Ada", business: "Floors", email: "ada@example.com", objective: "Clarity", attempts: "None" };
  const valid = { id: "2b1c0f7e-8f43-4d0c-9c1f-0a6d1c1f2e3d", consent: true, answers };
  const post = (data: unknown, ip: string, extra: Record<string, string> = {}) =>
    request.post("/api/enquiry/", { data: data as object, headers: { "x-forwarded-for": ip, ...extra } });
  const cases: [string, unknown, Record<string, string>?][] = [
    ["no consent", { ...valid, consent: false }],
    ["bad email", { ...valid, answers: { ...answers, email: "ada" } }],
    ["hidden field filled", { ...valid, extra: "spam" }],
    ["unknown answer", { ...valid, answers: { ...answers, budget: "1" } }],
    ["too long", { ...valid, answers: { ...answers, objective: "x".repeat(50_000) } }],
    ["another website", valid, { "sec-fetch-site": "cross-site" }],
  ];
  for (const [i, [name, data, headers]] of cases.entries()) {
    const res = await post(data, `${network}.${i + 1}`, headers);
    expect(res.status(), name).toBeGreaterThanOrEqual(400);
    expect(await res.json(), name).toMatchObject({ sent: false });
  }
  expect(mails).toHaveLength(0);

  // Line breaks cannot add email headers through the subject.
  await post({ ...valid, answers: { ...answers, business: "Floors\r\nBcc: x@example.com" } }, `${network}.50`);
  expect(mails[0].body.subject).toBe("Savvy Advisory enquiry: Floors Bcc: x@example.com");
  for (let i = 0; i < 4; i++) expect((await post(valid, `${network}.50`)).status()).toBe(200);
  expect((await post(valid, `${network}.50`)).status()).toBe(429);
});

for (const width of [320, 768, 1280]) {
  test(`${width}px: no axe issues and no overflow at any step`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    // Measure settled colours, not a button caught halfway through its hover fade.
    await page.emulateMedia({ reducedMotion: "reduce" });
    const check = async (name: string) => {
      const results = await (await axe(page)).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(results.violations.map((v) => `${name}: ${v.id} ${v.nodes[0]?.target}`)).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, name).toBeLessThanOrEqual(0);
    };
    await page.goto("/advisory/");
    await page.getByRole("button", { name: "Continue" }).click();
    await check("context with errors");
    await toReview(page);
    await check("review");
    await page.getByRole("checkbox", { name: /I agree/ }).check();
    await send(page);
    await expect(page.getByRole("heading", { name: /has been sent/ })).toBeVisible();
    await check("sent");
  });
}
