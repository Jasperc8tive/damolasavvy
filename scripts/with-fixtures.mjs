/**
 * Runs `next <args>` against the test fixtures in tests/fixtures/content plus
 * the real frameworks, tools, Advisory and Research pages, marked published in this test copy only
 * (.fixtures-content) so their templates can be tested before launch. It uses
 * its own output folder (.next-fixtures) and production SEO switched on.
 * Used by `npm run build:fixtures` / `start:fixtures` and the e2e tests.
 * It never touches the real build in .next.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

const ROOT = ".fixtures-content";
if (process.argv[2] === "build") {
  fs.rmSync(ROOT, { recursive: true, force: true });
  fs.cpSync("tests/fixtures/content", ROOT, { recursive: true });
  for (const type of ["frameworks", "tools", "advisory", "programme"]) {
    fs.mkdirSync(path.join(ROOT, type), { recursive: true });
    for (const name of fs.readdirSync(path.join("content", type)).filter((n) => n.endsWith(".mdx"))) {
      const source = fs.readFileSync(path.join("content", type, name), "utf8");
      const published = source
        .replace(/^publishedAt:.*\r?\n/m, "")
        .replace(/^status:.*$/m, "status: published\npublishedAt: 2026-01-01");
      fs.writeFileSync(path.join(ROOT, type, name), published);
    }
  }
}

const child = spawn(process.execPath, [nextBin, ...process.argv.slice(2)], {
  stdio: "inherit",
  env: {
    ...process.env,
    CONTENT_ROOT: ROOT,
    NEXT_DIST_DIR: ".next-fixtures",
    SITE_INDEXABLE: "true",
    // Enquiries go to the stand-in email service in tests/e2e-fixtures/advisory.spec.ts.
    RESEND_API_KEY: "re_test_only",
    RESEND_BASE_URL: "http://localhost:3102",
    ENQUIRY_TO_EMAIL: "owner@example.com",
    ENQUIRY_FROM_EMAIL: "Test <test@example.com>",
  },
});
child.on("exit", (code) => process.exit(code ?? 1));
