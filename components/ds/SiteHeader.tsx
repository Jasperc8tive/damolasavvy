"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Arrow } from "@/components/site/Arrow";
import type { LiveNav } from "@/lib/ds/live";
import { Wordmark } from "./Logo";

const trim = (p: string) => (p.length > 1 ? p.replace(/\/$/, "") : p);
const isCurrent = (pathname: string, href: string) => {
  const [p, h] = [trim(pathname), trim(href)];
  return p === h || (h !== "/" && p.startsWith(`${h}/`));
};

/**
 * Site header (decision D18): the wordmark, four links, one action and a Menu
 * button. It leaves while the page scrolls down and returns when it scrolls up
 * or something in it takes focus. The menu is a modal dialog that lists every
 * live destination at once, so the Think, Learn and Apply map is one click
 * away. The dialog element keeps focus inside, closes on Escape and returns
 * focus to the Menu button. Only live destinations are passed in (D9).
 */
export function SiteHeader({ main, primary, utility, action }: Omit<LiveNav, "legal">) {
  const pathname = usePathname();
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const current = (href: string) => (isCurrent(pathname, href) ? "page" : undefined);

  useEffect(() => menu.current?.close(), [pathname]);

  useEffect(() => {
    let last = scrollY;
    const move = () => {
      const y = scrollY;
      if (Math.abs(y - last) < 6) return;
      header.current?.toggleAttribute("data-away", y > last && y > 160);
      last = y;
    };
    addEventListener("scroll", move, { passive: true });
    return () => removeEventListener("scroll", move);
  }, []);

  return (
    <header ref={header} className="ds-header" onFocus={() => header.current?.removeAttribute("data-away")}>
      <div className="ds-wrap ds-header-bar">
        <Wordmark />
        <nav className="ds-nav" aria-label="Main">
          {main.map((link) => (
            <Link key={link.href} href={link.href} className="ds-nav-link" aria-current={current(link.href)}>
              {link.label}
            </Link>
          ))}
          <Link href={action.href} className="ds-nav-link ds-nav-action" aria-current={current(action.href)}>
            {action.label} <Arrow />
          </Link>
          <button type="button" className="ds-menu-button" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
            Menu
            <i aria-hidden="true" />
          </button>
        </nav>
      </div>

      <dialog
        ref={menu}
        className="ds-house"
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
            {[...main, action].map((link) => (
              <li key={link.href}>
                <Link href={link.href} aria-current={current(link.href)}>
                  <span>{link.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="ds-house-rest">
            {[...primary, { id: "more", label: "More", href: null, links: utility }].map((group) => (
              <div key={group.id}>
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
          </div>
        </nav>
      </dialog>
    </header>
  );
}
