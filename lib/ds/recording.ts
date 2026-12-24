/**
 * Responsive sources for a website recording (Board 10.20.18: responsive
 * sources). Recordings are encoded at three widths beside the file named in
 * the entry (`<id>-desktop.mp4`): a phone gets the 720px file, a tablet the
 * 1120px one, so nobody downloads the 1600px file on a small screen. Each
 * width comes as WebM first, then MP4. A file not named `-desktop.mp4` is
 * played as it is.
 */
const VIDEO_WIDTHS = [
  { label: "mobile", media: "(max-width: 639px)" },
  { label: "tablet", media: "(min-width: 640px) and (max-width: 1023px)" },
  { label: "desktop", media: "(min-width: 1024px)" },
] as const;

/** The tall phone recording that some projects have (lib/ds/showcase.ts, FEATURED). */
export const TALL = "(max-width: 767px)";
export function tallSources(src: string): VideoSource[] {
  const base = src.replace(/-desktop\.mp4$/, "-phone");
  return (["webm", "mp4"] as const).map((ext) => ({ src: `${base}.${ext}`, type: `video/${ext}`, media: TALL }));
}

export type VideoSource = { src: string; type: string; media?: string };

/** `half`: the frame is about half the page wide, so large screens take the 1120px file. */
export function videoSources(src: string, { half = false } = {}): VideoSource[] {
  const match = src.match(/^(.*)-desktop\.mp4$/);
  if (!match) {
    return [
      { src: src.replace(/\.mp4$/, ".webm"), type: "video/webm" },
      { src, type: "video/mp4" },
    ];
  }
  const base = match[1];
  return (["webm", "mp4"] as const).flatMap((ext) =>
    VIDEO_WIDTHS.map(({ label, media }) => ({
      src: `${base}-${half && label === "desktop" ? "tablet" : label}.${ext}`,
      type: `video/${ext}`,
      media,
    })),
  );
}
