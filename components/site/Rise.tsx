"use client";

/**
 * Large headlines rise into place line by line, and the courses under the
 * homepage are laid one at a time (decision D19). Each does it once.
 *
 * Text is never hidden waiting for this script: the page arrives complete, and
 * only headings still below the screen are held back, by the same code that
 * shows them. The lines are a copy laid over the real heading while it moves,
 * so the page React knows, and what a screen reader reads, stay as they were.
 */
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;
const REDUCED = "(prefers-reduced-motion: reduce)";
const EASE = "cubic-bezier(0.2, 0.7, 0.1, 1)";
/** The homepage title rises by CSS (home.css), so it needs no script. */
const TITLES = "main h1:not(#home-title), main h2, .ds-bedrock";
const COURSES = ".ds-strata li";

/** The heading's lines as it is set right now, or none if a word is broken. */
function linesOf(el: HTMLElement): Range[] {
  const lines: { range: Range; top: number }[] = [];
  const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = text.nextNode(); node; node = text.nextNode()) {
    for (const word of node.nodeValue!.matchAll(/\S+/g)) {
      const at = document.createRange();
      at.setStart(node, word.index);
      at.setEnd(node, word.index + word[0].length);
      const boxes = at.getClientRects();
      if (boxes.length !== 1) return [];
      const last = lines.at(-1);
      if (last && Math.abs(boxes[0].top - last.top) < boxes[0].height / 2) last.range.setEnd(node, at.endOffset);
      else lines.push({ range: at, top: boxes[0].top });
    }
  }
  return lines.map((l) => l.range);
}

/** A copy of one line, inside the same elements it has in the heading. */
function copy(line: Range, el: HTMLElement): Node {
  const common = line.commonAncestorContainer;
  let made: Node = line.cloneContents();
  for (let up = common instanceof Element ? common : common.parentElement!; up !== el; up = up.parentElement!) {
    const shell = up.cloneNode(false);
    shell.appendChild(made);
    made = shell;
  }
  return made;
}

function rise(el: HTMLElement, delay = 0) {
  const lines = el.querySelector("a, button, [id]") ? [] : linesOf(el);
  if (!lines.length) {
    el.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 900, delay, easing: EASE, fill: "backwards" });
    return;
  }
  const box = el.getBoundingClientRect();
  const height = parseFloat(getComputedStyle(el).lineHeight);
  const layer = document.createElement("ds-lines");
  layer.setAttribute("aria-hidden", "true");
  const made = lines.map((line) => {
    const at = line.getBoundingClientRect();
    const row = document.createElement("ds-line");
    row.style.top = `${at.top - box.top - (height - at.height) / 2}px`;
    row.style.left = `${at.left - box.left}px`;
    row.append(copy(line, el));
    return row;
  });
  layer.append(...made);
  el.append(layer);
  el.dataset.rising = "";
  // The edge it rises from stays still because the clip and the line move together.
  const moves = made.map((row, i) =>
    row.animate(
      [
        { transform: "translateY(115%)", clipPath: "inset(-20% -10% 95% -10%)" },
        { transform: "none", clipPath: "inset(-20% -10% -30% -10%)" },
      ],
      { duration: 1100, delay: delay + i * 95, easing: EASE, fill: "both" },
    ),
  );
  Promise.allSettled(moves.map((m) => m.finished)).then(() => {
    layer.remove();
    delete el.dataset.rising;
  });
}

function lay(el: HTMLElement, delay: number) {
  el.animate(
    [
      { clipPath: "inset(0 100% 0 0)", transform: "translateY(-14px)" },
      { clipPath: "inset(0 0 0 0)", transform: "none" },
    ],
    { duration: 900, delay, easing: EASE, fill: "backwards" },
  );
}

export function Rise() {
  const pathname = usePathname();
  const first = useRef(true);

  // The title of a page reached from another one is already on screen.
  useBeforePaint(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const title = document.querySelector<HTMLElement>("main h1:not(#home-title)");
    if (title && !matchMedia(REDUCED).matches && title.getBoundingClientRect().top < innerHeight) rise(title, 120);
  }, [pathname]);

  useEffect(() => {
    const reduced = matchMedia(REDUCED);
    if (reduced.matches) return;
    const waiting = new Set<HTMLElement>();
    let free = 0; // When the last course laid leaves room for the next thing.
    const seen = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting, boundingClientRect: at } of entries) {
          const el = target as HTMLElement;
          if (!waiting.has(el)) {
            // Already on screen or above it. No height means not drawn yet.
            if (isIntersecting || (at.height && at.top < innerHeight)) seen.unobserve(el);
            else {
              waiting.add(el);
              el.dataset.waiting = "";
            }
            continue;
          }
          if (!isIntersecting) continue;
          seen.unobserve(el);
          waiting.delete(el);
          delete el.dataset.waiting;
          if (at.bottom < 0) continue; // Jumped past: it is simply there.
          const now = performance.now();
          const delay = Math.max(0, free - now);
          if (el.matches(COURSES)) {
            lay(el, delay);
            free = now + delay + 130;
          } else if (el.matches(".ds-bedrock")) rise(el, delay && delay + 240);
          else rise(el);
        }
      },
      // Everything above the screen counts as seen, however the visitor got past it.
      { rootMargin: "1000000px 0px -10% 0px" },
    );
    for (const el of document.querySelectorAll<HTMLElement>(`${TITLES}, ${COURSES}`)) {
      if (!el.closest("form, dialog, .sr-only") && !el.matches(".sr-only")) seen.observe(el);
    }
    const stop = () => {
      seen.disconnect();
      waiting.forEach((el) => delete el.dataset.waiting);
      waiting.clear();
    };
    reduced.addEventListener("change", stop);
    return () => {
      reduced.removeEventListener("change", stop);
      stop();
    };
  }, [pathname]);

  return null;
}
