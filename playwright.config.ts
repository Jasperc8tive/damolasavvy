import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end and accessibility tests run against a production build
 * (`npm run build` first). Locally they use the installed Google Chrome so no
 * browser download is needed; CI installs Playwright's Chromium.
 */
const PORT = 3100;
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], channel: isCI ? undefined : "chrome" },
    },
  ],
  webServer: {
    command: `npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}/design-system`,
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
});
