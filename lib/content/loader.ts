/**
 * Content loader with publication gating (decision D3).
 *
 * Reads MDX files from `content/<type>/<slug>.mdx`, validates front-matter
 * with the Zod schemas and enforces the publishing rules:
 *
 * - Public = status "published" AND publishedAt on or before the build date.
 *   Everything else (draft, review, approved, scheduled) is not public.
 * - The sitemap, search index, archives and production pages use public
 *   items only. Non-public items are shown only by `next dev` on a local
 *   machine, under a visible "not published" banner.
 * - An empty archive is never rendered (see `publicSeries`).
 *
 * Runs at build time on the server. Never import it into a client component.
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { z } from "zod";
import {
  advisorySchema,
  caseStudySchema,
  conversationSchema,
  frameworkSchema,
  pageSchema,
  programmeSchema,
  publicationSchema,
  researchSchema,
  resourceSchema,
  toolSchema,
} from "./schemas";
import { SERIES, seriesById, type SeriesEntry } from "@/lib/ds/taxonomy";

export const CONTENT_TYPES = {
  perspectives: { dir: "perspectives", schema: publicationSchema, route: "/perspectives" },
  insights: { dir: "insights", schema: publicationSchema, route: "/insights" },
  research: { dir: "research", schema: researchSchema, route: "/research/publications" },
  work: { dir: "work", schema: caseStudySchema, route: "/work" },
  resources: { dir: "resources", schema: resourceSchema, route: "/resources" },
  conversations: { dir: "conversations", schema: conversationSchema, route: "/conversations" },
  frameworks: { dir: "frameworks", schema: frameworkSchema, route: "/frameworks" },
  tools: { dir: "tools", schema: toolSchema, route: "/tools" },
  advisory: { dir: "advisory", schema: advisorySchema, route: "" },
  programme: { dir: "programme", schema: programmeSchema, route: "/research" },
  pages: { dir: "pages", schema: pageSchema, route: "" },
} as const;

export type ContentType = keyof typeof CONTENT_TYPES;
export type DataOf<T extends ContentType> = z.infer<(typeof CONTENT_TYPES)[T]["schema"]>;

export type Entry<T extends ContentType = ContentType> = {
  type: T;
  slug: string;
  /** Canonical path with trailing slash. */
  href: string;
  data: DataOf<T>;
  /** MDX body without front-matter. */
  body: string;
  /** Repository-relative path, for error messages. */
  file: string;
  isPublic: boolean;
};

export type LoadOptions = {
  /** Content root. Defaults to CONTENT_ROOT or ./content. */
  root?: string;
  /** Build date used for scheduled publishing. Defaults to today. */
  now?: Date;
};

/** The theory belongs to the research section (Stage 10 URL map, knowledge/10.md). */
const FRAMEWORK_ROUTES: Record<string, string> = {
  "digital-disconnect": "/research/digital-disconnect/",
  "connected-growth": "/frameworks/connected-growth/",
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RESERVED_INSIGHT_SLUGS = ["series", "topics"];

export function contentRoot(opts: LoadOptions = {}): string {
  return path.resolve(process.cwd(), opts.root ?? process.env.CONTENT_ROOT ?? "content");
}

/**
 * Non-public items may be rendered only by the local dev server. Production
 * builds, previews and tests never include them.
 */
export function showUnpublished(): boolean {
  return process.env.NODE_ENV === "development" && !process.env.VERCEL_ENV;
}

const today = (now?: Date) => (now ?? new Date()).toISOString().slice(0, 10);

function hrefFor(type: ContentType, slug: string): string {
  if (type === "frameworks" && FRAMEWORK_ROUTES[slug]) return FRAMEWORK_ROUTES[slug];
  if (type === "programme" && slug === "overview") return "/research/";
  const base = CONTENT_TYPES[type].route;
  return `${base}/${slug}/`;
}

const cache = new Map<string, Entry[]>();

/** Read and validate one type's files. Collects errors instead of throwing. */
function readType<T extends ContentType>(type: T, opts: LoadOptions): { entries: Entry<T>[]; errors: string[] } {
  const dir = path.join(contentRoot(opts), CONTENT_TYPES[type].dir);
  const errors: string[] = [];
  const entries: Entry<T>[] = [];
  if (!fs.existsSync(dir)) return { entries, errors };

  for (const name of fs.readdirSync(dir).sort()) {
    if (!name.endsWith(".mdx")) continue;
    const file = path.relative(process.cwd(), path.join(dir, name)).replaceAll("\\", "/");
    const slug = name.slice(0, -4);
    if (!SLUG.test(slug)) {
      errors.push(`${file}: file name must be a lowercase-hyphenated slug`);
      continue;
    }
    if (type === "insights" && RESERVED_INSIGHT_SLUGS.includes(slug)) {
      errors.push(`${file}: "${slug}" is reserved for /insights/${slug}/ archives`);
      continue;
    }
    const { data, content } = matter(fs.readFileSync(path.join(dir, name), "utf8"));
    const parsed = CONTENT_TYPES[type].schema.safeParse(data);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) errors.push(`${file}: ${issue.path.join(".") || "(root)"}: ${issue.message}`);
      continue;
    }
    const d = parsed.data as DataOf<T> & { status: string; publishedAt?: string };
    entries.push({
      type,
      slug,
      href: hrefFor(type, slug),
      data: d,
      body: content,
      file,
      isPublic: d.status === "published" && !!d.publishedAt && d.publishedAt <= today(opts.now),
    });
  }
  return { entries, errors };
}

