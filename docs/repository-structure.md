# Repository structure
Requested by Damola, 24 December 2026.

| Folder | Holds | State |
|---|---|---|
| `CLAUDE.md` | Instructions for Claude | In place |
| `brand/` | Brand knowledge, Stages 01–12 | In place, git-ignored |
| `references/` | Redesign directive, design references, moodboards | In place, git-ignored |
| `docs/` | Audit, art direction, information architecture, design system, asset manifest, production handover | In place |
| `public/` | Files the website serves to everyone | In place, see below |
| Application files | `app/`, `components/`, `content/`, `lib/`, `styles/`, `tests/` | Stay at the root, where Next.js and the tooling expect them |

## Layout of `public/`
| Folder | Holds |
|---|---|
| `portraits/` | Damola's own photograph |
| `projects/<project>/` | Website recordings, posters and whole-homepage captures, one folder per project |
| `projects/logos/` | Client logos |
| `photography/` | Real photographs. Empty for now |
| `brand-assets/` | The earlier logo mark |
| `icon-192.png`, `icon-512.png` | App icons, kept at the root where browsers expect them |
| `hairline/` | The line-figure demo built by `design/hairline/embed.mjs` |

Old addresses for the portrait, recordings and logos redirect to the new ones (`next.config.mjs`).

Everything in `public/` can be opened by anyone once deployed. Never put drafts, client files or computer-generated portraits there.
