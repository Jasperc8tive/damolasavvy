import { NOTICING, OPEN_QUESTIONS, READING_PATH, SELF_ASSESSMENT, SUBJECTS } from "@/lib/ds/reading";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { getPublic, loadAll, publicSeries, showUnpublished } from "@/lib/content/loader";
import { caseStudySchema, frameworkSchema, programmeSchema, publicationSchema, type Methodology, type ResearchOverview, type ResearchStudy, type Theory } from "@/lib/content/schemas";
import { buildPageIndex, buildPageWords, buildSearchIndex } from "@/lib/content/search-index";
import { articleLd, breadcrumbLd, personLd } from "@/lib/seo/jsonld";
import { absoluteUrl, canonicalPath } from "@/lib/seo/site";
import { buildSitemap } from "@/lib/seo/sitemap";
import { SERIES } from "@/lib/ds/taxonomy";

/**
 * Phase 2 acceptance (unit level): schemas, the publication gate, scheduled
 * publishing, the no-empty-archive rule, and published-only sitemap and
 * search index. Uses tests/fixtures/content.
 */
const FIXTURES = { root: "tests/fixtures/content", now: new Date("2026-12-17T12:00:00Z") };

const validPublication = {
  id: "DS-SP-123",
  title: "Title",
  description: "Description",
  series: "DS-SP",
  format: "Essay",
  evidence: "Working concept",
  status: "draft",
};

const validCase = {
  title: "Case",
  description: "Description",
  client: "Client",
  industry: "Industry",
  role: "Website development",
  scope: ["Build"],
  verification: "documented",
  status: "draft",
};

test.describe("schemas", () => {
  test("a valid publication parses and gets defaults", () => {
    const r = publicationSchema.parse(validPublication);
    expect(r.author).toBe("Damola Savvy");
    expect(r.sources).toEqual([]);
  });

  test("unknown fields are rejected", () => {
    expect(publicationSchema.safeParse({ ...validPublication, score: 9 }).success).toBe(false);
  });

  test("id must carry its series code", () => {
    const r = publicationSchema.safeParse({ ...validPublication, id: "DS-HP-123" });
    expect(r.success).toBe(false);
  });

  test("published items need a publication date", () => {
    expect(publicationSchema.safeParse({ ...validPublication, status: "published" }).success).toBe(false);
    expect(
      publicationSchema.safeParse({ ...validPublication, status: "published", publishedAt: "2026-01-01" }).success,
    ).toBe(true);
  });

  test("YAML dates are normalised to YYYY-MM-DD", () => {
    const r = publicationSchema.parse({ ...validPublication, publishedAt: new Date("2026-05-04T00:00:00Z") });
    expect(r.publishedAt).toBe("2026-05-04");
  });

  test("unknown series and evidence labels are rejected", () => {
    expect(publicationSchema.safeParse({ ...validPublication, series: "DS-XX", id: "DS-XX-001" }).success).toBe(false);
    expect(publicationSchema.safeParse({ ...validPublication, evidence: "Proven" }).success).toBe(false);
  });

  test("D4: case-study outcomes need recorded written permission", () => {
    const outcome = { metric: "Enquiries", value: "+10%", source: "Client report", limitations: "One quarter" };
    expect(caseStudySchema.safeParse({ ...validCase, outcomes: [outcome] }).success).toBe(false);
    expect(
      caseStudySchema.safeParse({
        ...validCase,
        outcomes: [outcome],
        permission: { outcomes: true, grantedOn: "2026-12-01", source: "Email from client" },
      }).success,
    ).toBe(true);
  });

  test("D5: a testimonial needs permission", () => {
    const testimonial = { quote: "Q", name: "N", consent: { date: "2026-12-01", source: "Email" } };
    expect(caseStudySchema.safeParse({ ...validCase, testimonial }).success).toBe(false);
    expect(
      caseStudySchema.safeParse({ ...validCase, testimonial, permission: { testimonial: true } }).success,
    ).toBe(true);
  });

  test("an unverified case study cannot be published", () => {
    const r = caseStudySchema.safeParse({
      ...validCase,
      verification: "unverified",
      status: "published",
      publishedAt: "2026-01-01",
    });
    expect(r.success).toBe(false);
  });
});

