"use client";

/**
 * The change from one page to the next (decisions D17 and D19).
 *
 * A picture of a client website that leads to its case study grows into the
 * film at the top of that page, using the browser's own view transitions.
 * Every other change, and every browser without them, gets a short fade with a
 * line under the header. The first page never plays either, and both are
 * skipped for visitors who ask for reduced motion.
 */
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** What holds a picture and the link it belongs to, and the picture itself. */
const HOLDERS = ".ds-elev li, .ds-exhibit article, .ds-show article, .ds-case-onward";
const PICTURE = ".ds-elev-face, .ds-frame";
/** The screen stands still while the next page is fetched, so not for long. */
const PATIENCE = 800;
/** Nor for the film's still, which can also arrive during the movement. */
const STILL = 120;

export function Turn() {
  const pathname = usePathname();
  const router = useRouter();
  const from = useRef(pathname);
  const line = useRef<HTMLSpanElement>(null);
  const arrived = useRef<(() => void) | null>(null);

  // Before paint, so it listens from the moment the links themselves work.
  useBeforePaint(() => {
    const open = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="/work/"]');
      const picture = link?.closest(HOLDERS)?.querySelector<HTMLElement>(PICTURE);
      if (!link || !picture || arrived.current || !document.startViewTransition || still()) return;
      e.preventDefault(); // Next's Link leaves a prevented click alone.
      const root = document.documentElement;
      const href = link.getAttribute("href")!;
      picture.style.setProperty("view-transition-name", "ds-opening");
      picture.dataset.opened = "";
      root.dataset.opening = "from";
      const change = document.startViewTransition(async () => {
        const late = new Promise<"late">((done) => setTimeout(() => done("late"), PATIENCE));
        const result = await Promise.race([
          new Promise<void>((done) => {
            arrived.current = done;
            router.push(href);
          }),
          late,
        ]);
        arrived.current = null;
        picture.style.removeProperty("view-transition-name");
        delete picture.dataset.opened;
        if (result === "late") return change.skipTransition();
        root.dataset.opening = "to";
        const film = document.querySelector<HTMLImageElement>(".ds-case-film img");
        await Promise.race([film?.decode().catch(() => {}), new Promise((done) => setTimeout(done, STILL))]);
      });
      change.ready.catch(() => {}); // Skipped: the page changes without it.
      change.finished.finally(() => delete root.dataset.opening);
    };
    document.addEventListener("click", open, true);
    return () => document.removeEventListener("click", open, true);
  }, [router]);

  useBeforePaint(() => {
    if (from.current === pathname) return;
    from.current = pathname;
    if (arrived.current) return arrived.current();
    if (still()) return;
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
