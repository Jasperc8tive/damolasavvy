/**
 * How the hub pages lead into the published pieces (decision D24). Approved by
 * Damola on 24 December 2026. Pieces are named by slug; the pages drop any that
 * is not public, so nothing here can link to an unpublished page (D9).
 */

/** Start Here: every essay, in four parts. tests/unit keeps the list complete. */
export const READING_PATH = [
  {
    title: "Who are we here for?",
    text: "Everything else depends on this answer.",
    essays: [
      "growth-begins-with-understanding-people",
      "the-audience-you-think-you-know",
      "satisfaction-is-not-the-end-of-wanting",
      "understanding-nigerian-business-from-within",
    ],
  },
  {
    title: "What are we offering, and will people believe it?",
    text: "A useful offer still has to be understood and trusted.",
    essays: ["what-are-you-really-selling", "a-brand-promise-is-a-commercial-responsibility", "design-narrow-reach-wide"],
  },
  {
    title: "How will people find us and decide?",
    text: "Three places where a customer meets what you know about them.",
    essays: [
      "the-human-behind-a-google-search",
      "a-website-can-be-beautiful-and-still-misunderstand-its-visitors",
      "your-content-calendar-is-not-your-content-strategy",
    ],
  },
  {
    title: "How does it hold together?",
    text: "What a business loses between its parts, and how to notice.",
    essays: [
      "the-digital-disconnect",
      "the-knowledge-already-inside-your-business",
      "introducing-the-connected-growth-framework",
    ],
  },
] as const;

/** Learn: each idea is the standout quote of its essay. tests/unit checks that. */
export const SUBJECTS = [
  {
    name: "People",
    idea: "A wrong guess about a customer feels exactly like a right one.",
    essay: "the-audience-you-think-you-know",
    tool: "Customer Intelligence Canvas",
  },
  {
    name: "Value",
    idea: "Meaning gives people a reason to care. Detail gives them a reason to believe.",
    essay: "what-are-you-really-selling",
    tool: "Value Translation Ladder",
  },
  {
    name: "Story",
    idea: "Marketing writes the promise. The whole business has to keep it.",
    essay: "a-brand-promise-is-a-commercial-responsibility",
    tool: "Claim–Proof Matrix",
  },
  {
    name: "Content",
    idea: "A calendar can tell you when to speak. Only your customer's question can tell you what to say.",
    essay: "your-content-calendar-is-not-your-content-strategy",
    tool: "Customer Question–Content Matrix",
  },
  {
    name: "Search",
    idea: "A search is a buying situation, written down in the customer's own words.",
    essay: "the-human-behind-a-google-search",
    tool: "Intent–Query–Page Map",
  },
  {
    name: "Experience",
    idea: "Beauty decides whether you are considered. Clarity decides whether you are chosen.",
    essay: "a-website-can-be-beautiful-and-still-misunderstand-its-visitors",
    tool: "Website Architecture Brief",
  },
] as const;

/** Think: questions still open, and the piece where each one begins. */
export const OPEN_QUESTIONS = [
  {
    question:
      "When a Nigerian buyer hesitates over a large first purchase, is it the price, the risk, the fit or somebody else's opinion?",
    piece: "before-you-make-a-bigger-claim",
  },
  {
    question: "Which proofs do people actually check before they believe a promise?",
    piece: "a-brand-promise-is-a-commercial-responsibility",
  },
  {
    question: "Do specialists do better work when a business shares what its customers have asked?",
    piece: "the-knowledge-already-inside-your-business",
  },
  {
    question: "Does using a framework change any decision a business would have made anyway?",
    piece: "introducing-the-connected-growth-framework",
  },
] as const;

export const SELF_ASSESSMENT = "Digital Alignment Self-Assessment";

/** Apply: what an owner is noticing, the tool to start with and what to read. */
export const NOTICING = [
  {
    saying: "We are not sure why customers choose us.",
    tool: "Customer Intelligence Canvas",
    essay: "the-audience-you-think-you-know",
  },
  {
    saying: "We say the same things as everybody else.",
    tool: "Value Translation Ladder",
    essay: "what-are-you-really-selling",
  },
  {
    saying: "People are interested, but they do not believe us yet.",
    tool: "Claim–Proof Matrix",
    essay: "a-brand-promise-is-a-commercial-responsibility",
  },
  {
    saying: "We post often and it does not seem to help anyone decide.",
    tool: "Customer Question–Content Matrix",
    essay: "your-content-calendar-is-not-your-content-strategy",
  },
  {
    saying: "The website looks good, but people still call to ask basic questions.",
    tool: "Website Architecture Brief",
    essay: "a-website-can-be-beautiful-and-still-misunderstand-its-visitors",
  },
  { saying: "Each part is working, but not together.", tool: SELF_ASSESSMENT, essay: "the-digital-disconnect" },
] as const;

/** Worksheets with their own guide page; the rest open on the framework page. */
const GUIDES: Record<string, string> = {
  "Customer Intelligence Canvas": "/resources/customer-intelligence-canvas/",
  "Customer Question–Content Matrix": "/resources/customer-question-content-matrix/",
  [SELF_ASSESSMENT]: "/tools/digital-alignment-self-assessment/",
};

/** Where a tool opens, or undefined while no page for it is public. */
export function toolHref(name: string, live: Set<string>): string | undefined {
  const guide = GUIDES[name];
  if (guide && live.has(guide)) return guide;
  if (name === SELF_ASSESSMENT) return undefined;
  return live.has("/frameworks/connected-growth/") ? "/frameworks/connected-growth/#tools" : undefined;
}
