// Builds public/hairline/ds.html: the DS line figure on a bare host page,
// coloured from the site's tokens, for the 404 page to frame.
//
//   node design/hairline/embed.mjs
//
// ds.js is the figure (edit it, then check it with the hairline-create skill's
// look.mjs); kernel.js is @lucasmarkes/hairline's engine, unchanged.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "..", "public", "hairline", "ds.html");
const kernel = readFileSync(join(here, "kernel.js"), "utf8");
const figure = readFileSync(join(here, "ds.js"), "utf8");

// Mirrors the :root tokens in app/globals.css (canvas, ink greys, accent).
const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>DS</title>
<style>
  :root { color-scheme: light; --hairline-plate: #fafaf8; --hairline-hi: #8c6a2c; --hairline-edge: #8a8780; --hairline-mid: #b9b5ac; --hairline-lo: #e2dfd8; --hairline-stroke: 1; }
  html, body { margin: 0; height: 100%; overflow: clip; background: #fafaf8; }
  #stage { width: 100%; height: 100%; }
  #stage > svg { inset: 0; }
  #read { position: absolute; right: 12px; bottom: 10px; font: 12px/1 ui-monospace, monospace; color: #6b6862; font-variant-numeric: tabular-nums; }
</style>
</head>
<body>
<div id="stage"></div>
<span id="read" aria-hidden="true"></span>
<script>${kernel}</script>
<script>
  window.hairline = (figure) => {
    const stage = document.getElementById("stage");
    HL.inject(document);
    stage.setAttribute("data-hairline", figure.name);
    stage.setAttribute("role", "img");
    stage.setAttribute("aria-label", figure.means);
    stage.style.aspectRatio = "auto";
    const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage);
    const out = document.getElementById("read");
    const read = { set textContent(v) { out.textContent = v; }, get textContent() { return out.textContent; } };
    const [, mid] = figure.range;
    figure.mount({ stage, svg, read }, mid);
  };
</script>
<script>${figure}</script>
</body>
</html>
`;

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, page);
console.log("wrote", out);
