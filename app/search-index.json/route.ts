import { buildPageWords, buildSearchIndex } from "@/lib/content/search-index";

/** Published-only search index, generated at build time. */
export const dynamic = "force-static";

export function GET() {
  return Response.json({ version: 1, items: buildSearchIndex(), words: buildPageWords() });
}
