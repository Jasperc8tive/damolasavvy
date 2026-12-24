"use client";

/**
 * The change from one page to the next: a line crosses under the header while
 * the new page settles in. Nothing waits for it, the first page never plays
 * it, and it is skipped for visitors who ask for reduced motion.
 */
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Turn() {
  const pathname = usePathname();
  const from = useRef(pathname);
  const line = useRef<HTMLSpanElement>(null);

  useBeforePaint(() => {
    if (from.current === pathname) return;
    from.current = pathname;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const easing = "cubic-bezier(0.22, 0.8, 0.26, 1)";
    document.getElementById("main")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing });
    line.current?.animate(
      [
        { transform: "scaleX(0)", opacity: 1 },
        { transform: "scaleX(1)", opacity: 1, offset: 0.7 },
        { transform: "scaleX(1)", opacity: 0 },
      ],
      { duration: 760, easing },
    );
  }, [pathname]);

  return <span ref={line} className="ds-turn" aria-hidden="true" />;
}