test.describe("reading path", () => {
  test("Start Here places every published essay once", () => {
    const placed = READING_PATH.flatMap((p) => [...p.essays] as string[]);
    expect([...placed].sort()).toEqual(getPublic("perspectives").map((e) => e.slug).sort());
  });

  test("each idea on Learn is the standout quote of its essay", () => {
    for (const s of SUBJECTS) {
      const essay = getPublic("perspectives").find((e) => e.slug === s.essay)!;
      expect(essay.body, s.name).toContain(`> **${s.idea}**`);
    }
  });

  test("hub pages name only published pieces and real worksheets", () => {
    const live = new Set([...getPublic("perspectives"), ...getPublic("insights")].map((e) => e.slug));
    for (const slug of [...OPEN_QUESTIONS.map((x) => x.piece), ...NOTICING.map((x) => x.essay)]) expect(live).toContain(slug);
    const [method] = getPublic("frameworks").filter((e) => e.data.kind === "methodology");
    const tools = method.data.kind === "methodology" ? method.data.tools.items.map((t) => t.name) : [];
    for (const { tool } of [...SUBJECTS, ...NOTICING]) if (tool !== SELF_ASSESSMENT) expect(tools).toContain(tool);
  });
});

test.describe("publication gate", () => {
  test("only published, dated items are public", () => {
    const all = loadAll("perspectives", FIXTURES).map((e) => e.slug).sort();
    expect(all).toEqual(["fixture-draft-essay", "fixture-published-essay", "fixture-scheduled-essay"]);
    expect(getPublic("perspectives", FIXTURES).map((e) => e.slug)).toEqual(["fixture-published-essay"]);
    expect(getPublic("insights", FIXTURES).map((e) => e.slug)).toEqual(["fixture-published-insight"]);
  });

  test("scheduled items become public on their date", () => {
    const later = { ...FIXTURES, now: new Date("2099-01-01T12:00:00Z") };
    expect(getPublic("perspectives", later).map((e) => e.slug).sort()).toEqual([
      "fixture-published-essay",
      "fixture-scheduled-essay",
    ]);
  });

  test("unpublished items are only shown by the local dev server", () => {
    // Playwright does not run with NODE_ENV=development.
    expect(showUnpublished()).toBe(false);
  });

  test("no empty archives: only series with public items", () => {
    expect(publicSeries(FIXTURES).map((s) => s.id)).toEqual(["DS-SP", "DS-PS"]);
    const sp = publicSeries(FIXTURES).find((s) => s.id === "DS-SP")!;
    expect(sp.items.map((e) => e.slug)).toEqual(["fixture-published-essay"]);
  });

  test("the search page lists public entries only, each with its own words", () => {
    const pages = buildPageIndex(FIXTURES);
    const words = buildPageWords(FIXTURES);
    expect(words).toHaveLength(pages.length);
    expect(pages.map((p) => p.title)).toContain("Fixture: published essay");
    expect(`${JSON.stringify(pages)} ${words.join(" ")}`).not.toMatch(/draft|scheduled|sentinel|in review/i);
    expect(words[pages.findIndex((p) => p.title === "Fixture: published essay")]).toContain("published-fixture-body".split("-")[1]);
  });

  test("search index holds public items only", () => {
    expect(buildSearchIndex(FIXTURES).map((r) => r.id)).toEqual(["DS-PS-900", "DS-SP-900"]);
    const r = buildSearchIndex(FIXTURES).find((x) => x.id === "DS-SP-900")!;
    expect(r).toMatchObject({ territory: "Integration", collection: "Connected Business", format: "Essay" });
  });

  test("sitemap holds public items and non-empty archives only", () => {
    const urls = buildSitemap(FIXTURES).map((e) => e.url);
    expect(urls).toContain(absoluteUrl("/perspectives/fixture-published-essay/"));
    expect(urls).toContain(absoluteUrl("/insights/series/the-savvy-perspective/"));
    expect(urls).toContain(absoluteUrl("/perspectives/"));
    expect(urls.join(" ")).not.toMatch(/draft|scheduled|review|the-human-behind-the-purchase/);
    for (const u of urls) expect(u.endsWith("/")).toBe(true);
  });

  test("the real content folder is valid; only approved items are public", () => {
    for (const type of ["perspectives", "insights", "research", "work", "resources", "conversations", "frameworks", "tools", "advisory", "programme", "pages"] as const) {
      expect(() => loadAll(type)).not.toThrow();
    }
    expect(loadAll("perspectives").map((e) => e.slug)).toContain("draft-gate-check");
    expect(getPublic("perspectives").map((e) => e.data.id).sort()).toEqual(["DS-AL-001", "DS-BW-001", "DS-CD-001", "DS-CI-001", "DS-DD-001", "DS-HP-001", "DS-MB-001", "DS-PS-001", "DS-SP-001", "DS-SP-002", "DS-SP-004", "DS-SP-005", "DS-VI-001"]);
    expect(getPublic("insights").map((e) => e.data.id).sort()).toEqual(["DS-HP-002", "DS-HP-003", "DS-MB-002"]);
    expect(getPublic("resources")).toHaveLength(2);
    expect(loadAll("frameworks").map((e) => e.href).sort()).toEqual(["/frameworks/connected-growth/", "/research/digital-disconnect/"]);
    expect(getPublic("frameworks")).toHaveLength(2);
    expect(getPublic("tools")).toHaveLength(1);
    expect(getPublic("advisory")).toHaveLength(1);
    expect(loadAll("programme").map((e) => e.href).sort()).toEqual(["/research/", "/research/nigerian-digital-disconnect-study/"]);
    expect(getPublic("programme")).toHaveLength(2);
    const urls = buildSitemap().map((e) => e.url);
    expect(urls.slice(0, 8)).toEqual(["/", "/expertise/", "/think/", "/learn/", "/apply/", "/about/", "/start-here/", "/contact/"].map((p) => absoluteUrl(p)));
    expect(urls).toContain(absoluteUrl("/work/rj4/"));
    for (const p of ["/privacy/", "/terms/", "/editorial-policy/"]) expect(urls).toContain(absoluteUrl(p));
    expect(urls.join(" ")).not.toMatch(/draft-gate/);
  });
});

