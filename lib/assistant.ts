/**
 * "Ask Damola": a scripted assistant. It has no model behind it and no network
 * call. Every answer is assembled from content already published on this site
 * (FAQ, services, process, projects, contact details), so it can never state a
 * price, a date or a result that the site itself does not state.
 */
import { SITE, CALENDLY_ENABLED } from "@/lib/constants";
import {
  FAQ,
  SERVICE_CATEGORIES,
  PROCESS_PHASES,
  BUDGET_RANGES,
} from "@/content/site-content";
import { PROJECTS, LIVE_PROJECTS, DEVELOPMENT_PROJECTS } from "@/content/projects";

export type AssistantLink = { label: string; href: string; external?: boolean };
export type AssistantAnswer = { text: string; links?: AssistantLink[] };

const faq = (startsWith: string) =>
  FAQ.find((f) => f.q.toLowerCase().startsWith(startsWith.toLowerCase()))?.a ?? "";

const START: AssistantLink = { label: "Start a project", href: "#enquiry" };
const WHATSAPP: AssistantLink = { label: "WhatsApp", href: SITE.whatsapp, external: true };
const CALL: AssistantLink[] = CALENDLY_ENABLED
  ? [{ label: "Book a 30-minute call", href: SITE.calendly, external: true }]
  : [];

type Intent = {
  id: string;
  keywords: string[];
  answer: () => AssistantAnswer;
};

const projectIntents: Intent[] = PROJECTS.map((p) => ({
  id: `project-${p.id}`,
  // The full name scores highest, so "RJ4 MedSpa" never resolves to "RJ4".
  keywords: [p.name.toLowerCase(), p.id.replace(/-/g, " ")],
  answer: () => ({
    text: `${p.name} (${p.industry}). ${p.tagline} Status: ${p.statusLabel.toLowerCase()}. ${p.outcome}`,
    links: [
      { label: `${p.name} case study`, href: "#work" },
      ...(p.url && p.stage === "live"
        ? [{ label: `Visit ${p.name}`, href: p.url, external: true }]
        : []),
    ],
  }),
}));

