# DamolaSavvy

The website of **DamolaSavvy**, the knowledge platform of Damola Savvy (Damola Doyin Felix), Brand & Digital Growth Architect.

> **Status (December 2026):** in transition. `main` serves the current portfolio at https://damolasavvy.vercel.app. The DamolaSavvy platform is being built on `redesign/damolasavvy-platform` in approved phases. See `DECISIONS.md` and `CLAUDE.md`.

## Stack
- Next.js 15 (App Router) · React 19 · TypeScript
- Tailwind CSS 3 with CSS custom-property design tokens
- Fonts: Newsreader, Manrope, IBM Plex Mono, self-hosted via `next/font` (platform); General Sans (current portfolio)
- Resend for the current enquiry form (`/api/enquiry`)
- Playwright + axe-core for end-to-end and accessibility tests
- Hosted on Vercel

## Structure
```text
app/
  layout.tsx            minimal root layout (html/body only)
  (portfolio)/          current live portfolio homepage, its layout and chrome
  (platform)/           DamolaSavvy platform: layout, header, footer, routes
    design-system/      component catalogue (not available in production)
  api/enquiry/          current enquiry endpoint (Resend)
components/
  ds/                   DamolaSavvy design-system components (Board 10.20.17)
  chrome, sections, ui  current portfolio components
content/                current portfolio content (typed TS)
lib/ds/                 platform navigation and editorial taxonomy
styles/ds/              platform tokens and component styles
tests/e2e/              Playwright + axe tests
```

## Getting started
```bash
npm install
npm run dev          # http://localhost:3000  (portfolio at /, catalogue at /design-system)
npm run typecheck
npm run lint
npm run build
npm run build:fixtures  # test-content build in .next-fixtures
npm run test:unit    # content rules, no browser
npm run test:e2e     # unit + both builds; uses installed Chrome locally
```

## Environment variables
See `.env.example`. The enquiry form needs `RESEND_API_KEY`, `ENQUIRY_TO_EMAIL` and `ENQUIRY_FROM_EMAIL`.

## Media
Raw screen recordings in `Assets/` and root-level media are kept on disk but not committed (decision D8). Web-ready video lives in `public/videos/`.

## Deployment
Vercel deploys `main` to production and other branches to preview URLs. Nothing is merged to `main` or deployed to production without Damola's approval.
