/** The first paragraph under a heading of an MDX body, e.g. "The brief". */
export function firstParagraph(body: string, heading: string): string | undefined {
  const after = body.split(new RegExp(`^## ${heading}\\s*$`, "m"))[1];
  return after?.trim().split(/\n\s*\n/)[0]?.replace(/\s+/g, " ") || undefined;
}

/** Reading time at about 230 words a minute, never less than a minute. */
export function readingMinutes(body: string) {
  return Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 230));
}
