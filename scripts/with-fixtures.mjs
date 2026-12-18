/**
 * Runs `next <args>` against the test fixtures in tests/fixtures/content,
 * with its own output folder (.next-fixtures) and production SEO switched on.
 * Used by `npm run build:fixtures` / `start:fixtures` and the e2e tests.
 * It never touches the real build in .next.
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

const child = spawn(process.execPath, [nextBin, ...process.argv.slice(2)], {
  stdio: "inherit",
  env: {
    ...process.env,
    CONTENT_ROOT: "tests/fixtures/content",
    NEXT_DIST_DIR: ".next-fixtures",
    SITE_INDEXABLE: "true",
  },
});
child.on("exit", (code) => process.exit(code ?? 1));
