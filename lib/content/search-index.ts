/**
 * Build-time search index (Stage 10: keyword, series, territory, format,
 * collection; approved public index only). Built from public entries only,
 * so drafts can never be found. Served as static JSON at /search-index.json.
 */
import { classification, getPublic, getPublicPublications, type LoadOptions } from "./loader";

export type SearchRecord = {
  id: string;
  title: string;
  description: string;
  href: string;
  series: string;
  seriesTitle: string;
  territory: string;
  collection: string;
  format: string;
  evidence: string;
  publishedAt: string;
};

export function buildSearchIndex(opts: LoadOptions = {}): SearchRecord[] {
  return getPublicPublications(opts).map((e) => {
    const c = classification(e);
    return {
      id: e.data.id,
      title: e.data.title,
      description: e.data.description,
      href: e.href,
      series: c.series.id,
      seriesTitle: c.series.title,
      territory: c.territory,
      collection: c.collection,
      format: e.data.format,
      evidence: e.data.evidence,
      publishedAt: e.data.publishedAt ?? "",
    };
  });
}

/** One entry on the search page: a live page or a worksheet on one. */
export type PageRecord = { title: string; description: string; href: string; kind: string };

/** Pages built in code. Descriptions follow each page's own introduction. */
const page = (href: string, title: string, description: string): PageRecord => ({ kind: "Page", href, title, description });
const CODE_PAGES: PageRecord[] = [
  page("/think/", "Think", "Questions and developing research about people, brands and business growth."),
  page("/learn/", "Learn", "Understand customers, communicate value and make more intentional digital decisions."),
  page("/apply/", "Apply", "Educational tools, selected work and opportunities for professional collaboration."),
  page("/start-here/", "Start here", "Begin with the foundations, connect the disciplines, then apply the principles."),
  page("/expertise/", "Expertise", "Website architecture, brand and strategic thinking, search and digital growth, and consumer and conversion intelligence."),
  page("/about/", "About Damola", "The person, the professional practice and the thinking behind DamolaSavvy."),
  page("/contact/", "Contact", "How to reach Damola about DamolaSavvy, a research question or your digital strategy."),
  page("/perspectives/", "The Savvy Perspective", "Original essays on people, brands and business growth."),
  page("/insights/", "Knowledge Library", "Every published piece, by series and subject."),
  page("/frameworks/", "Intellectual frameworks", "The Digital Disconnect Theory and the Connected Growth Framework."),
  page("/resources/", "Resources", "Worksheets with guidance and worked examples."),
  page("/work/", "Selected Work", "Projects across industries, framed around customer understanding and digital experience."),
];

type Searchable = PageRecord & { text: string };

/** Front-matter that is about the file, not words on the page. */
const NOT_ON_PAGE = ["status", "publishedAt", "updatedAt", "kind"];

/** Every string inside a value, joined. */
function strings(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object")
    return Object.entries(value)
      .filter(([key]) => !NOT_ON_PAGE.includes(key))
      .map(([, v]) => strings(v))
      .join(" ");
  return "";
}

function pages(opts: LoadOptions): Searchable[] {
  const work = getPublic("work", opts);
  const frameworks = getPublic("frameworks", opts);
  const has: Record<string, boolean> = {
    "/perspectives/": getPublic("perspectives", opts).length > 0,
    "/insights/": getPublic("insights", opts).length > 0,
    "/frameworks/": frameworks.length > 0,
    "/work/": work.length > 0,
    "/resources/": getPublic("resources", opts).length > 0,
  };
  const entry = (
    kind: string,
    e: { href: string; data: { title: string; description: string }; body: string },
    text = "",
  ): Searchable => ({
    kind,
    href: e.href,
    title: e.data.title,
    description: e.data.description,
    text: `${text} ${e.body}`,
  });

  return [
    ...getPublicPublications(opts).map((e) => entry(e.data.format, e)),
    ...frameworks.map((e) => entry("Framework", e, strings(e.data))),
    ...getPublic("tools", opts).map((e) => entry("Tool", e, strings(e.data))),
    ...frameworks.flatMap((e) =>
      e.data.kind === "methodology"
        ? e.data.tools.items.map((t) => ({
            kind: "Worksheet",
            href: `${e.href}#tools`,
            title: t.name,
            description: t.fields.join(" · "),
            text: t.operation,
          }))
        : [],
    ),
    ...getPublic("resources", opts).map((e) => entry("Worksheet guide", e)),
    ...getPublic("programme", opts).map((e) => entry("Research", e, strings(e.data))),
    ...getPublic("advisory", opts).map((e) => entry("Advisory", e, strings(e.data))),
    // Named fields only: a case study also records where its permissions came from.
    ...work.map((e) => entry("Case study", e, [e.data.client, e.data.industry, e.data.role, ...e.data.scope].join(" "))),
    ...CODE_PAGES.filter((p) => has[p.href] !== false).map((p) => ({ ...p, text: "" })),
    ...getPublic("pages", opts).map((e) => entry("Policy", e)),
  ];
}

/** What the search page lists. Public content only. */
export function buildPageIndex(opts: LoadOptions = {}): PageRecord[] {
  return pages(opts).map(({ title, description, href, kind }) => ({ title, description, href, kind }));
}

/**
 * The distinct words on each page, in the same order as buildPageIndex. The
 * search page fetches them when someone starts to search, so a word deep in
 * a page still finds it.
 */
export function buildPageWords(opts: LoadOptions = {}): string[] {
  return pages(opts).map((p) =>
    [...new Set(p.text.toLowerCase().replace(/’/g, "'").match(/[\p{L}\p{N}][\p{L}\p{N}']{2,}/gu) ?? [])].join(" "),
  );
}
