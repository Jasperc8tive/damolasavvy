# Decisions

Decisions made by Damola for the DamolaSavvy platform. Newest first within each date. Change a decision only with Damola's explicit say-so, and record the change here.

Full audit and roadmap: `C:\Jasper\DamolaSavvy\IMPLEMENTATION_PLAN.md` (outside this repo).

## 2026-12-26

| ID | Decision |
|---|---|
| D28 | **Project pages show the website page by page.** Damola asked for the layout of fourthcanvas.co/work/foodlama, with screens of real pages such as a product page (26 December 2026). Each project page opens on the client's own colour, name and recording, then role, scope and brief, then nine screens of the live website with the approach among them, the client's words and the next project. "Project details" gathers the facts and the whole story from anywhere on the page. The colours are read from each client's website and live in `styles/ds/tokens.css`; they are used on project pages only, so D17 still sets the look everywhere else. Restination Apartments and Zyonel Academy have no website recorded, so their pages have the same layout without screens. |
| D27 | **Damola developed the client websites, and "My role" says so.** Website development is now in the role and scope of Interior Specifics, RJ4 MedSpa, Skirttique and Total Blinds Concept; the other four websites already said it. Restination Apartments and Zyonel Academy are unchanged: their recorded work is content, search and marketing. |

## 2026-12-24

| ID | Decision |
|---|---|
| D13 | *Superseded by D17.* **New brand: Kola wine.** Deep wine `#3B0E1E` on a pale shell, with brass as the accent, and Bodoni Moda for headlines. It replaces forest green and Newsreader from Board 10.20.17; `styles/ds/tokens.css` is now the source for colour, display type, radius and section spacing. Monospaced labels and section numbers are gone; numbers stay only where the order matters. The mark in `app/icon.png` is unchanged and still navy and gold. |
| D14 | **The homepage leads with client work.** The best websites open the page, then how we work together and a clear way to enquire. Essays, frameworks and research stay, lower down and in the menu. |
| D15 | **Logos & Heart may be named and shown.** Damola's role: brand identity, strategy and content, website design and website development. The client agreed. |
| D16 | *Superseded by D17 and D18.* **One length of kola silk.** Damola asked for a modern luxury site led by animation (24 December 2026). The homepage opens on a live silk curtain that parts, as the visitor scrolls, on five client websites and closes on a client's words; every page opens on the same silk, the menu is a full screen of it, and it closes and opens between pages. This replaces the header's Think / Learn / Apply dropdowns (Boards 10.20.17 and 10.20.18). D12 still holds: scrolling itself is never taken over, and there is no marquee, blur-in text or counting number. Visitors who ask for reduced motion, or have no JavaScript or WebGL, get the full page without the movement. |
| D17 | **The look: quiet luxury and intellectual modernism.** From Damola's master redesign directive (24 December 2026). Ink, ivory, limestone, graphite and forest; Newsreader for headlines, Manrope for the rest. The homepage opens on an elevation: eight client homepages, whole and to one scale, standing on the same ground. Movement is restrained and the page is complete without it. This replaces Kola wine, Bodoni Moda and the silk (D13, D16). The headline is the directive's "Designed with intelligence. Built for growth."; "Growth begins with understanding people." closes the section below it. The browser icons are now a "D." in Newsreader. D12 and D14 still hold. |
| D18 | **Four sections in the header.** Work, Expertise, Thinking and About, with one action, "Start a conversation". `/expertise/` is new, and shows only projects whose recorded scope includes each capability. Think, Learn and Apply stay as pathways, in the menu, the footer and behind "Thinking". |
| D19 | **Five movements added to D17.** Damola approved these (24 December 2026). A client website opens into its case study; large headlines rise line by line; work images open like a shutter; the layers under the homepage are laid one at a time; pointing at one website quiets the others. D12 still holds: no loading screens, custom cursors, marquees, blur-in text or counting numbers, nothing loops for decoration, and scrolling is never taken over. |
| D20 | **The approved essays are published now.** Damola asked for all written content to go on the website (24 December 2026). Six approved essays went live together, ahead of the 7 January 2027 plan (D9). Essays still awaiting approval stay off the site. |
| D21 | **Three more essays and two worksheets are published.** Approved by Damola on 24 December 2026. Worksheets with guidance live at `/resources/`; the editable sheets stay on the Connected Growth Framework page. |
| D22 | **The Value Translation Ladder follows the essay.** Feature, Function, Circumstance and Meaning, with "Evidence and limitations" as a fifth field (24 December 2026). It replaces Product feature, Functional benefit, and Customer outcome and meaning. |
| D23 | **Three more essays, and the first three insights.** Approved by Damola on 24 December 2026. The insights open the Knowledge Library at `/insights/`, which lists every published insight and essay. Its description no longer says "twelve" series, because not all of them have a published piece yet. |
| D24 | **Hub pages lead into published work, and framework examples are real.** Approved by Damola on 24 December 2026, with the essay DS-AL-001. Start Here is a reading path in four parts; Learn, Think and Apply link each idea, question and problem to a published piece (`lib/ds/reading.ts`). Both framework pages use published case studies instead of invented businesses, and claim no results. New essays must be placed in the reading path: a unit test checks. |
| D25 | **The self-assessment uses real projects.** Approved by Damola on 24 December 2026. Seven steps show a published case study and link to it; Performance–Strategy says why it has none. Each step adds one reflection question, which is not answered on the page, recorded or counted. |
| D26 | **Terms: examples that name a business are real.** The sentence saying examples are hypothetical by default was replaced, with Damola's approval, on 24 December 2026. A new example that names a business must come from a published case study. |

