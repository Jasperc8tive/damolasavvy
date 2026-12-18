# DamolaSavvy platform — instructions for Claude

This repo is being rebuilt from Damola's portfolio into the **DamolaSavvy** knowledge platform: a distinctive intellectual institution, not a generic portfolio or agency site.

## Sources of truth
- **Decisions:** `DECISIONS.md` in this repo. These override everything below.
- **Brand knowledge base (outside this repo):** `C:\Jasper\DamolaSavvy\`
  - `MASTER_CONTEXT.md` and `knowledge/01–12.md`: consolidated specifications. Not verbatim originals; author review required.
  - `originals/`: recovered original boards, prototypes and plans. Stage 10 boards `Board_10.20.01–18` are visual and interaction references, not production code or approved copy.
  - `specifications/design-system/` (Board 10.20.17) and `specifications/responsive-system/` (Board 10.20.18): exact tokens, component rules and responsive contract.
  - `SOURCE_INDEX.md`: provenance and precedence.
  - `IMPLEMENTATION_PLAN.md`: audit and phased roadmap. Work only on the phase Damola has approved.
- **Precedence:** Damola's explicit decisions > exact token files and canonical terms > original strategy/prototypes > consolidated summaries > conceptual art. Escalate meaningful conflicts; never substitute silently.

## Hard rules
- Never invent research findings, statistics, client results, testimonials, quotes, personal anecdotes or brand specifications. Missing content is omitted or left for Damola, not filled.
- Drafts and proposed items are never presented as published or approved. No empty public archives.
- No simulated success: forms, newsletter and advisory show success only after a real provider confirms.
- The Digital Disconnect Theory is a working theory; the research DDI is unvalidated; the public self-assessment has no numeric score and keeps Unknown and N/A separate from gaps.
- Use design tokens (`styles/ds/tokens.css`, `--ds-*`) and the components in `components/ds/`. No page-level hex values.
- Accessibility target WCAG 2.2 AA; 44px touch targets; respect reduced motion. Brass, earth and sage are never small text on paper.
- Do not deploy, push or merge to `main` without Damola's explicit approval.

## Layout of the code
- `app/(portfolio)/`: the current live portfolio homepage. Kept working until the Phase 3 homepage replaces it.
- `app/(platform)/`: the new DamolaSavvy platform routes, layout, header and footer.
- `components/ds/`: typed design-system components (Board 10.20.17).
- `styles/ds/`: tokens and component styles for the platform.
- `lib/ds/`: navigation config and editorial taxonomy (series, evidence classifications, statuses).
- `tests/e2e/`: Playwright + axe tests. Responsive widths from Board 10.20.18.

## Commands
- `npm run dev`: local dev server (port 3000)
- `npm run typecheck` · `npm run lint` · `npm run build`
- `npm run build:fixtures`: builds `tests/fixtures/content` into `.next-fixtures` (production SEO on)
- `npm run test:unit`: content schema and publication-gate tests (no browser, no build)
- `npm run test:e2e`: unit + real build (port 3100) + fixture build (port 3101). Run both builds first.

## Content and SEO (Phase 2)
- Content is MDX in `content/<type>/<slug>.mdx`, validated by `lib/content/schemas.ts`. See `content/README.md`.
- Public = `status: published` and `publishedAt` on or before the build date. Only `lib/content/loader.ts` decides this; never filter by status anywhere else.
- Sitemap, search index and archives use `getPublic*` only. Archives 404 when empty.
- Page metadata goes through `pageMetadata()` (`lib/seo/metadata.ts`); JSON-LD through `lib/seo/jsonld.ts`.
- Page URLs end with a slash (T1). Use `canonicalPath()` / `absoluteUrl()`.
- Only production (`VERCEL_ENV=production`) is indexable. Never hard-code `index: true`.
- Never publish fixture text or invent content to fill an archive.
