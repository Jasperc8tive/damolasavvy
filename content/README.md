# Content

MDX files with validated front-matter (decision D3). Schemas: `lib/content/schemas.ts`.

| Folder | Route | Schema |
|---|---|---|
| `perspectives/` | `/perspectives/<slug>/` | publication |
| `insights/` | `/insights/<slug>/` | publication |
| `research/` | `/research/publications/<slug>/` (Phase 6) | research |
| `work/` | `/work/<slug>/` (Phase 3) | case study |
| `resources/` | `/resources/` and `/resources/<slug>/` (worksheets with guidance) | resource |
| `conversations/` | `/conversations/<slug>/` (Phase 7) | conversation |
| `frameworks/` | `/research/digital-disconnect/`, `/frameworks/connected-growth/` | framework (all copy is front-matter) |
| `tools/` | `/tools/<slug>/` (the self-assessment) | tool (all copy is front-matter) |
| `programme/` | `/research/` (`overview.mdx`) and `/research/<slug>/` (studies) | programme (all copy is front-matter; planned work only, no findings) |
| `advisory/` | `/advisory/` (Savvy Advisory) | advisory (all copy is front-matter) |
| `pages/` | standalone pages (Phase 3) | page |
| `registry/series.json` | the 12 series | — |

## Publishing rules

- The file name is the URL slug (lowercase, hyphenated).
- `status`: `draft` → `review` → `approved` → `published`.
- An item is public only when `status: published` **and** `publishedAt` is today or earlier. A future date schedules it for the next build after that date.
- Non-public items never appear in production pages, the sitemap or the search index. `npm run dev` shows them locally under a "Not published" banner.
- Case-study outcomes need recorded written permission (`permission.outcomes`, `grantedOn`, `source`), per decision D4. Testimonials need `permission.testimonial` and consent (D5).
- A series archive exists only when the series has at least one public item.
- `perspectives/draft-gate-check.mdx` is a test entry. Leave it in draft.

## Pending policy text
`content/pending/` holds approved policy wording for features that are not live yet (Advisory form, newsletter). The site never loads it. Move each part into its page when the feature launches.
