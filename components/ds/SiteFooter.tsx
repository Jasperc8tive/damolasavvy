import Link from "next/link";
import type { NavLink } from "@/lib/ds/navigation";
import type { LiveGroup } from "@/lib/ds/live";
import { BRAND } from "@/lib/ds/taxonomy";
import { Wordmark } from "./Logo";

/**
 * Site footer (Board 17 footer, Board 18: groups reflow without hiding any
 * destination; single column at 360px and below). Only live destinations
 * are passed in (lib/ds/live.ts, decision D9).
 */
export function SiteFooter({ primary, utility, legal }: { primary: LiveGroup[]; utility: NavLink[]; legal: NavLink[] }) {
  const year = new Date().getFullYear();
  const listed = new Set(primary.flatMap((g) => g.links.map((l) => l.href)));
  const groups = [
    ...primary.map((g) => ({
      id: g.id,
      title: g.label,
      links: g.href ? [{ label: "Overview", href: g.href }, ...g.links] : g.links,
    })),
    { id: "more", title: "DamolaSavvy", links: [...utility.filter((l) => !listed.has(l.href)), ...legal] },
  ];

  return (
    <footer className="ds-footer">
      <div className="ds-wrap">
        <div className="ds-footer-grid">
          <div className="ds-footer-brand">
            <Wordmark />
            <p className="ds-meta">{BRAND.creativeDirection}</p>
            <p className="ds-signoff">{BRAND.signOff}</p>
          </div>
          {groups.map((group) => (
            <nav key={group.id} className="ds-footer-group" aria-labelledby={`footer-${group.id}`}>
              <h2 id={`footer-${group.id}`} className="ds-meta ds-footer-heading !font-ds-body !text-[13px] !tracking-normal">
                {group.title}
              </h2>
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
        <div className="ds-footer-base ds-between">
          <p className="ds-meta">
            © {year} {BRAND.fullName} · Lagos, Nigeria
          </p>
          <p className="ds-meta">
            {BRAND.author} · {BRAND.designation}
          </p>
        </div>
      </div>
    </footer>
  );
}
