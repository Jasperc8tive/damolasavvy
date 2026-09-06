/**
 * Verified facts only. Every number here must be provable from the six real
 * case studies in `content/projects.ts` — never estimated, never aspirational.
 */
export const METRICS = [
  { value: 6, suffix: "+", label: "Websites & Digital Projects" },
  { value: 5, suffix: "+", label: "Industries Served" },
  { value: 100, suffix: "%", label: "Custom Strategy" },
  { value: 100, suffix: "%", label: "Mobile Responsive" },
] as const;

/**
 * The three pillars. Deliberately three, so the offer reads as one joined-up
 * capability rather than a long, undifferentiated service list.
 */
export const PILLARS = [
  {
    n: "01",
    title: "Build",
    body: "Fast, strategic websites built to convert visitors into customers.",
    items: ["Website Development", "WordPress Development", "E-Commerce", "Landing Pages"],
  },
  {
    n: "02",
    title: "Experience",
    body: "Digital experiences designed around how your customers think, explore and decide.",
    items: ["UX / UI Design", "Digital Experience Design", "User Journey Strategy", "Information Architecture"],
  },
  {
    n: "03",
    title: "Growth",
    body: "Performance, search and conversion work that improves how your website performs.",
    items: ["Conversion Optimisation", "SEO", "Website Performance", "Growth Strategy"],
  },
] as const;

/** The process, grouped into four readable phases (eight stages underneath). */
export const PROCESS_PHASES = [
  {
    n: "01",
    phase: "Understand",
    body: "Learn the business, the market and the customer before anything is designed.",
    stages: [
      { title: "Discover", body: "Understand the business, its goals and its audience." },
      { title: "Research", body: "Study the market, competitors and customer behaviour." },
    ],
  },
  {
    n: "02",
    phase: "Plan",
    body: "Decide what the website has to say, and the path it has to move people along.",
    stages: [
      { title: "Strategy", body: "Define positioning, messaging and conversion logic." },
      { title: "Architecture", body: "Map information, journeys and the path toward action." },
    ],
  },
  {
    n: "03",
    phase: "Create",
    body: "Design and build the experience — every interaction with intent behind it.",
    stages: [
      { title: "Design", body: "Craft a premium, on-brand experience with intent." },
      { title: "Development", body: "Build fast, responsive, scalable websites." },
    ],
  },
  {
    n: "04",
    phase: "Improve",
    body: "Launch is the beginning. Measure, tune and compound the results.",
    stages: [
      { title: "Optimisation", body: "Tune speed, SEO and conversion so the site performs." },
      { title: "Growth", body: "Measure, iterate and compound results after launch." },
    ],
  },
] as const;

/** Services / capabilities — outcome-first, not capability-first. */
export const SERVICE_CATEGORIES = [
  {
    n: "01",
    title: "Website Development",
    body: "Fast, strategic websites built to convert visitors into customers.",
    items: ["WordPress Development", "Elementor Pro", "Custom Builds", "Landing Pages", "E-Commerce"],
  },
  {
    n: "02",
    title: "Digital Experience",
    body: "Digital experiences designed around how your customers think, explore and make decisions.",
    items: ["Information Architecture", "User Journey Mapping", "UX / UI Design", "Website Audits", "Redesign Strategy"],
  },
  {
    n: "03",
    title: "Digital Growth",
    body: "SEO, performance and conversion strategies designed to improve how your website performs.",
    items: ["SEO Strategy", "Conversion Rate Optimisation", "Website Performance", "Analytics & GA4"],
  },
  {
    n: "04",
    title: "Brand & Strategy",
    body: "Clear positioning and messaging that give your digital presence direction.",
    items: ["Brand Storytelling", "Positioning", "Visual Direction", "Content Strategy"],
  },
] as const;

/** Differentiators — specific commitments, not category labels. */
export const WHY_CLIENTS = [
  {
    title: "Business before design",
    body: "Every project starts by understanding the business problem — the design is the answer to it, not the starting point.",
  },
  {
    title: "Built around conversion",
    body: "Every page, interaction and journey is there to move a visitor closer to a meaningful action.",
  },
  {
    title: "Strategy and execution",
    body: "I don't just recommend the solution and hand over a document. I build it.",
  },
  {
    title: "Designed to scale",
    body: "Your digital experience should support where the business is going, not only where it is today.",
  },
] as const;

/** Beyond websites — ambition, without confusing today's offer. */
export const FUTURE_AREAS = [
  "Digital Products",
  "SaaS Platforms",
  "Growth Systems",
  "Business Automation",
  "Conversion Infrastructure",
] as const;

/** FAQ — an objection-handling system. Transparent, no invented pricing. */
export const FAQ = [
  {
    q: "What kind of projects do you take on?",
    a: "Website design and development, redesigns, WordPress and e-commerce builds, digital experience design, conversion optimisation and growth strategy — for businesses that treat their website as a commercial asset rather than a brochure.",
  },
  {
    q: "How are projects priced?",
    a: "Every project is priced on its scope, functionality and business goals. Once I understand what you need, I send a clear proposal setting out deliverables, timeline and investment — so there are no moving numbers once we start.",
  },
  {
    q: "How long does a project take?",
    a: "Most website projects run a few weeks from discovery to launch. The variables are scope and how quickly content and feedback come back — I'll give you a realistic timeline in the proposal, not an optimistic one.",
  },
  {
    q: "Do you work with international clients?",
    a: "Yes. I'm based in Lagos and work fully remote, with clients across time zones. Communication runs on a fixed rhythm — scheduled calls, written updates, and a single place to see where the project stands.",
  },
  {
    q: "What happens after launch?",
    a: "Launch is a milestone, not the finish line. After go-live I hand over the site properly, then focus on the part most projects skip: measuring what visitors actually do, and tuning speed, SEO and conversion based on it. Ongoing support can be arranged where it makes sense.",
  },
  {
    q: "Are you currently accepting new projects?",
    a: "Yes — I take on a limited number of projects at a time so each one gets real attention. Send through your project and I'll tell you honestly whether it's a good fit and when I could start.",
  },
] as const;

/** Enquiry form options. Budget bands describe the client's budget, not a price list. */
export const PROJECT_TYPES = [
  "New website",
  "Website redesign",
  "E-commerce store",
  "Landing page",
  "WordPress build",
  "UX / UI design",
  "Conversion or SEO improvement",
  "Not sure yet",
] as const;

export const BUDGET_RANGES = [
  "Under ₦500,000",
  "₦500,000 - ₦1,500,000",
  "₦1,500,000 - ₦3,000,000",
  "₦3,000,000 - ₦5,000,000",
  "₦5,000,000+",
  "Not sure yet",
] as const;

export const TIMELINES = [
  "As soon as possible",
  "Within 1 month",
  "Within 2-3 months",
  "Flexible",
] as const;

export const REFERRAL_SOURCES = [
  "Referral",
  "LinkedIn",
  "Instagram",
  "Google search",
  "Existing client",
  "Other",
] as const;
