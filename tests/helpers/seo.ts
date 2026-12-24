import fs from "node:fs";
import path from "node:path";
import { expect, type Page } from "@playwright/test";

type Node = Record<string, unknown>;

/** Collect and parse every JSON-LD block on the page (fails on bad JSON). */
export async function jsonLdNodes(page: Page): Promise<Node[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.flatMap((text) => {
    const parsed = JSON.parse(text) as Node | Node[];
    return Array.isArray(parsed) ? parsed : [parsed];
  });
}

const REQUIRED: Record<string, string[]> = {
  WebSite: ["name", "url", "inLanguage", "publisher"],
  Organization: ["name", "url"],
  Person: ["name", "url"],
  Article: ["headline", "description", "datePublished", "dateModified", "author", "publisher", "mainEntityOfPage"],
  BreadcrumbList: ["itemListElement"],
  CollectionPage: ["name", "url"],
  ProfessionalService: ["name", "url"],
};

function walk(value: unknown, at: string, problems: string[]) {
  if (value === null || value === undefined || value === "") problems.push(`${at} is empty`);
  else if (Array.isArray(value)) value.forEach((v, i) => walk(v, `${at}[${i}]`, problems));
  else if (typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, `${at}.${k}`, problems);
}

/**
 * Structural validation: schema.org context, a known type, the properties
 * Google's rich-result docs require for that type, absolute URLs, ISO dates,
 * resolvable @id references and no empty values.
 */
export function validateJsonLd(nodes: Node[]): string[] {
  const problems: string[] = [];
  const ids = new Set(nodes.map((n) => n["@id"]).filter(Boolean));
  nodes.forEach((n, i) => {
    const type = String(n["@type"]);
    const at = `#${i} ${type}`;
    if (n["@context"] !== "https://schema.org") problems.push(`${at}: @context must be https://schema.org`);
    if (!REQUIRED[type]) problems.push(`${at}: unexpected type`);
    for (const key of REQUIRED[type] ?? []) if (!(key in n)) problems.push(`${at}: missing ${key}`);
    walk(n, at, problems);
    for (const key of ["url", "mainEntityOfPage"]) {
      const v = n[key];
      if (typeof v === "string" && !v.startsWith("https://")) problems.push(`${at}: ${key} must be absolute`);
    }
    for (const key of ["datePublished", "dateModified"]) {
      const v = n[key];
      if (typeof v === "string" && !/^\d{4}-\d{2}-\d{2}/.test(v)) problems.push(`${at}: ${key} is not ISO 8601`);
    }
    // References like { "@id": "..." } with no other keys must resolve on the page.
    JSON.stringify(n, (_k, v) => {
      if (v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length === 1 && v["@id"] && !ids.has(v["@id"])) {
        problems.push(`${at}: unresolved reference ${v["@id"]}`);
      }
      return v;
    });
  });
  return problems;
}

export async function expectValidJsonLd(page: Page) {
  const nodes = await jsonLdNodes(page);
  expect(nodes.length).toBeGreaterThan(0);
  expect(validateJsonLd(nodes)).toEqual([]);
  return nodes;
}

/** Search every built HTML/RSC/JS/JSON/body file in a build folder for a string. */
export function buildOutputContains(distDir: string, needle: string): string[] {
  const hits: string[] = [];
  const roots = ["server", "static"].map((d) => path.join(process.cwd(), distDir, d));
  const walkDir = (dir: string) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) walkDir(p);
      else if (/\.(html|rsc|js|json|body|meta|txt|xml)$/.test(entry.name) && fs.readFileSync(p, "utf8").includes(needle)) {
        hits.push(path.relative(process.cwd(), p));
      }
    }
  };
  roots.forEach(walkDir);
  return hits;
}
