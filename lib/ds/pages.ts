/**
 * Screens of a client website on its project page (decision D28), listed as
 * `pages` in content/work/<slug>.mdx. `wide` fills a row, two of `page` share
 * one, and up to three of `phone` stand together on the client's colour.
 * Images: public/projects/<slug>/pages/<file>-<width>.webp.
 */
export const VIEWS = {
  wide: { widths: [900, 1800], width: 1800, height: 1125, sizes: "100vw" },
  page: { widths: [700, 1400], width: 1400, height: 1575, sizes: "(min-width: 768px) 50vw, 100vw" },
  phone: { widths: [390, 780], width: 780, height: 1600, sizes: "(min-width: 768px) 24vw, 58vw" },
} as const;

export type Screen = { file: string; view: keyof typeof VIEWS; caption: string };

/** Image attributes for one screen. */
export function screenImage(slug: string, { file, view }: Screen) {
  const { widths, ...rest } = VIEWS[view];
  const src = (w: number) => `/projects/${slug}/pages/${file}-${w}.webp`;
  return { src: src(widths[0]), srcSet: widths.map((w) => `${src(w)} ${w}w`).join(", "), ...rest };
}

const PER_ROW = { wide: 1, page: 2, phone: 3 };

/** The screens in rows, keeping their order. */
export function screenRows(screens: Screen[]): Screen[][] {
  const rows: Screen[][] = [];
  for (const screen of screens) {
    const row = rows.at(-1);
    if (row && row[0].view === screen.view && row.length < PER_ROW[screen.view]) row.push(screen);
    else rows.push([screen]);
  }
  return rows;
}
