"use client";

import { createElement, useRef, type ElementType } from "react";
import { useGSAP } from "@/hooks/useGSAP";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

/**
 * A statement whose words fill from quiet grey to ink as it scrolls through
 * the viewport. The grey already passes 3:1 at display size, so the copy is
 * readable before, during and without the effect; reduced motion shows ink.
 */
export function ScrollFill({
  children,
  as = "p",
  className,
}: {
  children: string;
  as?: ElementType;
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const words = children.split(" ");

  useGSAP(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const units = el.querySelectorAll<HTMLElement>("[data-w]");
    gsap.fromTo(
      units,
      { color: "var(--color-quiet)" },
      {
        color: "var(--color-ink)",
        ease: "none",
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: 0.4 },
      }
    );
  }, [reduced, children]);

  return createElement(
    as,
    { ref, className: cn("font-display font-semibold", className) },
    words.map((w, i) => (
      <span key={i} data-w className={reduced ? "" : "text-quiet"}>
        {w}
        {i < words.length - 1 ? " " : ""}
      </span>
    ))
  );
}
