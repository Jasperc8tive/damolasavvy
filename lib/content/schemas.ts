/**
 * Content schemas (decision D3: MDX in the repo, Zod-validated front-matter,
 * required status). Every MDX file is validated at build time; an invalid
 * file fails the build with its path and the reason.
 *
 * Field names follow Stage 10 (editorial requirements: title, classification,
 * author, publication status, sources, related material, update history) and
 * decisions D4/D5 (case-study permission and testimonial consent).
 */
import { z } from "zod";
import {
  BRAND,
  CGF_LAYERS,
  CGF_OPERATIONS,
  COLLECTIONS,
  DDT_DOMAINS,
  DDT_INTERFACES,
  EVIDENCE_CLASSIFICATIONS,
  FORMATS,
  PUBLICATION_STATUSES,
  RESEARCH_STATUSES,
  SERIES_IDS,
  TERRITORIES,
} from "@/lib/ds/taxonomy";

const keys = <T extends Record<string, unknown>>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

/** YAML turns unquoted dates into Date objects; normalise to YYYY-MM-DD. */
export const isoDate = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a YYYY-MM-DD date"),
);

export const publicationStatus = z.enum(keys(PUBLICATION_STATUSES));
export const evidence = z.enum(EVIDENCE_CLASSIFICATIONS);

const source = z.object({
  title: z.string().min(1),
  url: z.url().optional(),
  publisher: z.string().optional(),
  date: z.string().optional(),
  note: z.string().optional(),
});

const update = z.object({ date: isoDate, note: z.string().min(1) });

const coverMotif = z.enum(["field", "broken", "grid", "layers", "loop", "dialogue"]);

/** Fields every content type shares. */
const base = {
  title: z.string().min(1),
  /** Used for meta description and cards. Keep it under 160 characters. */
  description: z.string().min(1).max(200),
  status: publicationStatus,
  publishedAt: isoDate.optional(),
  updatedAt: isoDate.optional(),
};

/** Published items must carry a publication date. */
function requirePublishedDate<T extends { status: string; publishedAt?: string }>(data: T, ctx: z.RefinementCtx) {
  if (data.status === "published" && !data.publishedAt) {
    ctx.addIssue({ code: "custom", path: ["publishedAt"], message: "A published item needs publishedAt" });
  }
}

/* ------------------------------------------------- perspectives / insights */

export const publicationSchema = z
  .object({
    ...base,
    /** Series-coded id, e.g. DS-SP-001. */
    id: z.string().regex(/^DS-[A-Z]{2}-\d{3}$/, "Use a series id such as DS-SP-001"),
    series: z.enum(SERIES_IDS as unknown as [string, ...string[]]),
    /** Defaults to the series territory / collection when omitted. */
    territory: z.enum(TERRITORIES).optional(),
    collection: z.enum(COLLECTIONS).optional(),
    format: z.enum(FORMATS),
    evidence,
    author: z.string().default(BRAND.author),
    sources: z.array(source).default([]),
    updates: z.array(update).default([]),
    related: z.array(z.string()).default([]),
    cover: coverMotif.optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    requirePublishedDate(data, ctx);
    if (!data.id.startsWith(`${data.series}-`)) {
      ctx.addIssue({ code: "custom", path: ["id"], message: `id must start with its series code ${data.series}-` });
    }
  });

/* ---------------------------------------------------------------- research */

export const researchSchema = z
  .object({
    ...base,
    id: z.string().regex(/^SR-[A-Z0-9-]+$/, "Use a research id such as SR-NDDS-001"),
    /** Public research lifecycle (Stage 09), separate from publication status. */
    researchStatus: z.enum(keys(RESEARCH_STATUSES)),
    evidence,
    author: z.string().default(BRAND.author),
    methods: z.string().optional(),
    limitations: z.array(z.string()).default([]),
    sources: z.array(source).default([]),
    updates: z.array(update).default([]),
    related: z.array(z.string()).default([]),
    cover: coverMotif.optional(),
  })
  .strict()
  .superRefine(requirePublishedDate);

/* ------------------------------------------------------------ case studies */

const consent = z.object({ date: isoDate, source: z.string().min(1) });

