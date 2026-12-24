# DamolaSavvy

The website of **DamolaSavvy**, the knowledge platform of Damola Savvy (Damola Doyin Felix), Brand & Digital Growth Architect.

> **Status (24 December 2026):** the platform is live from `main` at https://damolasavvy.vercel.app. The redesign (decisions D17 and D18) is on `redesign/kola-silk`, waiting for Damola's approval. See `DECISIONS.md`, `CLAUDE.md` and `docs/PRODUCTION_HANDOVER.md`.

## Stack
- Next.js 15 (App Router) · React 19 · TypeScript
- Tailwind CSS 3 with CSS custom-property design tokens
- Fonts: Newsreader and Manrope, self-hosted via `next/font`
- Resend behind `/api/enquiry/`, used by the Savvy Advisory form
- Playwright + axe-core for end-to-end and accessibility tests
- Hosted on Vercel

## Structure
```text
app/
  layout.tsx            platform frame: fonts, header, footer, site structured data
  (platform)/           homepage, expertise, about, start-here, contact, policy pages, work,
                        perspectives, insights, design-system (not in production)
  api/enquiry/          Savvy Advisory enquiry endpoint (Resend)
components/
  ds/                   design-system components (Board 10.20.17)
  content/              publication, case-study and standalone-page templates
  site/                 blocks for the launch pages
content/                MDX content, validated at build time (see content/README.md)
lib/content, lib/seo    content loader and schemas; metadata, JSON-LD, sitemap
lib/ds/                 navigation, editorial taxonomy, live routes
styles/ds/              platform tokens and component styles
tests/                  unit, e2e (real build) and e2e-fixtures (fixture build)
public/                 portraits, projects, photography, brand-assets
docs/                   audit, art direction, structure, design system, assets, handover
brand/, references/     brand knowledge and design references; kept on this computer only
```

## Getting started
```bash
npm install
npm run dev          # http://localhost:3000  (drafts visible under a "Not published" banner)
npm run typecheck
npm run lint
npm run build
npm run build:fixtures  # test-content build in .next-fixtures
npm run test:unit    # content rules, no browser
npm run test:e2e     # unit + both builds; uses installed Chrome locally
```

## Environment variables
See `.env.example`. The Savvy Advisory form appears only in builds that have `RESEND_API_KEY` and a Privacy notice with the "Advisory enquiries" section (approved wording in `content/pending/`); otherwise the page offers the email address instead. Redeploy after adding or removing the key.

Until a domain is verified in Resend, its shared sender delivers only to the address the Resend account is registered with, so that must be the address that receives enquiries.

For a lasting rate limit, add a Vercel Firewall rule: Request Path equals `/api/enquiry/`, rate limit by IP address, fixed window.

## Media
Raw screen recordings in `Assets/` and root-level media are kept on disk but not committed (decision D8). Web-ready video lives in `public/projects/`.

## Deployment
Vercel deploys `main` to production and other branches to preview URLs. Nothing is merged to `main` or deployed to production without Damola's approval.