test.describe("framework schema", () => {
  const theory = () => structuredClone(loadAll("frameworks").find((e) => e.slug === "digital-disconnect")!.data) as Theory;
  const methodology = () => structuredClone(loadAll("frameworks").find((e) => e.slug === "connected-growth")!.data) as Methodology;

  test("the eight interfaces and six layers must keep the canonical order", () => {
    const t = theory();
    expect(frameworkSchema.safeParse(t).success).toBe(true);
    t.model.interfaces.reverse();
    expect(frameworkSchema.safeParse(t).success).toBe(false);
    const m = methodology();
    expect(frameworkSchema.safeParse(m).success).toBe(true);
    m.layers.items.reverse();
    expect(frameworkSchema.safeParse(m).success).toBe(false);
  });

  test("the Value Translation Ladder has the same rungs as its essay", () => {
    const ladder = methodology().tools.items.find((t) => t.name === "Value Translation Ladder")!;
    const essay = loadAll("perspectives").find((e) => e.slug === "what-are-you-really-selling")!.body;
    const rungs = [...essay.matchAll(/^\d\. \*\*(Feature|Function|Circumstance|Meaning):\*\* (.+)$/gm)].map((m) => `${m[1]}: ${m[2].trim()}`);
    expect(rungs).toHaveLength(4);
    expect(ladder.fields).toEqual([...rungs, "Evidence and limitations"]);
  });

  test("every layer and operation must name a real worksheet", () => {
    const m = methodology();
    m.operations.items[0].tool = "Missing tool";
    expect(frameworkSchema.safeParse(m).success).toBe(false);
  });

  test("a published framework needs a publication date", () => {
    expect(frameworkSchema.safeParse({ ...theory(), status: "published", publishedAt: undefined }).success).toBe(false);
  });
});