const INTENTS: Intent[] = [
  ...projectIntents,
  {
    id: "pricing",
    keywords: ["price", "pricing", "cost", "budget", "charge", "fee", "how much", "quote", "naira", "₦", "rate", "afford"],
    answer: () => ({
      text: `${faq("How are projects priced")} On the enquiry form you can pick a budget band, from ${BUDGET_RANGES[0].toLowerCase()} to ${BUDGET_RANGES[BUDGET_RANGES.length - 2]}, or say you’re not sure yet.`,
      links: [START],
    }),
  },
  {
    id: "timeline",
    keywords: ["how long", "timeline", "time", "weeks", "deadline", "fast", "quick", "duration", "when can"],
    answer: () => ({ text: faq("How long does a project take"), links: [START] }),
  },
  {
    id: "available",
    keywords: ["available", "availability", "accepting", "taking on", "open to", "capacity", "free to"],
    answer: () => ({ text: faq("Are you currently accepting"), links: [START, ...CALL] }),
  },
  {
    id: "international",
    keywords: ["international", "abroad", "remote", "uk", "us", "usa", "europe", "canada", "time zone", "timezone", "outside nigeria", "overseas"],
    answer: () => ({ text: faq("Do you work with international"), links: [START, ...CALL] }),
  },
  {
    id: "after-launch",
    keywords: ["after launch", "support", "maintenance", "maintain", "update", "hosting", "aftercare", "ongoing"],
    answer: () => ({ text: faq("What happens after launch"), links: [START] }),
  },
  {
    id: "services",
    keywords: ["service", "services", "what do you do", "what do you build", "offer", "help with", "wordpress", "elementor", "ecommerce", "e-commerce", "shop", "store", "landing page", "seo", "ux", "ui", "design", "redesign", "brand", "conversion", "analytics", "develop"],
    answer: () => ({
      text: `${faq("What kind of projects")} In practice that’s four kinds of work: ${SERVICE_CATEGORIES.map(
        (s) => `${s.title.toLowerCase()} (${s.body.charAt(0).toLowerCase()}${s.body.slice(1, -1)})`
      ).join("; ")}.`,
      links: [{ label: "Services", href: "#services" }, START],
    }),
  },
  {
    id: "process",
    keywords: ["process", "how do you work", "steps", "approach", "method", "workflow", "phases", "start working", "how does it work"],
    answer: () => ({
      text: `Every project runs through four phases. ${PROCESS_PHASES.map(
        (p) => `${p.phase}: ${p.body}`
      ).join(" ")}`,
      links: [{ label: "The process", href: "#process" }],
    }),
  },
  {
    id: "work",
    keywords: ["work", "portfolio", "projects", "examples", "clients", "case stud", "previous", "live", "built", "show me"],
    answer: () => ({
      text: `Live now: ${LIVE_PROJECTS.map((p) => p.name).join(", ")}. In development: ${DEVELOPMENT_PROJECTS.map(
        (p) => p.name
      ).join(", ")}. Ask about any of them by name, or open the work section to see each one running.`,
      links: [{ label: "See the work", href: "#work" }],
    }),
  },
  {
    id: "results",
    keywords: ["result", "results", "roi", "conversion rate", "metrics", "numbers", "impact", "increase", "performance data"],
    answer: () => ({
      text:
        "Four clients shared post-launch observations, and they’re on their case studies: RJ4, CampusShelf, Interior Specifics and Skirttique. They are indicative and directional, based on post-launch activity, not audited figures.",
      links: [{ label: "See the case studies", href: "#work" }],
    }),
  },
  {
    id: "contact",
    keywords: ["contact", "email", "mail", "phone", "whatsapp", "call", "reach", "talk", "meeting", "book", "calendly", "hire", "get in touch"],
    answer: () => ({
      text: `Email ${SITE.email}, or WhatsApp ${SITE.phoneDisplay}.${
        CALENDLY_ENABLED ? " You can also book a 30-minute intro call." : ""
      } The quickest route is the enquiry form: it asks the questions I’d ask on a first call.`,
      links: [START, WHATSAPP, ...CALL],
    }),
  },
  {
    id: "location",
    keywords: ["where", "location", "based", "lagos", "nigeria", "city", "country"],
    answer: () => ({
      text: `I’m based in ${SITE.location} and work fully remote. ${faq("Do you work with international")}`,
    }),
  },
  {
    id: "about",
    keywords: ["who are you", "about", "damola", "yourself", "background", "experience", "who is"],
    answer: () => ({
      text: `${SITE.description} ${SITE.credibility}`,
      links: [{ label: "See the work", href: "#work" }],
    }),
  },
  {
    id: "greeting",
    keywords: ["hi", "hello", "hey", "good morning", "good afternoon", "good evening"],
    answer: () => ({
      text: "Hi. Ask me about services, pricing, timelines, the process, or any project on this page by name.",
    }),
  },
];

/** Suggested first questions, shown as chips. */
export const SUGGESTIONS = [
  "What do you build?",
  "How is pricing worked out?",
  "How long does a project take?",
  "Which projects are live?",
  "Do you work with international clients?",
  "How do we start?",
] as const;

function normalise(input: string) {
  return ` ${input.toLowerCase().replace(/[^\p{L}\p{N}₦\s-]/gu, " ").replace(/\s+/g, " ").trim()} `;
}

/** Score each intent by matched keywords; longer phrases weigh more. */
export function answer(question: string): AssistantAnswer {
  const q = normalise(question);
  if (q.trim().length === 0) {
    return { text: "Type a question, or pick one of the suggestions." };
  }

  let best: { intent: Intent; score: number } | null = null;
  for (const intent of INTENTS) {
    let score = 0;
    for (const kw of intent.keywords) {
      const k = kw.toLowerCase();
      // Short keywords must match a whole word ("ui" should not match "build").
      const hit = k.length <= 3 ? q.includes(` ${k} `) : q.includes(k);
      if (hit) score += k.split(" ").length * 2 + k.length / 10;
    }
    if (score > 0 && (!best || score > best.score)) best = { intent, score };
  }

  if (best) {
    if (best.intent.id === "contact" && /start|begin|kick off|next step/.test(q)) {
      return startAnswer();
    }
    return best.intent.answer();
  }
  if (/start|begin|kick off|next step|get going/.test(q)) return startAnswer();

  return {
    text:
      "That isn’t covered on this site, and I’d rather not guess. Send it to me directly and I’ll answer it properly.",
    links: [START, WHATSAPP],
  };
}

function startAnswer(): AssistantAnswer {
  return {
    text:
      "Send the enquiry form: what you’re building, where the business is today and what you need the website to do. I reply with an honest read on fit and timing, then a proposal with deliverables, timeline and investment.",
    links: [START, ...CALL, WHATSAPP],
  };
}
