"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Lazy3D } from "@/components/three/Lazy3D";
import { BlurText } from "@/components/ui/BlurText";
import { useGSAP } from "@/hooks/useGSAP";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { SITE } from "@/lib/constants";

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(() => {
    if (reduced || !ref.current) return;
    gsap.to("[data-hero-inner]", {
      yPercent: -12,
      opacity: 0,
      ease: "none",
      scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
    });
  }, [reduced]);

  return (
    <section
      ref={ref}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-ink pt-28 pb-10"
    >
      {/* WebGL monolith (desktop-only, gated for performance) */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <Lazy3D scene="hero" />
      </div>
      {/* faint contour lines */}
      <div className="contour-lines pointer-events-none absolute inset-0 z-[1] opacity-[0.10]" />
      {/* warm gold glow anchoring the lower-left where the headline sits */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 bottom-0 z-[1] h-[42rem] w-[42rem] rounded-full opacity-50 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(198,161,91,0.10), transparent 65%)" }}
      />

      <div data-hero-inner className="container relative z-10 mt-auto">
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 0.15, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="eyebrow mb-8"
        >
          {SITE.roles[0]} — {SITE.roles[1]}
        </motion.p>

        <h1 className="font-display text-giant font-semibold leading-[0.86]">
          <BlurText as="span" type="chars" immediate stagger={0.035} delay={0.2} className="block">
            Designed to
          </BlurText>
          <BlurText
            as="span"
            type="chars"
            immediate
            stagger={0.04}
            delay={0.5}
            className="serif-accent block text-gold-shimmer"
          >
            perform.
          </BlurText>
        </h1>

        {/* Positioning: who this is for, and what they get. */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 0.95, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="mt-9 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end"
        >
          <div>
            <p className="max-w-xl font-display text-display-sm leading-tight text-paper">
              I build strategic digital experiences for{" "}
              <span className="serif-accent text-gold">ambitious brands ready to grow.</span>
            </p>
            <p className="mt-5 max-w-xl text-body-lg leading-snug text-muted">{SITE.intro}</p>
          </div>

          {/* Hidden on small screens: the positioning statement above already
              makes this point, and stacking both pushes the CTA below the fold. */}
          <p className="hidden max-w-sm text-body-lg leading-snug text-muted lg:block lg:text-right">
            Websites that don&rsquo;t just exist&nbsp;&mdash;{" "}
            <span className="serif-accent text-paper">they grow businesses.</span>
          </p>
        </motion.div>

        {/* Primary + secondary CTA */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 1.15, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10"
        >
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#enquiry"
              className="pill border-accent bg-accent px-7 py-3.5 font-medium text-ink transition-colors duration-300 hover:bg-transparent hover:text-accent-bright"
            >
              Start a Project <ArrowUpRight className="ml-2 h-4 w-4" />
            </a>
            <a
              href="#work"
              className="group pill gap-2 border-white/25 px-7 py-3.5 text-paper transition-colors duration-300 hover:border-line-accent hover:text-accent-bright"
            >
              View My Work
              <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
          </div>

          <p className="mt-6 max-w-lg font-mono text-label uppercase leading-relaxed text-muted">
            {SITE.credibility}
          </p>
        </motion.div>
      </div>

      {/* bottom meta row */}
      <div className="container relative z-10 mt-10">
        <div className="rule-gold mb-5" />
        <div className="flex items-end justify-between gap-6">
          <div className="font-mono text-label uppercase text-muted">
            <span className="text-paper">EST. {SITE.est}</span> — {SITE.location}
          </div>
          <p className="hidden max-w-sm text-right text-sm text-muted sm:block">
            Strategy · Experience · Development · Growth
          </p>
        </div>
      </div>
    </section>
  );
}