test.describe("research programme schema", () => {
  const entry = (slug: string) => structuredClone(loadAll("programme").find((e) => e.slug === slug)!.data);

  test("the study is proposed only, and there is no field for findings", () => {
    const study = entry("nigerian-digital-disconnect-study") as ResearchStudy;
    expect(study.researchStatus).toBe("proposed");
    expect(programmeSchema.safeParse(study).success).toBe(true);
    expect(programmeSchema.safeParse({ ...study, findings: "Example" }).success).toBe(false);
    expect(programmeSchema.safeParse({ ...study, researchStatus: "complete" }).success).toBe(false);
  });

  test("research assets can only be proposed or in development", () => {
    const overview = entry("overview") as ResearchOverview;
    expect(programmeSchema.safeParse(overview).success).toBe(true);
    (overview.library.items[0] as { status: string }).status = "Published";
    expect(programmeSchema.safeParse(overview).success).toBe(false);
  });
});

test.describe("invalid content fails the build", () => {
  function tempRoot(files: Record<string, string>) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "ds-content-"));
    for (const [rel, body] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
      fs.writeFileSync(path.join(root, rel), body);
    }
    return root;
  }
  const fm = (o: Record<string, string>) => `---\n${Object.entries(o).map(([k, v]) => `${k}: "${v}"`).join("\n")}\n---\nBody`;

  test("with the file and field named", () => {
    const root = tempRoot({ "perspectives/bad-item.mdx": fm({ ...validPublication, status: "live" }) });
    expect(() => loadAll("perspectives", { root })).toThrow(/bad-item\.mdx: status/);
  });

  test("for a bad file name", () => {
    const root = tempRoot({ "perspectives/Bad Name.mdx": fm(validPublication) });
    expect(() => loadAll("perspectives", { root })).toThrow(/lowercase-hyphenated slug/);
  });

  test("for an id used twice across perspectives and insights", () => {
    const root = tempRoot({
      "perspectives/one.mdx": fm(validPublication),
      "insights/two.mdx": fm(validPublication),
    });
    expect(() => loadAll("perspectives", { root })).toThrow(/id DS-SP-123 is also used/);
  });

  test("for a reserved insight slug", () => {
    const root = tempRoot({ "insights/series.mdx": fm(validPublication) });
    expect(() => loadAll("insights", { root })).toThrow(/reserved/);
  });
});

test.describe("urls and structured data", () => {
  test("canonical paths end with a slash, files do not", () => {
    expect(canonicalPath("/perspectives")).toBe("/perspectives/");
    expect(canonicalPath("perspectives/x")).toBe("/perspectives/x/");
    expect(canonicalPath("/")).toBe("/");
    expect(canonicalPath("/sitemap.xml")).toBe("/sitemap.xml");
    expect(canonicalPath("/a?b=1")).toBe("/a/?b=1");
    expect(absoluteUrl("/x")).toBe("https://damolasavvy.vercel.app/x/");
  });

  test("series registry has 12 unique ids and slugs", () => {
    expect(SERIES).toHaveLength(12);
    expect(new Set(SERIES.map((s) => s.id)).size).toBe(12);
    expect(new Set(SERIES.map((s) => s.slug)).size).toBe(12);
  });

  test("JSON-LD builders produce the required fields (D1 names)", () => {
    expect(personLd()).toMatchObject({ "@type": "Person", name: "Damola Doyin Felix", alternateName: "Damola Savvy" });
    const a = articleLd({ path: "/perspectives/x/", headline: "H", description: "D", datePublished: "2026-01-01" });
    expect(a).toMatchObject({
      "@type": "Article",
      headline: "H",
      datePublished: "2026-01-01",
      dateModified: "2026-01-01",
      mainEntityOfPage: "https://damolasavvy.vercel.app/perspectives/x/",
      inLanguage: "en-GB",
    });
    const b = breadcrumbLd([{ name: "Home", path: "/" }, { name: "X", path: "/x" }]);
    expect(b.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: "https://damolasavvy.vercel.app/" },
      { "@type": "ListItem", position: 2, name: "X", item: "https://damolasavvy.vercel.app/x/" },
    ]);
  });
});
