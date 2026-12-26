# Production handover

State on 24 December 2026. The redesign went live on this date, merged to `main` as `636d065`.

## Publishing a change
1. Damola approves.
2. Push a branch. GitHub Actions runs types, lint, both builds and every test. Vercel makes a preview, which search engines are told to ignore.
3. Look at the preview on a phone.
4. Merge to `main`. Vercel deploys it to https://damolasavvy.vercel.app.

To go back, use "Instant Rollback" on the previous deployment in Vercel, then revert the merge. There is no database, so nothing else needs undoing.

## Settings in Vercel
| Name | Needed for | Without it |
|---|---|---|
| `RESEND_API_KEY` | The enquiry form | `/advisory/` shows the email address instead of the form |
| `ENQUIRY_TO_EMAIL` | Where enquiries go | The address in `lib/constants.ts` |
| `ENQUIRY_FROM_EMAIL` | A sender on your own domain | Resend's shared sender, which delivers only to the address the Resend account is registered with |

Redeploy after changing any of them. The form has been tested against a stand-in for Resend, not with a live key. Send one real enquiry after launch.

## Not switched on
| Item | State |
|---|---|
| Newsletter | Decided (Mailchimp, D6), not built. Nothing on the site offers it |
| Perspectives and Knowledge Library | Not linked and return 404 until something is published. The first essay is approved and waits for its date |
| Visitor statistics | None are collected. Adding any means changing the Privacy notice |
| Own domain | The site stays on `damolasavvy.vercel.app` (D7) |
| Lasting rate limit | Add a Vercel Firewall rule for `/api/enquiry/`, as the README describes |

## For Damola to decide or supply
- Photographs: [ASSET_MANIFEST.md](ASSET_MANIFEST.md).
- Written permission for any result figures. None are shown until then (D4).
- An email address on your own domain, if you want one in place of the present address.

## Checks
| Check | Result on 24 December 2026 |
|---|---|
| Types, lint | No errors or warnings |
| Production build | Passes, 43 pages |
| Unit tests | 35 of 35 |
| Browser tests on the real build | 85 of 85 |
| Browser tests on the fixture build | 68 of 68 |
| Accessibility (axe, WCAG 2.2 A and AA) | No serious or critical issues on the pages tested, at phone, tablet and desktop widths. Not yet tried by a person using a screen reader |
| Sideways overflow | None from 320 to 1920 pixels wide |
| Main content on a slow phone connection (1.6 Mbps) | 1.0 to 1.4 seconds in a local simulation, 1.4 to 1.8 seconds on the live site; layout shift under 0.01 |

All of these ran in Chrome on Windows. Safari and Firefox have not been tried.

## Looking after it
- Content: `content/README.md`. Design: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). Decisions: `DECISIONS.md`.
- A new client website needs a case study in `content/work/`, a recording, and, for the homepage opening, captures and a height in `lib/ds/elevation.ts`. For its project page, add screens (`pages` in the MDX) and its colour in `styles/ds/tokens.css`.
- Run `npm run typecheck`, `npm run lint`, `npm run build`, `npm run build:fixtures` and `npm run test:e2e` before merging.
