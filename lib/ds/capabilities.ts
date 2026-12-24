/**
 * The four capabilities, worded by the master redesign directive (section 05
 * of the homepage). `scope` lists terms from the case studies' own scope
 * lists (content/work/), so the projects shown under a capability are the ones
 * whose recorded scope includes it, never a claim made here.
 */
export type Capability = { id: string; name: string; text: string; scope: string[] };

export const CAPABILITIES: Capability[] = [
  {
    id: "website-architecture",
    name: "Website Architecture",
    text: "Digital experiences designed around business objectives, audience needs, technical performance and commercial outcomes.",
    scope: [
      "Website Strategy",
      "Website Architecture",
      "Information Architecture",
      "Website Design",
      "Website Development",
      "Website Redesign",
      "E-Commerce Strategy",
      "Mobile Responsiveness",
    ],
  },
  {
    id: "brand-and-strategic-thinking",
    name: "Brand & Strategic Thinking",
    text: "Positioning, differentiation, audience intelligence and meaningful brand communication.",
    scope: ["Brand Strategy", "Brand Identity", "Brand Positioning", "Luxury Brand Positioning", "Visual Identity Development", "Product Strategy", "Service Presentation Strategy"],
  },
  {
    id: "search-and-digital-growth",
    name: "Search & Digital Growth",
    text: "Search visibility, content architecture, discoverability and sustainable digital growth.",
    scope: ["Local SEO", "SEO Content", "Web Content", "Content", "Content Planning", "Digital Marketing Strategy", "Paid Advertising", "Growth-Oriented Architecture"],
  },
  {
    id: "consumer-and-conversion-intelligence",
    name: "Consumer & Conversion Intelligence",
    text: "Understanding human behaviour and translating that understanding into more effective customer experiences.",
    scope: [
      "User Experience Design",
      "User Experience Optimization",
      "Conversion Optimization",
      "Conversion-Focused Structure",
      "E-Commerce Optimization",
      "Lead Generation Strategy",
      "Lead Generation Optimization",
      "Marketplace Experience Design",
      "Guest Communication",
    ],
  },
];

/** The projects whose scope includes this capability, and the matching terms. */
export function projectsFor<T extends { data: { scope: string[] } }>(capability: Capability, work: T[]) {
  return work.flatMap((entry) => {
    const terms = entry.data.scope.filter((s) => capability.scope.includes(s));
    return terms.length ? [{ entry, terms }] : [];
  });
}