export const caseStudySchema = z
  .object({
    ...base,
    client: z.string().min(1),
    industry: z.string().min(1),
    year: z.number().int().min(2000).max(2100).optional(),
    /** D4: role and scope come first. */
    role: z.string().min(1),
    scope: z.array(z.string().min(1)).min(1),
    liveUrl: z.url().optional(),
    video: z.string().startsWith("/").optional(),
    poster: z.string().startsWith("/").optional(),
    /** Screens of the live website, in order (lib/ds/pages.ts). */
    pages: z
      .array(z.object({ file: z.string().regex(/^[a-z0-9-]+$/), view: z.enum(["wide", "page", "phone"]), caption: z.string().min(1) }).strict())
      .default([]),
    /** How the role and scope are known. */
    verification: z.enum(["documented", "client-confirmed", "unverified"]),
    /** D4/D5: what the client has agreed may be shown. */
    permission: z
      .object({
        outcomes: z.boolean().default(false),
        testimonial: z.boolean().default(false),
        grantedOn: isoDate.optional(),
        source: z.string().optional(),
      })
      .default({ outcomes: false, testimonial: false }),
    outcomes: z
      .array(
        z.object({
          metric: z.string().min(1),
          value: z.string().min(1),
          source: z.string().min(1),
          limitations: z.string().min(1),
        }),
      )
      .default([]),
    testimonial: z
      .object({ quote: z.string().min(1), name: z.string().min(1), role: z.string().optional(), consent })
      .optional(),
    cover: coverMotif.optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    requirePublishedDate(data, ctx);
    if (data.outcomes.length > 0 && !(data.permission.outcomes && data.permission.grantedOn && data.permission.source)) {
      ctx.addIssue({
        code: "custom",
        path: ["outcomes"],
        message: "Outcomes need written permission: set permission.outcomes, grantedOn and source (decision D4)",
      });
    }
    if (data.testimonial && !data.permission.testimonial) {
      ctx.addIssue({ code: "custom", path: ["testimonial"], message: "A testimonial needs permission.testimonial (D5)" });
    }
    if (data.status === "published" && data.verification === "unverified") {
      ctx.addIssue({ code: "custom", path: ["verification"], message: "An unverified case study cannot be published" });
    }
  });

/* --------------------------------------------------------------- resources */

export const resourceSchema = z
  .object({
    ...base,
    /** Free text until the resource formats are specified. */
    kind: z.string().min(1),
    evidence,
    file: z.string().startsWith("/").optional(),
    /** Framework stage, time needed and evidence basis, shown at the top. */
    stage: z.string().min(1).optional(),
    time: z.string().min(1).optional(),
    basis: z.string().min(1).optional(),
    /** Slugs of companion essays in content/perspectives. */
    related: z.array(z.string()).default([]),
    cover: coverMotif.optional(),
  })
  .strict()
  .superRefine(requirePublishedDate);

/* ----------------------------------------------------------- conversations */

export const conversationSchema = z
  .object({
    ...base,
    episode: z.number().int().positive().optional(),
    guest: z.object({
      name: z.string().min(1),
      role: z.string().optional(),
      organisation: z.string().optional(),
      consent: consent.optional(),
    }),
    video: z.object({ provider: z.enum(["youtube", "file"]), src: z.string().min(1) }).optional(),
    chapters: z.array(z.object({ time: z.string().regex(/^\d{1,2}:\d{2}(:\d{2})?$/), title: z.string().min(1) })).default([]),
    takeaways: z.array(z.string()).default([]),
    related: z.array(z.string()).default([]),
  })
  .strict()
  .superRefine((data, ctx) => {
    requirePublishedDate(data, ctx);
    if (data.status === "published" && !data.guest.consent) {
      ctx.addIssue({ code: "custom", path: ["guest", "consent"], message: "A published conversation needs guest consent" });
    }
    if (data.status === "published" && !data.video) {
      ctx.addIssue({ code: "custom", path: ["video"], message: "A published conversation needs its recording" });
    }
  });

/* ------------------------------------------------------------------- pages */

/** Standalone pages: About, Editorial Policy, Privacy, Terms, etc. */
export const pageSchema = z.object({ ...base }).strict().superRefine(requirePublishedDate);

/* -------------------------------------------------------------- frameworks */

const text = z.string().min(1);
const named = z.object({ name: text, text }).strict();
const step = z.object({ step: text, name: text, text }).strict();
const paragraphs = z.array(text).min(1);

/** A list whose names must match the canonical names, in the canonical order. */
const canonical = <T extends z.ZodType<{ name: string }>>(item: T, names: readonly string[]) =>
  z.array(item).refine((items) => items.map((i) => i.name).join("|") === names.join("|"), {
    message: `Must be, in this order: ${names.join(", ")}`,
  });

