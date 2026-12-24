# Repository structure
Requested by Damola, 24 December 2026.

| Folder | Holds | State |
|---|---|---|
| `CLAUDE.md` | Instructions for Claude | In place |
| `brand/` | Brand knowledge, Stages 01–12 | In place, git-ignored |
| `references/` | Redesign directive, design references, moodboards | In place, git-ignored; directive still to come |
| `docs/` | Notes about this repository | In place |
| `public/` | Files the website serves to everyone | Not yet reorganised, see below |
| Application files | `app/`, `components/`, `content/`, `lib/`, `styles/`, `tests/` | Stay at the root, where Next.js and the tooling expect them |

## Planned layout of `public/`
Not started. The paths are used by pages, styles, content and tests that hold uncommitted redesign work.

| Now | Planned |
|---|---|
| `images/damola-doyin-felix.webp` | `portraits/` |
| `videos/projects/<project>/` | `projects/<project>/` |
| `logos/` (client logos) | `projects/logos/` |
| `images/silk*.webp`, `logo-mark.png` | `brand-assets/` |
| None yet | `photography/` |
| `icon-192.png`, `icon-512.png` | Stay: standard locations for app icons |

Everything in `public/` can be opened by anyone once deployed. Never put drafts, client files or computer-generated portraits there.
