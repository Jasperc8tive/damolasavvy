# Asset manifest

The site is complete without these. Nothing on it is a placeholder. Each item below would improve a specific place.

## Wanted
| Priority | Subject | Placement | Ratio | Minimum size | Notes |
|---|---|---|---|---|---|
| 1 | Damola at work: at a desk, sketching or reviewing a site | About, opening | 4:5 | 1600 × 2000 | Natural light, plain background, muted clothes |
| 2 | Damola, wide, with empty space on one side | Homepage, author section | 3:2 | 2400 × 1600 | Looking away from the camera is fine |
| 3 | Damola with a client or in a workshop | Advisory | 3:2 | 2400 × 1600 | Written consent from everyone shown |
| 4 | Finished client spaces (a showroom, a studio) | Case studies | 3:2 or 4:5 | 2000 on the long side | The client's own photographs, with permission |
| 5 | Notebooks, drawings, printed plans from real projects | Think and frameworks | 4:5 | 1600 × 2000 | No confidential material |

Send originals. They will be resized and saved as WebP into `public/photography/`, where anyone can open them once the site is live.

Not wanted: stock photographs, computer-generated people, and mock-ups of laptops or phones.

## In use
| Files | Source |
|---|---|
| `public/portraits/damola-doyin-felix.webp` | Damola's own photograph |
| `public/projects/<slug>/` recordings and posters | Recorded from the live client websites |
| `public/projects/<slug>/<slug>-elevation-{160,320,720}.webp` | Whole homepages captured on 24 December 2026. For Interior Specifics, repeated scroll scenes were left out |
| `public/projects/<slug>/pages/` | Screens of the live client websites, captured on 26 December 2026 |
| `public/projects/logos/` | Client logos |
| `app/icon.png`, `app/apple-icon.png`, `public/icon-*.png` | "D." drawn from Newsreader |
| `public/brand-assets/logo-mark.png` | The earlier gold mark. Kept, not used on the site |

When a client's homepage changes, capture it again and update its height in `lib/ds/elevation.ts`.