/** Every valid entry of a type, public or not. Throws on invalid content. */
export function loadAll<T extends ContentType>(type: T, opts: LoadOptions = {}): Entry<T>[] {
  const key = `${contentRoot(opts)}|${type}|${today(opts.now)}`;
  const useCache = process.env.NODE_ENV === "production";
  if (useCache && cache.has(key)) return cache.get(key) as Entry<T>[];

  const { entries, errors } = readType(type, opts);

  // Ids must be unique; perspectives and insights share one id space.
  const sibling: ContentType | null = type === "perspectives" ? "insights" : type === "insights" ? "perspectives" : null;
  const all: Entry[] = [...entries, ...(sibling ? readType(sibling, opts).entries : [])];
  const seen = new Map<string, string>();
  for (const e of all) {
    const id = (e.data as { id?: string }).id;
    if (!id) continue;
    const other = seen.get(id);
    if (other && other !== e.file) errors.push(`${e.file}: id ${id} is also used by ${other}`);
    seen.set(id, e.file);
  }

  if (errors.length) throw new Error(`Invalid content:\n  ${errors.join("\n  ")}`);

  entries.sort((a, b) => {
    const da = (a.data as { publishedAt?: string }).publishedAt ?? "";
    const db = (b.data as { publishedAt?: string }).publishedAt ?? "";
    return db.localeCompare(da) || a.slug.localeCompare(b.slug);
  });
  if (useCache) cache.set(key, entries);
  return entries;
}

/** Public entries only: the set used by sitemap, search and production. */
export function getPublic<T extends ContentType>(type: T, opts: LoadOptions = {}): Entry<T>[] {
  return loadAll(type, opts).filter((e) => e.isPublic);
}

/** Entries a page route may render: public, plus drafts in local dev only. */
export function getRenderable<T extends ContentType>(type: T, opts: LoadOptions = {}): Entry<T>[] {
  return showUnpublished() ? loadAll(type, opts) : getPublic(type, opts);
}

export function getRenderableBySlug<T extends ContentType>(type: T, slug: string, opts: LoadOptions = {}) {
  return getRenderable(type, opts).find((e) => e.slug === slug);
}

/** Reading order for essays and insights published on the same day (Stage 11 calendar order). */
const READING_ORDER = ["DS-SP-001", "DS-PS-001", "DS-BW-001", "DS-DD-001", "DS-HP-001", "DS-VI-001", "DS-MB-001", "DS-CI-001", "DS-SP-002", "DS-CD-001", "DS-AL-001", "DS-SP-004", "DS-SP-005", "DS-HP-002", "DS-HP-003", "DS-MB-002"];

/** Newest first; essays from the same day keep the reading order. */
export function byNewest(a: Entry<"perspectives" | "insights">, b: Entry<"perspectives" | "insights">): number {
  const place = (e: Entry<"perspectives" | "insights">) => (READING_ORDER.indexOf(e.data.id) + 1 || READING_ORDER.length + 1);
  return (b.data.publishedAt ?? "").localeCompare(a.data.publishedAt ?? "") || place(a) - place(b);
}

/** Perspectives and insights together, newest first. */
export function getPublicPublications(opts: LoadOptions = {}) {
  return [...getPublic("perspectives", opts), ...getPublic("insights", opts)].sort(byNewest);
}

/** One essay or insight a page may link to, by slug. */
export function publicationBySlug(slug: string) {
  return getRenderableBySlug("perspectives", slug) ?? getRenderableBySlug("insights", slug);
}

/** Territory and collection, falling back to the series registry. */
export function classification(e: Entry<"perspectives" | "insights">) {
  const series = seriesById(e.data.series) as SeriesEntry;
  return {
    series,
    territory: e.data.territory ?? series.territory,
    collection: e.data.collection ?? series.collection,
  };
}

function withItems(items: Entry<"perspectives" | "insights">[]) {
  return SERIES.filter((s) => items.some((e) => e.data.series === s.id)).map((s) => ({
    ...s,
    href: `/insights/series/${s.slug}/`,
    items: items.filter((e) => e.data.series === s.id),
  }));
}

/**
 * Series with at least one public item. A series archive renders only for
 * these ("no empty public archive" rule).
 */
export function publicSeries(opts: LoadOptions = {}) {
  return withItems(getPublicPublications(opts));
}

/** Series a route may render: public ones, plus draft-only series in local dev. */
export function renderableSeries(opts: LoadOptions = {}) {
  return showUnpublished()
    ? withItems([...loadAll("perspectives", opts), ...loadAll("insights", opts)])
    : publicSeries(opts);
}
