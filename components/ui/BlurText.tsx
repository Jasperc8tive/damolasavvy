"use client";

import { createElement, ElementType, useEffect, useRef, useState } from "react";
import { useGSAP } from "@/hooks/useGSAP";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useIsDesktop } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";
import SplitType from "split-type";

type Props = {
  children: string;
  as?: ElementType;
  className?: string;
  type?: "words" | "chars" | "lines";
  delay?: number;
  stagger?: number;
  /** play immediately on mount instead of on scroll (hero) */
  immediate?: boolean;
};

/** Longest the text may stay hidden before we give up and just show it. */
const FAILSAFE_MS = 2500;

/**
 * Blur-resolve text: each unit starts blurred + slightly displaced and snaps
 * into focus. Falls back to plain static text under reduced motion.
 *
 * Reveal is driven by an IntersectionObserver, NOT a GSAP ScrollTrigger.
 * ScrollTrigger computes its start position once, and this page's six lazy
 * videos change the document height after that — stale positions meant a
 * heading could be scrolled past without its trigger ever firing, leaving copy
 * permanently invisible ("Three parts of" with no "one system.").
 *
 * On top of that there is a failsafe: if the tween has not run shortly after
 * the element is armed, the text is shown unconditionally. Hidden-by-default
 * content must never depend on an animation succeeding.
 */
export function BlurText({
  children,
  as = "div",
  className,
  type = "words",
  delay = 0,
  stagger = 0.05,
  immediate = false,
}: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  const isDesktop = useIsDesktop();
  const [armed, setArmed] = useState(immediate);

  useEffect(() => {
    const el = ref.current;
    if (immediate || reduced || !el) return;

    if (typeof IntersectionObserver === "undefined") {
      setArmed(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Arm when the element comes into view — or when it has already gone
        // past above it. A fast scroll (or an anchor jump deep into the page)
        // can carry a heading across the viewport without an intersecting
        // frame; without this branch it would stay hidden forever.
        const scrolledPast = entry.boundingClientRect.bottom <= 0;
        if (!entry.isIntersecting && !scrolledPast) return;
        setArmed(true);
        observer.disconnect();
      },
      // Roughly the old "top 85%" trigger point, but observed rather than computed.
      { rootMargin: "0px 0px -12% 0px", threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate, reduced]);

  /**
   * Backstop for the observer's blind spot. An IntersectionObserver only
   * reports *transitions*: if a fast scroll or an anchor jump carries an
   * element from below the viewport to above it without ever intersecting,
   * no callback fires at all — and the copy stays hidden for good.
   *
   * This listener detaches the moment the element arms, so in normal scrolling
   * the observer above still does the work and this costs nothing.
   */
  useEffect(() => {
    const el = ref.current;
    if (armed || reduced || !el) return;

    let frame = 0;
    const check = () => {
      frame = 0;
      if (el.getBoundingClientRect().top < window.innerHeight) setArmed(true);
    };
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(check);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [armed, reduced]);

  /**
   * Last line of defence: once armed, reveal the element whatever happened to
   * the tween. Only runs after arming — an element that is still far off-screen
   * is invisible for a good reason, and force-revealing it early would kill the
   * animation for anyone who lingers near the top of the page.
   */
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !armed) return;

    const timer = window.setTimeout(() => {
      if (el.dataset.revealed === "true") return;
      el.style.opacity = "1";
      el.style.visibility = "visible";
      el.style.filter = "none";
      el.querySelectorAll<HTMLElement>(".word, .char, .line").forEach((unit) => {
        unit.style.opacity = "1";
        unit.style.filter = "none";
        unit.style.transform = "none";
      });
    }, FAILSAFE_MS);

    return () => window.clearTimeout(timer);
  }, [armed, reduced]);

  useGSAP(() => {
    const el = ref.current;
    if (!el || reduced || !armed) return;
    if (immediate && !isDesktop) return;

    const splitTypes =
      type === "lines" ? "lines" : type === "words" ? "words" : "words,chars";
    const split = new SplitType(el, { types: splitTypes as never, tagName: "span" });
    const targets =
      type === "lines" ? split.lines : type === "words" ? split.words : split.chars;

    if (!targets || !targets.length) {
      // Splitting produced nothing — show the text rather than hiding it.
      gsap.set(el, { autoAlpha: 1 });
      el.dataset.revealed = "true";
      return;
    }

    // Keep words intact (inline-block) so char-splitting never breaks mid-word.
    split.words?.forEach((w) => {
      w.style.display = "inline-block";
    });
    targets.forEach((t) => {
      t.style.display = "inline-block";
      t.style.willChange = "transform, filter, opacity";
    });

    gsap.set(el, { autoAlpha: 1 });

    const tween = gsap.from(targets, {
      filter: "blur(14px)",
      opacity: 0,
      yPercent: 60,
      duration: 1,
      ease: "power3.out",
      stagger,
      delay,
      onComplete: () => {
        el.dataset.revealed = "true";
        targets.forEach((t) => {
          t.style.willChange = "auto";
        });
      },
    });

    return () => {
      tween.kill();
      split.revert();
    };
  }, [armed, immediate, isDesktop, reduced, children]);

  return createElement(
    as,
    {
      ref,
      className: cn(reduced || immediate ? "" : "pre-reveal", className),
    },
    children
  );
}
