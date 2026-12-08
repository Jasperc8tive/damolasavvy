export const SITE = {
  name: "Damola Doyin",
  fullName: "Damola Doyin Felix",
  title: "Damola Doyin — Website Developer & Digital Experience Designer",
  roles: ["Website Developer", "Digital Experience Designer", "Growth Strategist"],
  tagline: "I build strategic digital experiences for ambitious brands ready to grow.",
  description:
    "Damola Doyin is a Website Developer and Digital Experience Designer building strategic websites for ambitious brands, combining strategy, user experience, development and conversion to drive measurable business growth.",
  intro:
    "From strategy and user experience to development and conversion, I create websites designed to build trust, move people, and drive measurable business growth.",
  /** One-line credibility statement — grounded in the six real case studies below. */
  credibility:
    "Building digital experiences across wellness, e-commerce, interiors, technology and lifestyle.",
  est: "2021",
  url: "https://damolasavvy.vercel.app",
  location: "Lagos, Nigeria",
  timezone: "Africa/Lagos",
  email: "damdoyin123@gmail.com",
  phone: "+2349033454812",
  phoneDisplay: "+234 903 345 4812",
  whatsapp: "https://wa.me/2349033454812",
  linkedin: "https://www.linkedin.com/in/damoladoyin/",
  calendly: "https://calendly.com/jaspercreatives/30min",
  ogImage: "/opengraph-image",
} as const;

/**
 * Calendly only ever renders when a real, non-placeholder link is configured.
 * Keep this derived — never hard-code `true`.
 */
export const CALENDLY_ENABLED =
  typeof SITE.calendly === "string" && /^https:\/\/calendly\.com\/.+\/.+/.test(SITE.calendly);

/**
 * Hero picture. Set to a portrait or a short video of Damola once supplied
 * (put the file in /public/hero/). Until then the hero shows a real launched
 * project playing, never an empty placeholder.
 */
export const HERO_MEDIA: null | { type: "image" | "video"; src: string; alt: string; poster?: string } = null;

/** Menu links (anchor to section ids). */
export const MENU_LINKS = [
  { id: "work", label: "Work" },
  { id: "services", label: "Services" },
  { id: "process", label: "Process" },
  { id: "stories", label: "Client Stories" },
  { id: "contact", label: "Contact" },
] as const;
