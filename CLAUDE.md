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
- **In this repo:** `brand/` holds working copies of `knowledge/01–12.md`; `references/` holds the boards and moodboards. Both are git-ignored because the repo is public: never force-add them. See `docs/repository-structure.md`.
- **Precedence:** Damola's explicit decisions > exact token files and canonical terms > original strategy/prototypes > consolidated summaries > conceptual art. Escalate meaningful conflicts; never substitute silently.

## Hard rules
- Never invent research findings, statistics, client results, testimonials, quotes, personal anecdotes or brand specifications. Missing content is omitted or left for Damola, not filled.
- Drafts and proposed items are never presented as published or approved. No empty public archives.
- No simulated success: forms, newsletter and advisory show success only after a real provider confirms.
- The Digital Disconnect Theory is a working theory; the research DDI is unvalidated; the public self-assessment has no numeric score and keeps Unknown and N/A separate from gaps.
- Use design tokens (`styles/ds/tokens.css`, `--ds-*`) and the components in `components/ds/`. No page-level hex values. The look is ink, ivory, limestone, graphite and forest with Newsreader and Manrope (D17); `tokens.css` replaces Board 10.20.17 for colour, display type, radius and section spacing. Rules of use: `docs/DESIGN_SYSTEM.md` and `docs/ART_DIRECTION.md`.
- Accessibility target WCAG 2.2 AA; 44px touch targets; respect reduced motion. Graphite is never small text on ivory (use `--ds-graphite-deep`), and forest is never used on ink.
- Do not deploy, push or merge to `main` without Damola's explicit approval.

## Layout of the code
- `app/layout.tsx`: the platform frame (fonts, header, footer, site JSON-LD). The old portfolio was removed in Phase 3; its projects now live in `content/work/`.
- `app/(platform)/`: the DamolaSavvy routes (homepage, About, Start Here, Contact, policy pages, work, perspectives, insights).
- `components/site/`: blocks for the launch pages. `components/content/`: content templates (publication, case study, standalone page).
- `components/frameworks/`: the Digital Disconnect Theory and Connected Growth Framework pages. All their copy is front-matter in `content/frameworks/`, behind the same publication gate; schemas enforce the canonical order.
- `components/advisory/`: the Savvy Advisory enquiry form and suitability reflection. Fields and rules are in `lib/enquiry.ts` (shared with `app/api/enquiry/`), page copy in `content/advisory/`. Never log what a person wrote.
- `components/research/`: the Savvy Research overview and the proposed study, copy in `content/programme/`. Planned work is described as planned: never add findings, participant details or budgets, and change `researchStatus` only when the real work does.
- `components/assessment/`: the educational self-assessment. Its rules are in `lib/assessment.ts`, its copy in `content/tools/`. Answers stay in page memory: never store, send or score them.
- `components/site/Elevation.tsx`: the homepage opening (D17), client homepages side by side at one scale. Order, heights and which ones show on phones are in `lib/ds/elevation.ts`; images are `public/projects/<slug>/<slug>-elevation-*.webp`. `Turn.tsx` is the change between pages, including a client website growing into its case study; `Rise.tsx` is the headlines and the layers under the homepage (D19). Motion uses only CSS, the browser's own animation and view transitions, and the page's own scroll.
- Project pages (`/work/<slug>/`, D28): `components/content/CaseStudyView.tsx`, `CaseDetails.tsx` and `styles/ds/case.css`. The screens are `pages` in the project's MDX (`lib/ds/pages.ts`; images in `public/projects/<slug>/pages/`), and each client's colour is a `data-client` token in `tokens.css`. Only real pages of the live website; leave out bank details, personal data and anything marked as a demo.
- `lib/ds/capabilities.ts`: the four capabilities on `/expertise/` and the homepage. Projects appear under one only through the `scope` in their own case study; never add one by hand.
- `components/site/Showcase.tsx`: the `/work/` showcase. The order, grouping and the homepage websites with their frame shapes (`FEATURED`; portrait frames need a tall `-phone` recording) live in `lib/ds/showcase.ts`. New recordings must be limited range, bt709, or Chrome may refuse them.
- `components/ds/`: typed design-system components (Board 10.20.17).
- `styles/ds/`: tokens and component styles for the platform.
- `lib/ds/`: navigation config, editorial taxonomy, and `live.ts` (which routes exist right now).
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

## Launch pages (Phase 3)
- Unfinished pages are never linked (D9). Header, footer and page links go through `lib/ds/live.ts`; add a new static page to `STATIC_PAGES` there and to `STATIC_ROUTES` in `lib/seo/sitemap.ts` when it launches.
- Page copy comes from the Stage 10 boards (cited at the top of each page). Sections without approved, live content are omitted, not faked.
- Case studies (`content/work/`): role and scope first (D4); outcome figures only with recorded written permission; testimonials need consent (D5).
- `tests/e2e/launch.spec.ts` crawls every internal link from `/` and fails on any link to a missing page.

