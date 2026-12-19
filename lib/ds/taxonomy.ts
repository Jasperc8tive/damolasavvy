/**
 * Editorial taxonomy shared by components and (from Phase 2) content schemas.
 * Source: C:\Jasper\DamolaSavvy\brand-spec.json and knowledge/03, 06, 08, 09.
 * These are consolidated specifications: names are canonical, but the stage
 * texts still need Damola's review.
 */
import seriesRegistry from "@/content/registry/series.json";

export const BRAND = {
  name: "DamolaSavvy",
  author: "Damola Savvy",
  fullName: "Damola Doyin Felix",
  designation: "Brand & Digital Growth Architect",
  territory: "Connected Business Thinking",
  creativeDirection: "The Architecture of Understanding",
  philosophy: "Growth begins with understanding people.",
  mantra: "Understand people. Connect the dots. Build what matters.",
  signOff: "Think deeply. Build intentionally.",
} as const;

/**
 * The 12 signature series (Stage 08), with territory, collection and
 * description from the Board 10.20.13 series directory. The registry file is
 * the single source; edit content/registry/series.json, not this module.
 */
export const SERIES = seriesRegistry.series as readonly SeriesEntry[];

export type SeriesId =
  | "DS-SP"
  | "DS-HP"
  | "DS-VI"
  | "DS-MB"
  | "DS-CI"
  | "DS-PS"
  | "DS-BW"
  | "DS-DD"
  | "DS-OB"
  | "DS-CD"
  | "DS-AL"
  | "DS-SC";

export const SERIES_IDS = SERIES.map((s) => s.id) as readonly SeriesId[];

/** Territories: the six CGF layers plus Integration (Board 10.20.13). */
export const TERRITORIES = ["People", "Value", "Story", "Content", "Search", "Experience", "Integration"] as const;
export type Territory = (typeof TERRITORIES)[number];

/** Six reading collections (Stage 08). */
export const COLLECTIONS = [
  "Understanding People",
  "Creating Meaning",
  "Understanding Discovery",
  "Architecting Experiences",
  "Connected Business",
  "Rethinking African Business",
] as const;
export type Collection = (typeof COLLECTIONS)[number];

export type SeriesEntry = {
  id: SeriesId;
  title: string;
  slug: string;
  territory: Territory;
  collection: Collection;
  description: string;
};

/**
 * Publication formats: the five reading depths (Board 10.20.13) plus the
 * applied formats used in the series directory.
 */
export const FORMATS = ["Note", "Insight", "Essay", "Paper", "Book", "Framework", "Illustrative breakdown"] as const;
export type Format = (typeof FORMATS)[number];

export function seriesById(id: string): SeriesEntry | undefined {
  return SERIES.find((s) => s.id === id);
}

export function seriesBySlug(slug: string): SeriesEntry | undefined {
  return SERIES.find((s) => s.slug === slug);
}

/** Evidence classifications (Stage 06), in increasing evidential weight. */
export const EVIDENCE_CLASSIFICATIONS = [
  "Philosophy",
  "Working concept",
  "Illustrative application",
  "Practitioner observation",
  "Research-informed",
  "Exploratory findings",
  "Research report",
] as const;

export type EvidenceClassification = (typeof EVIDENCE_CLASSIFICATIONS)[number];

/** Publication workflow. Only `published` may appear publicly (D3). */
export const PUBLICATION_STATUSES = {
  draft: "Draft",
  review: "In review",
  approved: "Approved, not yet published",
  published: "Published",
} as const;

export type PublicationStatus = keyof typeof PUBLICATION_STATUSES;

/** Public research lifecycle (Stage 09). */
export const RESEARCH_STATUSES = {
  proposed: "Proposed",
  protocol: "Protocol development",
  collection: "Recruitment and data collection",
  analysis: "Analysis",
  "working-paper": "Working paper",
  published: "Published",
} as const;

export type ResearchStatus = keyof typeof RESEARCH_STATUSES;

/**
 * Self-assessment response options (Stage 03, DS-T001). `unknown` and `na`
 * are never counted as gaps, and no numeric score is produced.
 */
export const ALIGNMENT_RESPONSES = {
  aligned: "Consistently, with evidence",
  partial: "Partly or inconsistently",
  gap: "Not currently in place",
  unknown: "Insufficient evidence / unsure",
  na: "Not applicable",
} as const;

export type AlignmentResponse = keyof typeof ALIGNMENT_RESPONSES;

/** Connected Growth Framework layers, in order (Stage 04). */
export const CGF_LAYERS = ["People", "Value", "Story", "Content", "Search", "Experience"] as const;

/** Connected Growth Framework operations 00–07, in order (Stage 04). */
export const CGF_OPERATIONS = [
  "Diagnose",
  "Understand",
  "Define",
  "Position",
  "Communicate",
  "Discover",
  "Architect",
  "Evolve",
] as const;

/** Digital Disconnect Theory domains, in fixed order (Stage 03). */
export const DDT_DOMAINS = ["Customer", "Value", "Brand", "Content", "Search", "Experience", "Performance"] as const;

/** Digital Disconnect Theory interfaces, in fixed order (Stage 03). */
export const DDT_INTERFACES = [
  "Customer–Business",
  "Customer–Value",
  "Value–Brand",
  "Brand–Content",
  "Customer–Search",
  "Search–Website",
  "Website–Commercial Experience",
  "Performance–Strategy",
] as const;
