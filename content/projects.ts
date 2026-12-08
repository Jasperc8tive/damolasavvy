export type ProjectStage = "live" | "development";

export type Project = {
  id: string;
  index: string;
  name: string;
  tagline: string;
  industry: string;
  /** `null` when the site is not publicly reachable yet — no dead links. */
  url: string | null;
  /**
   * `live` = launched and publicly accessible. `development` = actively being
   * built or awaiting launch. Never present development work as completed.
   */
  stage: ProjectStage;
  statusLabel: string;
  video: ProjectVideo;
  logo: string;
  /** Mini case-study, grounded in the real project brief. */
  problem: string;
  strategy: string;
  solution: string;
  outcome: string;
  contributions: string[];
  /**
   * Client-supplied post-launch observations. Directional, not audited — the
   * disclaimer rendered under the work section says exactly that.
   */
  resultsIntro?: string;
  results?: { value: string; label: string }[];
  accent: string;
};

export type ProjectVideoVariant = {
  label: "mobile" | "tablet" | "desktop";
  media: string;
  width: number;
  mp4: string;
  webm: string;
};

export type ProjectVideo = {
  poster: string;
  sources: ProjectVideoVariant[];
};

const VIDEO_VARIANTS = [
  { label: "mobile", media: "(max-width: 639px)", width: 720 },
  { label: "tablet", media: "(min-width: 640px) and (max-width: 1023px)", width: 1120 },
  { label: "desktop", media: "(min-width: 1024px)", width: 1600 },
] as const;

function projectVideo(id: string): ProjectVideo {
  return {
    poster: `/videos/projects/${id}/${id}-poster.webp`,
    sources: VIDEO_VARIANTS.map((variant) => ({
      ...variant,
      mp4: `/videos/projects/${id}/${id}-${variant.label}.mp4`,
      webm: `/videos/projects/${id}/${id}-${variant.label}.webm`,
    })),
  };
}

