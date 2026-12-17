import Link from "next/link";
import { FOOTER_LEGAL, PRIMARY_NAV, UTILITY_NAV } from "@/lib/ds/navigation";
import { BRAND } from "@/lib/ds/taxonomy";
import { Wordmark } from "./Logo";

/**
 * Site footer (Board 17 footer, Board 18: groups reflow without hiding any
 * destination; single column at 360px and below).
 */
export function SiteFooter() {
  const year = new Date().getFullYear();
  const groups = [
    ...PRIMARY_NAV.map((g) => ({ id: g.id, title: g.label, links: [{ label: "Overview", href: g.href }, ...g.links] })),
    { id: "more", title: "DamolaSavvy", links: [...UTILITY_NAV, ...FOOTER_LEGAL] },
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
              <h2 id={`footer-${group.id}`} className="ds-meta ds-footer-heading !font-ds-mono !text-[12px] !tracking-[.06em]">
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