## 2026-12-17

| ID | Decision |
|---|---|
| D1 | **Naming.** Brand: DamolaSavvy. Author byline: Damola Savvy. Damola Doyin Felix on About and legal pages. Designation: Brand & Digital Growth Architect. |
| D2 | **Rebuild on this repo** on branch `redesign/damolasavvy-platform`. The current portfolio stays live on `main` until launch; its project content moves to `/work/`. |
| D3 | **Content lives in MDX files in this repo**, with Zod-validated front-matter and a required status (`draft` / `review` / `approved` / `published`). Drafts never reach production, the sitemap or search. A CMS can be reconsidered later. |
| D4 | **Case studies show documented role and scope first.** Outcome figures appear only with the client's written permission. The current "client-supplied, not audited" percentages are not carried over. |
| D5 | **Testimonial consent is held** for the four quotes in `content/testimonials.ts`. Joy Omooba is correctly credited for Total Blinds Concept, Interior Specifics and Skirttique. |
| D6 | **Newsletter: Mailchimp**, with real double opt-in, preferences and unsubscribe. Advisory enquiries go by email through the existing Resend setup. |
| D7 | **Domain: stay on `damolasavvy.vercel.app`** for now. Canonicals and the sitemap use that host. |
| D8 | **Raw media is not committed.** `Assets/` screen recordings and root media are untracked and git-ignored; files stay on disk. No history rewrite without separate approval. |
| D9 | **Social-first launch fallback.** Stage 12 content dates stand; the site launches only after passing its release gate. Unfinished pages are never linked. |
| D10 | **Self-assessment URL:** `/tools/digital-alignment-self-assessment/`. It is educational and never presented as the research Digital Disconnect Index. |
| D11 | **Savvy Advisory is the public way to work with Damola.** Jasper Creatives is named on the About page as Damola's company. |
| D12 | **Retired in the new build:** music player, Ask Damola, budget ranges and sales FAQ, smooth-scroll takeover, blur-in text, marquee and count-up metrics. |

## Technical decisions

Made during implementation, within the approved plan. Change them only deliberately.

| ID | Decision | Why |
|---|---|---|
| T1 | **Page URLs end with a slash** (`trailingSlash: true`). `/perspectives` redirects (308) to `/perspectives/`. Files such as `/sitemap.xml` are unaffected. | The Stage 10 route map writes every route with a trailing slash; one canonical form avoids duplicate URLs. |
| T2 | **Only the production deployment is indexable.** Previews and local builds send `noindex` and a `Disallow: /` robots file. | Previews may contain unreleased work. |
| T3 | **Public means published and dated.** An item with `status: published` and a future `publishedAt` stays hidden until a build on or after that date. | Allows scheduling without a CMS. |
