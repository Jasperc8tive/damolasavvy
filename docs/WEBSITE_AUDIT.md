# Website audit

Written 24 December 2026, before and during the redesign of that date. It records what the site was, what had to survive, and what was changed.

## What existed
- Next.js 15 (App Router), React 19, TypeScript, Tailwind 3 with CSS custom properties, MDX content checked by Zod, Playwright and axe tests, hosted on Vercel. No CMS, no database, no analytics.
- 16 pages plus ten case studies and three policy pages. Content that is not ready is held back by one rule in `lib/content/loader.ts`.
- One form, the Savvy Advisory enquiry, sent through Resend. One tool, the self-assessment, which stores and sends nothing.
- Eight recorded client websites with posters, ten case studies, client logos and one portrait.

## Kept without change
| Item | Why |
|---|---|
| Every page address and redirect | Search history and links people already have |
| Approved essays, theory, framework, research and policy wording | Brand documents and earlier decisions |
| The publication gate, search index, sitemap and noindex rules | They stop drafts and previews appearing in public |
| The enquiry form, its checks, privacy wording and rate limit | It works and is tested |
| Self-assessment rules: no score, "Unknown" and "N/A" kept apart from gaps | Decision D10 and the research position |
| The author portrait, unaltered | It is the real photograph |

## Problems found
| Problem | What was done |
|---|---|
| The opening spent several screens on a silk animation before the visitor learned what Damola does | One screen with the offer, two actions and eight real client sites |
| A WebGL scene ran on every page | Removed. No script draws anything now |
| All navigation sat behind a Menu button, even on desktop | Four sections and one action are always visible; the menu holds the rest |
| No page explained the expertise on its own | New `/expertise/`, tied to the scope recorded in each case study |
| Boxed panels, filled cards and solid buttons made pages look like software | Ruled lists, hairlines and underlined links; solid buttons only for real form actions |
| The browser icon was a gold and navy 3D mark that matched nothing on the site | A "D." in the headline typeface |
| The homepage fell apart if no client site was published | Found by the fixture tests and fixed |

## Still open
See [PRODUCTION_HANDOVER.md](PRODUCTION_HANDOVER.md) for items only Damola can settle and [ASSET_MANIFEST.md](ASSET_MANIFEST.md) for missing photographs.
