"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type Props = {
  value: number;
  suffix?: string;
  duration?: number;
  className?: string;
};

/**
 * Count-up number that animates once on first view.
 *
 * The real value is rendered on the server and is the resting state — the
 * count-up is a pure enhancement layered on top. This is deliberate: the
 * previous version started at 0 and only reached `value` once an
 * IntersectionObserver fired, so any condition that stopped the observer
 * (a background/hidden tab at load, a hydration failure, JS disabled, a
 * crawler) left a permanent "0+" on the page. Zero is never rendered now
 * unless the animation is genuinely running.
 */
export function Counter({ value, suffix = "", duration = 1800, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const played = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || played.current) return;
    if (typeof IntersectionObserver === "undefined") return;

    let raf = 0;

    const run = () => {
      if (played.current) return;
      played.current = true;

      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min((now - start) / duration, 1);
        // easeOutExpo
        const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
        setDisplay(Math.round(eased * value));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const rect = el.getBoundingClientRect();
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

    // Already on screen (or the viewport can't be measured — hidden tab, zero
    // height): leave the true value in place rather than risk stranding a 0.
    if (!viewportHeight || rect.top < viewportHeight) {
      return;
    }

    // Below the fold: safe to rewind to 0 and count up when it scrolls in.
    setDisplay(0);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        run();
      },
      { threshold: 0, rootMargin: "0px 0px -15% 0px" }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration, reduced]);

  return (
    <span ref={ref} className={className}>
      {display}
      {suffix}
    </span>
  );
}
