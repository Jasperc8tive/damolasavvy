"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { NavLink } from "@/lib/ds/navigation";
import type { LiveGroup } from "@/lib/ds/live";
import { Wordmark } from "./Logo";

const trim = (p: string) => (p.length > 1 ? p.replace(/\/$/, "") : p);
const isCurrent = (pathname: string, href: string) => {
  const [p, h] = [trim(pathname), trim(href)];
  return p === h || (h !== "/" && p.startsWith(`${h}/`));
};

/**
 * Site header (decision D16): the wordmark, two links, one action and a Menu
 * button. The menu is a modal dialog lined with silk that lists every live
 * destination at once, so nothing is behind a second click. The dialog element
 * keeps focus inside, closes on Escape and returns focus to the Menu button.
 * Only live destinations are passed in (lib/ds/live.ts, decision D9).
 */
export function SiteHeader({ primary, utility, action }: { primary: LiveGroup[]; utility: NavLink[]; action?: NavLink }) {
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const current = (href: string) => (isCurrent(pathname, href) ? "page" : undefined);

  useEffect(() => menu.current?.close(), [pathname]);

  return (
    <header className="ds-header">
      <div className="ds-wrap ds-header-bar">
        <Wordmark />
        <nav className="ds-nav" aria-label="Main">
          {utility
            .filter((l) => l.href !== "/search/")
            .map((link) => (
              <Link key={link.href} href={link.href} className="ds-nav-link" aria-current={current(link.href)}>
                {link.label}
              </Link>
            ))}
          {action ? (
            <Link href={action.href} className="ds-nav-link ds-nav-action" aria-current={current(action.href)}>
              {action.label}
            </Link>
          ) : null}
          <button type="button" className="ds-menu-button" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
            Menu
            <i aria-hidden="true" />
          </button>
        </nav>
      </div>

      <dialog
        ref={menu}
        className="ds-house ds-dark ds-silk"
        aria-label="Menu"
        onClick={(e) => {
          // A link to the page already open changes nothing else, so close here.
          if ((e.target as Element).closest("a")?.pathname === pathname) menu.current?.close();
        }}
      >
        <div className="ds-wrap ds-header-bar">
          <span className="ds-logo" aria-hidden="true">
            DamolaSavvy<b>.</b>
          </span>
          <button type="button" className="ds-menu-button" onClick={() => menu.current?.close()}>
            Close
            <i aria-hidden="true" data-close="" />
          </button>
        </div>
        <nav className="ds-wrap ds-house-map" aria-label="Whole site">
          <ul className="ds-house-lead">
            {(action ? [utility[0], action, ...utility.slice(1)] : utility).map((link) => (
              <li key={link.href}>
                <Link href={link.href} aria-current={current(link.href)}>
                  <span>{link.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          {primary.map((group) => (
            <div key={group.id} className="ds-house-group">
              <h2>
                {group.href ? (
                  <Link href={group.href} aria-current={current(group.href)}>
                    {group.label}
                  </Link>
                ) : (
                  group.label
                )}
              </h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} aria-current={trim(pathname) === trim(link.href) ? "page" : undefined}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </dialog>
    </header>
  );
}
