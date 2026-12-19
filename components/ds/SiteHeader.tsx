"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { NavLink } from "@/lib/ds/navigation";
import type { LiveGroup } from "@/lib/ds/live";
import { BRAND } from "@/lib/ds/taxonomy";
import { Wordmark } from "./Logo";

function Chevron() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

const trim = (p: string) => (p.length > 1 ? p.replace(/\/$/, "") : p);
const isCurrent = (pathname: string, href: string) => {
  const [p, h] = [trim(pathname), trim(href)];
  return p === h || (h !== "/" && p.startsWith(`${h}/`));
};

/**
 * Site header (Board 17 header + Board 18 navigation rules).
 * - Think / Learn / Apply are disclosure buttons, each with its own panel
 *   directly below it (Damola's website source package). One opens at a time.
 * - Escape closes the open panel and returns focus to its button; a second
 *   Escape (or Escape with no panel) closes the compact menu and returns
 *   focus to the Menu toggle.
 * - Clicking outside, or navigating, closes everything.
 * - Below 768px the navigation collapses behind a Menu toggle.
 * - Only live destinations are passed in (lib/ds/live.ts, decision D9).
 */
export function SiteHeader({
  primary,
  utility,
  action,
}: {
  primary: LiveGroup[];
  utility: NavLink[];
  /** The one button at the end of the menu. */
  action?: NavLink;
}) {
  const pathname = usePathname();
  const [openGroup, setOpenGroup] = useState<LiveGroup["id"] | null>(null);
  const [compactOpen, setCompactOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const groupRefs = useRef<Partial<Record<LiveGroup["id"], HTMLButtonElement | null>>>({});
  const navId = useId();
  const panelId = useId();

  // Close on route change.
  useEffect(() => {
    setOpenGroup(null);
    setCompactOpen(false);
  }, [pathname]);

  // Close on outside click.
  useEffect(() => {
    if (!openGroup && !compactOpen) return;
    function onPointerDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpenGroup(null);
        setCompactOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [openGroup, compactOpen]);

  function onKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (e.key !== "Escape") return;
    if (openGroup) {
      const button = groupRefs.current[openGroup];
      setOpenGroup(null);
      button?.focus();
      e.stopPropagation();
      return;
    }
    if (compactOpen) {
      setCompactOpen(false);
      toggleRef.current?.focus();
      e.stopPropagation();
    }
  }

  return (
    <header ref={rootRef} className="ds-header" onKeyDown={onKeyDown}>
      <div className="ds-wrap">
        <div className="ds-header-bar">
          <Wordmark />

          <button
            ref={toggleRef}
            type="button"
            className="ds-btn ds-btn--outline ds-mobile-toggle"
            aria-expanded={compactOpen}
            aria-controls={navId}
            onClick={() => {
              setCompactOpen((open) => !open);
              setOpenGroup(null);
            }}
          >
            {compactOpen ? "Close" : "Menu"}
          </button>

          <nav id={navId} className="ds-nav" aria-label="Main" data-open={compactOpen}>
            {primary.map((group) => {
              const open = openGroup === group.id;
              const links = group.href ? [{ label: `${group.label}: overview`, href: group.href }, ...group.links] : group.links;
              return (
                <div key={group.id} className="ds-nav-group">
                  <button
                    ref={(el) => {
                      groupRefs.current[group.id] = el;
                    }}
                    type="button"
                    className="ds-nav-button"
                    aria-expanded={open}
                    aria-controls={`${panelId}-${group.id}`}
                    onClick={() => setOpenGroup((current) => (current === group.id ? null : group.id))}
                  >
                    {group.label}
                    <Chevron />
                  </button>
                  <ul id={`${panelId}-${group.id}`} className="ds-menu" hidden={!open}>
                    {links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} aria-current={isCurrent(pathname, link.href) ? "page" : undefined}>
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
            {utility.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="ds-nav-link"
                aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
            {action ? (
              <Link href={action.href} className="ds-btn ds-nav-action">
                {action.label}
                <svg className="ds-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <path d="M4 12L12 4M5 4h7v7" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </Link>
            ) : null}
          </nav>
        </div>
      </div>
      <div className="ds-wrap ds-context ds-meta" aria-hidden="true">
        <span>By {BRAND.fullName}</span>
        <span>Nigeria first, Africa in view</span>
      </div>
    </header>
  );
}
