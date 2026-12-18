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
  COLLECTIONS,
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

export type Publication = z.infer<typeof publicationSchema>;
export type Research = z.infer<typeof researchSchema>;
export type CaseStudy = z.infer<typeof caseStudySchema>;
export type Resource = z.infer<typeof resourceSchema>;
export type Conversation = z.infer<typeof conversationSchema>;
export type Page = z.infer<typeof pageSchema>;
