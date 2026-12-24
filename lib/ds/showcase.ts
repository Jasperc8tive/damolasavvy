/**
 * The websites in the animated showcase on /work/, in display order. Chosen by
 * Damola on 23 December 2026; Logos & Heart added on 24 December. Any other published case study is listed under
 * "More selected work" on the same page.
 *
 * `field` groups the exact industries in content/work/ so the filter has
 * useful sizes; the industry itself is still shown with each project.
 * `trim` marks a recording made in a browser window, whose scrollbar shows.
 */
export const SHOWCASE_FIELDS = {
  interiors: "Interiors and workspaces",
  retail: "Shops and fashion",
  wellness: "Beauty and wellness",
  education: "Education",
  arts: "Arts and events",
} as const;

export type ShowcaseField = keyof typeof SHOWCASE_FIELDS;

/** The showcase order, then anything that is not in it. */
export function byShowcase<T extends { slug: string }>(entries: T[]): T[] {
  const at = (e: T) => {
    const i = SHOWCASE.findIndex((s) => s.slug === e.slug);
    return i < 0 ? SHOWCASE.length : i;
  };
  return [...entries].sort((a, b) => at(a) - at(b));
}

export const SHOWCASE: { slug: string; field: ShowcaseField; trim?: true }[] = [
  { slug: "rj4", field: "retail" },
  { slug: "rj4-medspa", field: "wellness", trim: true },
  { slug: "skirttique", field: "retail" },
  { slug: "campusshelf", field: "education", trim: true },
  { slug: "interior-specifics", field: "interiors" },
  { slug: "total-blinds", field: "interiors" },
  { slug: "offisdesign", field: "interiors" },
  { slug: "logos-and-heart", field: "arts" },
];

/**
 * The websites that play on the homepage, in order, and how each is framed:
 * `full` across the page, `wide` beside its words, `tall` from the phone
 * recording. Each has a tall recording beside its desktop one:
 * <slug>-phone.webm, .mp4 and .webp.
 */
export const FEATURED: { slug: string; frame: "full" | "wide" | "tall" }[] = [
  { slug: "interior-specifics", frame: "full" },
  { slug: "skirttique", frame: "tall" },
  { slug: "rj4", frame: "wide" },
  { slug: "logos-and-heart", frame: "tall" },
  { slug: "total-blinds", frame: "wide" },
];

export const hasTallRecording = (slug: string) => FEATURED.some((f) => f.slug === slug);

/** For `data-trim` on a still or recording. */
export const trimmed = (slug: string) => (SHOWCASE.find((s) => s.slug === slug)?.trim ? "" : undefined);
