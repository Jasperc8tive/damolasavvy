/**
 * The client homepages in the elevation that opens the homepage (decision
 * D17), shortest first so the row climbs from left to right. `height` is the
 * captured page in pixels at 1440 wide, so every site stands at one scale.
 * Images: public/projects/<slug>/<slug>-elevation-{160,320,720}.webp, captured
 * from the live sites on 24 December 2026. Where a site holds one scene still
 * while the page scrolls, that scene was captured once and its repeats left
 * out. `small` sites are kept on phones; all are listed further down the page.
 */
export const ELEVATION_WIDTH = 1440;

export const ELEVATION: { slug: string; height: number; small?: true }[] = [
  { slug: "rj4-medspa", height: 1732 },
  { slug: "skirttique", height: 5277, small: true },
  { slug: "rj4", height: 8412, small: true },
  { slug: "offisdesign", height: 8500 },
  { slug: "campusshelf", height: 9414, small: true },
  { slug: "logos-and-heart", height: 12515, small: true },
  { slug: "total-blinds", height: 15233, small: true },
  { slug: "interior-specifics", height: 16200, small: true },
];

/** Image attributes for one site, or null when it has not been captured. */
export function elevationImage(slug: string) {
  const site = ELEVATION.find((s) => s.slug === slug);
  if (!site) return null;
  const file = (w: number) => `/projects/${slug}/${slug}-elevation-${w}.webp`;
  return {
    src: file(320),
    srcSet: [160, 320, 720].map((w) => `${file(w)} ${w}w`).join(", "),
    width: ELEVATION_WIDTH,
    height: site.height,
  };
}
