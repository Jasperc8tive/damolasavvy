/**
 * DamolaSavvy navigation. Labels and destinations follow the Stage 10 URL map
 * (knowledge/10.md) and decision D10 for the self-assessment. Hrefs use the
 * trailing-slash form (decision T1). Most destinations arrive in later phases:
 * lib/ds/live.ts drops every link whose page does not exist yet (D9: unfinished
 * pages are never linked), so this file can list the whole map.
 */
export type NavLink = { label: string; href: string };

export type NavGroup = {
  id: "think" | "learn" | "apply";
  label: string;
  /** Hub page for the pathway. */
  href: string;
  links: NavLink[];
};

export const PRIMARY_NAV: NavGroup[] = [
  {
    id: "think",
    label: "Think",
    href: "/think/",
    links: [
      { label: "Perspectives", href: "/perspectives/" },
      { label: "Knowledge Library", href: "/insights/" },
      { label: "Research", href: "/research/" },
      { label: "Conversations", href: "/conversations/" },
    ],
  },
  {
    id: "learn",
    label: "Learn",
    href: "/learn/",
    links: [
      { label: "Start Here", href: "/start-here/" },
      { label: "Frameworks", href: "/frameworks/" },
      { label: "Digital Disconnect Theory", href: "/research/digital-disconnect/" },
      { label: "Connected Growth Framework", href: "/frameworks/connected-growth/" },
    ],
  },
  {
    id: "apply",
    label: "Apply",
    href: "/apply/",
    links: [
      { label: "Resources", href: "/resources/" },
      { label: "Self-assessment", href: "/tools/digital-alignment-self-assessment/" },
      { label: "Selected Work", href: "/work/" },
      { label: "Advisory", href: "/advisory/" },
    ],
  },
];

/** The header (decision D18). "Thinking" opens the Think pathway. */
export const MAIN_NAV: NavLink[] = [
  { label: "Work", href: "/work/" },
  { label: "Expertise", href: "/expertise/" },
  { label: "Thinking", href: "/think/" },
  { label: "About", href: "/about/" },
];

export const UTILITY_NAV: NavLink[] = [
  { label: "Search", href: "/search/" },
  { label: "Contact", href: "/contact/" },
  { label: "Newsletter", href: "/newsletter/" },
];

export const FOOTER_LEGAL: NavLink[] = [
  { label: "Editorial Policy", href: "/editorial-policy/" },
  { label: "Privacy", href: "/privacy/" },
  { label: "Terms", href: "/terms/" },
];
