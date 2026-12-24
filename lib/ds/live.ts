/**
 * Which routes exist right now (server only). Decision D9: unfinished pages
 * are never linked. A page is live when it is built and, for content-driven
 * routes, has something renderable (public in production; drafts too on the
 * local dev server, matching the routes themselves).
 */
import { getRenderable, getRenderableBySlug } from "@/lib/content/loader";
import { FOOTER_LEGAL, MAIN_NAV, PRIMARY_NAV, UTILITY_NAV, type NavGroup, type NavLink } from "./navigation";

/** Pages built in code. Add each one here when it launches. */
const STATIC_PAGES = ["/", "/expertise/", "/about/", "/start-here/", "/contact/", "/think/", "/learn/", "/apply/", "/search/"];

/** Standalone MDX pages (content/pages) and the route each one serves. */
export const STANDARD_PAGES = ["privacy", "terms", "editorial-policy"] as const;

export function liveRoutes(): Set<string> {
  const live = new Set(STATIC_PAGES);
  if (getRenderable("perspectives").length) live.add("/perspectives/");
  if (getRenderable("insights").length) live.add("/insights/");
  if (getRenderable("work").length) live.add("/work/");
  const resources = getRenderable("resources");
  if (resources.length) live.add("/resources/");
  for (const e of resources) live.add(e.href);
  const frameworks = getRenderable("frameworks");
  if (frameworks.length) live.add("/frameworks/");
  for (const e of frameworks) live.add(e.href);
  for (const type of ["tools", "advisory", "programme"] as const) for (const e of getRenderable(type)) live.add(e.href);
  for (const slug of STANDARD_PAGES) if (getRenderableBySlug("pages", slug)) live.add(`/${slug}/`);
  return live;
}

export function isLive(href: string): boolean {
  return liveRoutes().has(href);
}

/** A navigation group whose hub page may not exist yet (href null). */
export type LiveGroup = Omit<NavGroup, "href"> & { href: string | null };

export type LiveNav = { main: NavLink[]; primary: LiveGroup[]; utility: NavLink[]; legal: NavLink[]; action: NavLink };

/** Navigation with every link to a missing page removed; empty groups go too. */
export function liveNav(): LiveNav {
  const live = liveRoutes();
  const keep = (l: NavLink) => live.has(l.href);
  return {
    main: MAIN_NAV.filter(keep),
    primary: PRIMARY_NAV.map((g) => ({ ...g, href: live.has(g.href) ? g.href : null, links: g.links.filter(keep) })).filter(
      (g) => g.links.length > 0,
    ),
    utility: UTILITY_NAV.filter(keep),
    legal: FOOTER_LEGAL.filter(keep),
    action: { label: "Start a conversation", href: live.has("/advisory/") ? "/advisory/" : "/contact/" },
  };
}