/** Digital Disconnect Theory (Board 10.20.10). All page copy is front-matter. */
const theorySchema = z
  .object({
    ...base,
    kind: z.literal("theory"),
    label: text,
    statusLine: text,
    proposition: z
      .object({ title: text, lead: text, body: paragraphs, distinctionsTitle: text, distinctions: z.array(named).length(3) })
      .strict(),
    model: z
      .object({
        title: text,
        lead: text,
        domains: canonical(named, DDT_DOMAINS),
        interfaces: canonical(
          z.object({ name: text, question: text, signal: text, evidence: text, example: text }).strict(),
          DDT_INTERFACES,
        ),
        note: text,
      })
      .strict(),
    mechanisms: z.object({ title: text, lead: text, items: z.array(named).length(5), note: text }).strict(),
    applications: z
      .object({
        title: text,
        lead: text,
        scenarios: z.array(
          z
            .object({ sector: text, project: text, title: text, interface: z.enum(DDT_INTERFACES), connection: text, unknown: text })
            .strict(),
        ),
      })
      .strict(),
    index: z
      .object({
        title: text,
        lead: text,
        body: paragraphs,
        caution: text,
        structureTitle: text,
        formula: text,
        formulaNote: text,
        structureNote: text,
        notesTitle: text,
        notes: text,
      })
      .strict(),
    integrity: z.object({ title: text, lead: text, body: text, caution: text, questions: z.array(named).min(1) }).strict(),
    system: z.object({ title: text, lead: text, items: z.array(step).length(3), research: text }).strict(),
  })
  .strict();

/** Connected Growth Framework (Board 10.20.11). All page copy is front-matter. */
const methodologySchema = z
  .object({
    ...base,
    kind: z.literal("methodology"),
    label: text,
    statusLine: text,
    idea: z.object({ title: text, lead: text, body: paragraphs, principles: z.array(named).length(3) }).strict(),
    layers: z
      .object({
        title: text,
        lead: text,
        items: canonical(
          z.object({ name: text, summary: text, responsibility: text, question: text, tool: text }).strict(),
          CGF_LAYERS,
        ),
        loop: z.object({ label: text, steps: text, text }).strict(),
      })
      .strict(),
    operations: z
      .object({
        title: text,
        lead: text,
        items: canonical(
          z.object({ name: text, summary: text, text, tool: text, output: text, example: text }).strict(),
          CGF_OPERATIONS,
        ),
        note: text,
      })
      .strict(),
    tools: z
      .object({
        title: text,
        lead: text,
        items: z.array(z.object({ name: text, operation: z.enum(CGF_OPERATIONS), fields: z.array(text).min(4).max(5) }).strict()).length(9),
        caution: text,
      })
      .strict(),
    application: z.object({ title: text, body: text, pathway: z.array(text).length(4) }).strict(),
    learning: z.object({ title: text, lead: text, items: z.array(step).length(3) }).strict(),
    system: z.object({ title: text, lead: text, items: z.array(step).length(5), integrity: text }).strict(),
  })
  .strict()
  .superRefine((data, ctx) => {
    const tools = new Set(data.tools.items.map((t) => t.name));
    for (const [group, items] of [["layers", data.layers.items], ["operations", data.operations.items]] as const) {
      for (const i of items) {
        if (!tools.has(i.tool)) ctx.addIssue({ code: "custom", path: [group, i.name], message: `Unknown tool "${i.tool}"` });
      }
    }
  });

export const frameworkSchema = z.union([theorySchema, methodologySchema]).superRefine(requirePublishedDate);

/* ------------------------------------------------------------------- tools */

/** Educational self-assessment DS-T001 (Board 10.20.12). It never holds a score. */
const notice = { noticeTitle: text, notice: text };
export const toolSchema = z
  .object({
    ...base,
    intro: z.object({ heading: text, facts: text, steps: z.array(step).length(3), ...notice }).strict(),
    about: z.object({ title: text, text }).strict(),
    context: z
      .object({
        title: text,
        lead: text,
        fields: z.array(z.object({ id: text, label: text, options: z.array(text).min(2) }).strict()),
        ...notice,
      })
      .strict(),
    interfaces: canonical(
      z
        .object({
          name: text,
          intro: text,
          prompts: z.array(z.object({ text, hint: text }).strict()).length(2),
          example: text,
          /** Slug of the case study the example comes from; none when no project fits. */
          project: text.optional(),
          question: text,
          operations: z.array(z.enum(CGF_OPERATIONS)).min(1),
          tools: z.array(text).min(1),
          action: text,
        })
        .strict(),
      DDT_INTERFACES,
    ),
    review: z.object({ title: text, lead: text, notice: text }).strict(),
    results: z
      .object({
        title: text,
        lead: text,
        boundariesTitle: text,
        boundaries: text,
        profile: z.object({ title: text, text }).strict(),
        priorities: z.object({ title: text, text, none: text }).strict(),
        uncertainty: z.object({ title: text, none: text, note: text }).strict(),
        next: z.object({ title: text, theory: text, framework: text }).strict(),
      })
      .strict(),
  })
  .strict()
  .superRefine(requirePublishedDate);

