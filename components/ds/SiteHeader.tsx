"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { PRIMARY_NAV, UTILITY_NAV, type NavGroup } from "@/lib/ds/navigation";
import { Wordmark } from "./Logo";

function Chevron() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

const isCurrent = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/**
 * Site header (Board 17 header + Board 18 navigation rules).
 * - Think / Learn / Apply are disclosure buttons controlling one menu panel.
 * - Escape closes the open panel and returns focus to its button; a second
 *   Escape (or Escape with no panel) closes the compact menu and returns
 *   focus to the Menu toggle.
 * - Clicking outside, or navigating, closes everything.
 * - Below 768px the navigation collapses behind a Menu toggle.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [openGroup, setOpenGroup] = useState<NavGroup["id"] | null>(null);
  const [compactOpen, setCompactOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const groupRefs = useRef<Partial<Record<NavGroup["id"], HTMLButtonElement | null>>>({});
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

  const active = PRIMARY_NAV.find((g) => g.id === openGroup) ?? null;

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
            {PRIMARY_NAV.map((group) => (
              <button
                key={group.id}
                ref={(el) => {
                  groupRefs.current[group.id] = el;
                }}
                type="button"
                className="ds-nav-button"
                aria-expanded={openGroup === group.id}
                aria-controls={panelId}
                onClick={() => setOpenGroup((current) => (current === group.id ? null : group.id))}
              >
                {group.label}
                <Chevron />
              </button>
            ))}
            <span className="ds-nav-sep" aria-hidden="true" />
            {UTILITY_NAV.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="ds-nav-link"
                aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div id={panelId} className="ds-menu" hidden={!active}>
        {active ? (
          <div className="ds-wrap">
            <div className="ds-menu-grid">
              <div className="ds-menu-intro">
                <p className="ds-meta">{active.label}</p>
                <Link
                  href={active.href}
                  className="!border-0 !text-[22px] font-ds-display"
                  aria-current={isCurrent(pathname, active.href) ? "page" : undefined}
                >
                  {active.label}: overview
                </Link>
              </div>
              <ul className="ds-menu-links">
                {active.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} aria-current={isCurrent(pathname, link.href) ? "page" : undefined}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
