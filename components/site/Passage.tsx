"use client";

/**
 * Moving between pages: the silk closes, the page changes behind it, and it
 * opens again. Only ordinary clicks on links to another page of this site are
 * included; new tabs, downloads, jump links, the back button and visitors who
 * ask for reduced motion are left alone. If a page is slow, the silk opens
 * anyway, so it can never trap anyone.
 */
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const CLOSE = 460;
const GIVE_UP = 4000;

export function Passage() {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const timer = useRef<number>(0);

  useEffect(() => {
    const curtain = ref.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calm.matches) return;
      const link = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname === location.pathname || /\.\w+$/.test(url.pathname)) return;
      if (!curtain.showPopover) return;
      e.preventDefault();
      if (curtain.dataset.state === "closed") return;
      if (!curtain.matches(":popover-open")) curtain.showPopover();
      curtain.getBoundingClientRect(); // Start from open, so the closing is seen.
      curtain.dataset.state = "closed";
      const go = url.pathname + url.search + url.hash;
      router.prefetch(go);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        router.push(go);
        timer.current = window.setTimeout(() => (curtain.dataset.state = "open"), GIVE_UP);
      }, CLOSE);
    }
    // Before React's own listener, so next/link sees the click as handled.
    addEventListener("click", onClick, true);
    return () => removeEventListener("click", onClick, true);
  }, [router]);

  useEffect(() => {
    const curtain = ref.current!;
    if (curtain.dataset.state !== "closed") return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => (curtain.dataset.state = "open"), 120);
  }, [pathname]);

  return (
    <div
      ref={ref}
      popover="manual"
      className="ds-passage"
      data-state="open"
      aria-hidden="true"
      onTransitionEnd={(e) => {
        if (e.currentTarget.dataset.state === "open" && e.currentTarget.matches(":popover-open")) e.currentTarget.hidePopover();
      }}
    >
      <i />
      <i />
    </div>
  );
}
