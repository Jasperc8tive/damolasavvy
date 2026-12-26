# Design system

Source: `styles/ds/tokens.css`. A live catalogue is at `/design-system/` on a development or preview build. Components are in `components/ds/`.

## Colour
| Token | Name | Value | Use |
|---|---|---|---|
| `--ds-ink` | Architectural Ink | `#141414` | Text, grounds, footer |
| `--ds-ivory` | Warm Ivory | `#F5F3EE` | Page |
| `--ds-limestone` | Limestone | `#D9D7D2` | Quiet sections, text on ink |
| `--ds-graphite` | Graphite | `#74736E` | Lines and large type only |
| `--ds-graphite-deep` | Deep graphite | `#53524E` | Small secondary text |
| `--ds-forest` | Deep Forest | `#34463E` | Focus, marks, one section at a time |
| `--ds-white` | White | `#FFFFFF` | Reserved for photographs, not used in the interface |

Contrast, measured: ink on ivory 16.6, deep graphite on ivory 7.1, deep graphite on limestone 5.4, limestone on ink 12.8, forest on ivory 9.1. Graphite on ivory is 4.3, which is why it is not used for small text. Forest cannot be seen on ink, so `--ds-mark-on-dark` is used there.

`--ds-client` is the ground of a project page: the client's own colour, set by `data-client` in `tokens.css` and ink when there is none. Text on it is ivory or limestone, and a new colour must keep limestone at 4.5:1 or more.

Use the role tokens (`--ds-text`, `--ds-muted`, `--ds-heading`, `--ds-border`, `--ds-action`) in components. No colour values outside `tokens.css`.

## Type
- **Newsreader**, weight 300, roman: headlines, names, large figures. Close tracking at large sizes.
- **Manrope**: everything else.
- Emphasis inside a headline is a quieter colour, never italics.
- Labels are sentence case. Numbers appear only where the order matters.

Sizes come from `--ds-display-size`, `--ds-h1` to `--ds-h3`, `--ds-reading-size`, `--ds-ui-size` and `--ds-meta-size`.

## Layout
12 columns, 8 below 1024px, 4 below 640px. Content is at most 1320px wide and reading text 720px. Section spacing is `--ds-section`. Corners are square.

## Actions
| Pattern | Use |
|---|---|
| `Cta` (`components/site/Editorial.tsx`) | Words on a line with an arrow. The way to move between pages |
| `Button` with `href` | The same idea inside the design-system components |
| `Button` without `href` | Solid or outlined. Real actions only: send, continue, open |
| Filter | Plain words, the chosen one underlined, `aria-pressed` |

Targets are at least 44px high. Focus is a visible outline and is never removed.

## Patterns
| Pattern | Class | Where |
|---|---|---|
| Elevation | `.ds-elev` | Homepage |
| Exhibit | `.ds-exhibit` | Homepage work |
| Screens | `.ds-case-screens` | Project pages |
| Ledger | `.ds-ledger` | Lists of projects |
| Tile | `.ds-tile` | Ruled columns |
| Accordion | `.ds-accordion` | Native `details`, works without scripts |

Sections after the first are drawn only as they come near the screen (`content-visibility`). Tests that need the whole page drawn use `tests/helpers/axe.ts`.
