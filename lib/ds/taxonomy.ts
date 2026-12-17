/**
 * Editorial taxonomy shared by components and (from Phase 2) content schemas.
 * Source: C:\Jasper\DamolaSavvy\brand-spec.json and knowledge/03, 06, 08, 09.
 * These are consolidated specifications: names are canonical, but the stage
 * texts still need Damola's review.
 */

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

/** The 12 signature series (Stage 08). */
export const SERIES = [
  { id: "DS-SP", title: "The Savvy Perspective" },
  { id: "DS-HP", title: "The Human Behind the Purchase" },
  { id: "DS-VI", title: "What Are You Really Selling?" },
  { id: "DS-MB", title: "The Meaning of Brands" },
  { id: "DS-CI", title: "Content With Intent" },
  { id: "DS-PS", title: "The Psychology of Search" },
  { id: "DS-BW", title: "Beyond the Beautiful Website" },
  { id: "DS-DD", title: "The Digital Disconnect" },
  { id: "DS-OB", title: "If I Owned This Business" },
  { id: "DS-CD", title: "Connect the Dots with Damola" },
  { id: "DS-AL", title: "The African Business Lens" },
  { id: "DS-SC", title: "Savvy Conversations" },
] as const;

export type SeriesId = (typeof SERIES)[number]["id"];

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
