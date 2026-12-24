import Link from "next/link";
import { Arrow } from "@/components/site/Arrow";
import { SITE } from "@/lib/constants";
import type { LiveNav } from "@/lib/ds/live";
import { BRAND } from "@/lib/ds/taxonomy";

/**
 * Site footer (Board 17 footer, Board 18: groups reflow without hiding any
 * destination). The wordmark is the last course of the page. Only live
 * destinations are passed in (lib/ds/live.ts, decision D9).
 */
export function SiteFooter({ main, primary, utility, legal }: LiveNav) {
  const groups = [
    { id: "site", title: "Website", links: [...main, ...utility] },
    ...primary.map((g) => ({
      id: g.id,
      title: g.label,
      links: g.href ? [{ label: "Overview", href: g.href }, ...g.links] : g.links,
    })),
  ];

  return (
    <footer className="ds-footer ds-dark">
      <div className="ds-wrap">
        <div className="ds-footer-top">
          <p className="ds-signoff">{BRAND.signOff}</p>
          <address>
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            <a href={SITE.linkedin} rel="noopener noreferrer">
              LinkedIn <Arrow />
            </a>
            <span>{SITE.location}</span>
          </address>
        </div>
        <div className="ds-footer-grid">
          {groups.map((group) => (
            <nav key={group.id} aria-labelledby={`footer-${group.id}`}>
              <h2 id={`footer-${group.id}`}>{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="ds-footer-mark" aria-hidden="true">
          DamolaSavvy<b>.</b>
        </p>
        <div className="ds-footer-base">
          <p>
            © {new Date().getFullYear()} {BRAND.fullName}, {BRAND.designation}
          </p>
          <ul>
            {legal.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
            <li>
              <a href="#top">Back to top</a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
