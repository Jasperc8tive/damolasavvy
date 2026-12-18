import { defineConfig, devices } from "@playwright/test";

/**
 * Three test projects:
 * - unit:     content schemas, publication gate, sitemap and search builders
 *             (Node only, no browser, reads tests/fixtures/content).
 * - chromium: the real site, from `npm run build` (port 3100).
 * - fixtures: a build of tests/fixtures/content (`npm run build:fixtures`,
 *             port 3101) that proves published, draft, scheduled and archive
 *             behaviour end to end with production SEO switched on.
 *
 * Locally the browser projects use the installed Google Chrome; CI installs
 * Playwright's Chromium.
 */
const PORT = 3100;
const FIXTURE_PORT = 3101;
const isCI = !!process.env.CI;
const browser = { ...devices["Desktop Chrome"], channel: isCI ? undefined : "chrome" };
/** `npm run test:unit` needs no web servers. */
const unitOnly = process.argv.includes("--project=unit");

export default defineConfig({
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { trace: "retain-on-failure" },
  projects: [
    { name: "unit", testDir: "./tests/unit" },
    {
      name: "chromium",
      testDir: "./tests/e2e",
      use: { ...browser, baseURL: `http://localhost:${PORT}` },
    },
    {
      name: "fixtures",
      testDir: "./tests/e2e-fixtures",
      use: { ...browser, baseURL: `http://localhost:${FIXTURE_PORT}` },
    },
  ],
  webServer: unitOnly
    ? undefined
    : [
        {
          command: `npm run start -- -p ${PORT}`,
          url: `http://localhost:${PORT}/design-system/`,
          reuseExistingServer: !isCI,
          timeout: 120_000,
        },
        {
          command: "npm run start:fixtures",
          url: `http://localhost:${FIXTURE_PORT}/perspectives/`,
          reuseExistingServer: !isCI,
          timeout: 120_000,
        },
      ],
});