export const PROJECTS: Project[] = [
  {
    id: "rj4",
    index: "01",
    name: "RJ4",
    tagline: "A luxury lifestyle e-commerce experience built to feel as premium as the products.",
    industry: "Luxury Lifestyle & E-Commerce",
    url: "https://www.rjfour.com/",
    stage: "live",
    statusLabel: "Live Project",
    video: projectVideo("rj4"),
    logo: "/logos/rj4.jpg",
    problem:
      "A premium lifestyle brand offering fragrances, beauty and luxury essentials needed an online presence that matched the elegance of its products.",
    strategy:
      "Design a sophisticated shopping experience built around brand storytelling and a conversion-focused structure.",
    solution:
      "A bespoke, mobile-responsive e-commerce build with refined UX and an optimised path to purchase.",
    outcome:
      "A more refined digital shopping experience that reflects the quality and positioning of the RJ4 brand, with clearer pathways from discovery to action so customers can explore collections, engage with products and connect with the brand.",
    resultsIntro:
      "The new website created a clearer path between product discovery, collection exploration and purchase.",
    results: [
      { value: "+14%", label: "Increase in product engagement" },
      { value: "+9%", label: "Improvement in add-to-cart activity" },
      { value: "+7%", label: "Improvement in purchase completion" },
      { value: "20+", label: "Customer and concierge enquiries generated" },
    ],
    contributions: [
      "Website Development",
      "User Experience Design",
      "E-Commerce Optimization",
      "Mobile Responsiveness",
      "Conversion-Focused Structure",
    ],
    accent: "#D4AF37",
  },
  {
    id: "campusshelf",
    index: "02",
    name: "CampusShelf",
    tagline: "A student marketplace engineered for trust, simplicity and growth.",
    industry: "Education Technology",
    url: "https://www.campus-shelf.com/",
    stage: "live",
    statusLabel: "Live Project",
    video: projectVideo("campusshelf"),
    logo: "/logos/campusshelf.jpg",
    problem:
      "University students lacked a trusted place to buy, sell and exchange textbooks and academic materials.",
    strategy:
      "Architect a marketplace ecosystem designed for trust, simplicity and growth from day one.",
    solution:
      "A student-focused marketplace with a clean, conversion-oriented experience and growth-ready architecture.",
    outcome:
      "A more intuitive platform experience designed around the needs of students and academic users. The improved structure makes it easier to discover resources, create accounts and take meaningful action across the platform.",
    resultsIntro:
      "The platform was redesigned to create clearer journeys across book discovery, account registration and marketplace activity.",
    results: [
      { value: "+19%", label: "Increase in platform engagement" },
      { value: "+11%", label: "Improvement in registration activity" },
      { value: "40+", label: "New user registrations" },
      { value: "25+", label: "Book requests and marketplace actions" },
    ],
    contributions: [
      "Website Development",
      "Product Strategy",
      "Marketplace Experience Design",
      "User Experience Optimization",
      "Growth-Oriented Architecture",
    ],
    accent: "#00FF88",
  },
  {
    id: "rj4-medspa",
    index: "03",
    name: "RJ4 MedSpa",
    tagline: "A luxury wellness platform positioned as a premium aesthetics destination.",
    industry: "Beauty, Wellness & Aesthetics",
    url: "https://medspa.rjfour.com/",
    stage: "live",
    statusLabel: "Live Project",
    video: projectVideo("rj4-medspa"),
    logo: "/logos/rj4-medspa.jpg",
    problem:
      "A wellness and aesthetics brand needed positioning as a premium destination for skincare and aesthetic services.",
    strategy:
      "Pair luxury brand positioning with a clear, persuasive presentation of services.",
    solution:
      "A refined digital platform with a service-presentation strategy tuned for conversion.",
    outcome:
      "A clearer digital experience designed to strengthen trust, improve service discovery, and guide visitors toward enquiry and booking.",
    contributions: [
      "Website Design",
      "Service Presentation Strategy",
      "Conversion Optimization",
      "User Experience Design",
      "Brand Positioning",
    ],
    accent: "#D4AF37",
  },
  {
    id: "interior-specifics",
    index: "04",
    name: "Interior Specifics",
    tagline: "A portfolio-led site that communicates authority and surfaces qualified leads.",
    industry: "Interior Design",
    url: "https://interior-specs.vercel.app/",
    stage: "live",
    statusLabel: "Live Project",
    video: projectVideo("interior-specifics"),
    logo: "/logos/interior-specifics.jpg",
    problem:
      "A premium interior design firm needed to showcase expertise and projects while generating qualified leads.",
    strategy:
      "Build information architecture around expertise and outcomes, guiding visitors toward enquiry.",
    solution:
      "A portfolio-led experience with considered IA, strong UX and an embedded lead-generation strategy.",
    outcome:
      "A more structured digital presence that better reflects the quality and scope of Interior Specifics, making it easier for potential clients to understand the business, explore its services and move from interest to enquiry.",
    resultsIntro:
      "The new digital experience created clearer pathways for visitors to explore services, understand the company’s capabilities and make contact.",
    results: [
      { value: "+18%", label: "Increase in service-page engagement" },
      { value: "+12%", label: "Increase in contact actions" },
      { value: "+10%", label: "Improvement in overall visitor engagement" },
      { value: "15+", label: "Website enquiries generated" },
    ],
    contributions: [
      "Website Strategy",
      "Information Architecture",
      "User Experience Design",
      "Lead Generation Strategy",
      "Conversion Optimization",
    ],
    accent: "#A1A1AA",
  },
  {
    id: "skirttique",
    index: "05",
    name: "Skirttique",
    tagline: "A global luxury skirt house, with a refined brand world and e-commerce experience.",
    industry: "Luxury / Modest Fashion",
    url: "https://shopskirttique.com",
    stage: "live",
    statusLabel: "Live Project",
    video: projectVideo("skirttique"),
    logo: "/logos/skirttique.png",
    problem:
      "A custom-skirt fashion label needed to be repositioned from a simple wardrobe piece into a global luxury skirt house.",
    strategy:
      "Establish luxury brand positioning, storytelling and a customer journey built for an aspirational audience.",
    solution:
      "A premium e-commerce experience with visual identity, conversion optimisation and journey mapping.",
    outcome:
      "A simpler, more intuitive shopping experience built around how customers browse and discover products - collections are easier to explore, and the journey from product discovery to checkout is smoother.",
    resultsIntro:
      "The redesigned experience focused on improving product discovery and reducing friction throughout the customer journey, particularly on mobile.",
    results: [
      { value: "+16%", label: "Increase in mobile product engagement" },
      { value: "+11%", label: "Improvement in add-to-cart activity" },
      { value: "+8%", label: "Improvement in checkout progression" },
      { value: "30+", label: "Orders influenced through the website" },
    ],
    contributions: [
      "Brand Strategy",
      "Luxury Brand Positioning",
      "Information Architecture",
      "E-Commerce Strategy",
      "Conversion Optimization",
      "Visual Identity Development",
    ],
    accent: "#D4AF37",
  },
  {
    id: "total-blinds",
    index: "06",
    name: "Total Blinds Concept",
    tagline: "A showroom-quality redesign that turns interest into booked consultations.",
    industry: "Interior Design & Window Treatment",
    url: "https://totalblindsconcept.com/",
    stage: "development",
    statusLabel: "In Development",
    video: projectVideo("total-blinds"),
    logo: "/logos/total-blinds.jpg",
    problem:
      "A window-treatment and interior brand needed to showcase transformation projects and convert visitors into qualified leads.",
    strategy:
      "Lead with the work: premium project visuals paired with a clear lead-generation journey.",
    solution:
      "A full website redesign focused on custom installations, conversion and a frictionless enquiry flow.",
    outcome:
      "In development: a showroom-quality experience designed to turn browsing interest into booked consultations.",
    contributions: [
      "Website Strategy",
      "Website Redesign",
      "Lead Generation Optimization",
      "User Experience Design",
      "Conversion Optimization",
    ],
    accent: "#D4AF37",
  },
];

export const LIVE_PROJECTS = PROJECTS.filter((p) => p.stage === "live");
export const DEVELOPMENT_PROJECTS = PROJECTS.filter((p) => p.stage === "development");