/* ---------------------------------------------------------------- advisory */

/** Savvy Advisory page (Board 10.20.16). It has no price, result or guarantee fields. */
const items = (count: number) => z.object({ title: text, lead: text, items: z.array(step).length(count) }).strict();
export const advisorySchema = z
  .object({
    ...base,
    hero: z.object({ heading: text, emphasis: text, note: text, figure: z.array(text).length(4) }).strict(),
    pathways: items(3),
    process: items(4),
    fit: z
      .object({
        title: text,
        lead: text,
        conditions: paragraphs,
        reflection: z.object({ title: text, statements: paragraphs, all: text, some: text, note: text }).strict(),
      })
      .strict(),
    enquiry: z.object({ title: text, lead: text, notice: text, prepareTitle: text, prepare: text }).strict(),
    questions: z.object({ title: text, items: z.array(named).min(1) }).strict(),
  })
  .strict()
  .superRefine(requirePublishedDate);

/* ------------------------------------------------------ research programme */

/** Savvy Research overview (Board 10.20.09). Planned work only; it has no findings field. */
const overviewSchema = z
  .object({
    ...base,
    kind: z.literal("overview"),
    heading: text,
    emphasis: text,
    note: text,
    roadmap: z.object({ title: text, lead: text, items: z.array(step).length(4), note: text }).strict(),
    report: z
      .object({ title: text, edition: text, cover: text, body: paragraphs, structureTitle: text, structure: text })
      .strict(),
    library: z
      .object({
        title: text,
        lead: text,
        items: z
          .array(
            z
              .object({
                code: text,
                name: text,
                format: text,
                status: z.enum(["Proposed", "In development"]),
                text,
                href: z.string().startsWith("/"),
              })
              .strict(),
          )
          .min(1),
      })
      .strict(),
    transparency: z.object({ title: text, body: paragraphs, items: z.array(named).min(1) }).strict(),
  })
  .strict();

/** A study page (Board 10.20.09). Targets are plans, never counts of what was done. */
const studySchema = z
  .object({
    ...base,
    kind: z.literal("study"),
    id: z.string().regex(/^SR-[A-Z0-9-]+$/, "Use a research id such as SR-NDDS-001"),
    researchStatus: z.enum(keys(RESEARCH_STATUSES)),
    fullTitle: text,
    intro: text,
    facts: z.array(named).min(1),
    model: z.object({ title: text, note: text }).strict(),
    method: z.object({ title: text, lead: text, items: z.array(named).length(4) }).strict(),
    sample: z
      .object({
        title: text,
        lead: text,
        targets: z.array(z.object({ count: z.number().int().positive(), name: text }).strict()).length(4),
        note: text,
      })
      .strict(),
    standing: z.object({ title: text, items: paragraphs }).strict(),
    participation: z
      .object({ title: text, lead: text, closed: text, roles: z.array(step).length(3), note: text })
      .strict(),
  })
  .strict();

export const programmeSchema = z.discriminatedUnion("kind", [overviewSchema, studySchema]).superRefine(requirePublishedDate);

export type ResearchOverview = z.infer<typeof overviewSchema>;
export type ResearchStudy = z.infer<typeof studySchema>;
export type Advisory = z.infer<typeof advisorySchema>;
export type Assessment = z.infer<typeof toolSchema>;
export type Theory = z.infer<typeof theorySchema>;
export type Methodology = z.infer<typeof methodologySchema>;
export type Publication = z.infer<typeof publicationSchema>;
export type Research = z.infer<typeof researchSchema>;
export type CaseStudy = z.infer<typeof caseStudySchema>;
export type Resource = z.infer<typeof resourceSchema>;
export type Conversation = z.infer<typeof conversationSchema>;
export type Page = z.infer<typeof pageSchema>;
