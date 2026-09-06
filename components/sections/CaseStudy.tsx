"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/content/projects";
import { VideoReveal } from "@/components/ui/VideoReveal";
import { BlurText } from "@/components/ui/BlurText";
import { useGSAP } from "@/hooks/useGSAP";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

const STEPS = [
  { key: "problem", label: "Problem" },
  { key: "strategy", label: "Strategy" },
  { key: "solution", label: "Solution" },
  { key: "outcome", label: "Outcome" },
] as const;

export function CaseStudy({ project }: { project: Project }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(() => {
    if (reduced || !ref.current) return;
    const frame = ref.current.querySelector("[data-frame]");
    const media = ref.current.querySelector("[data-media]");
    if (frame && media) {
      gsap.fromTo(
        frame,
        { clipPath: "inset(14% 8% 14% 8% round 18px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 18px)",
          ease: "none",
          scrollTrigger: { trigger: frame, start: "top 90%", end: "top 35%", scrub: true },
        }
      );
      gsap.fromTo(
        media,
        { scale: 1.3 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: frame, start: "top bottom", end: "center center", scrub: true },
        }
      );
    }

    const story = ref.current.querySelectorAll("[data-story-copy]");
    if (story.length) {
      gsap.fromTo(
        story,
        { y: 18, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          ease: "none",
          stagger: 0.06,
          scrollTrigger: {
            trigger: ref.current,
            start: "top 72%",
            end: "top 32%",
            scrub: 0.45,
          },
        }
      );
    }
  }, [reduced]);

  return (
    <article ref={ref} className="group/case border-t border-line py-[8vh]">
      <div className="container">
        {/* Header row */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <span className="font-mono text-label text-accent">({project.index})</span>
            <span className="relative h-11 w-11 overflow-hidden rounded-lg bg-white ring-1 ring-line-accent">
              <Image src={project.logo} alt={`${project.name} logo`} fill className="object-cover" sizes="44px" />
            </span>
            <BlurText as="h3" type="chars" stagger={0.03} className="font-display text-display-md">
              {project.name}
            </BlurText>
            <span
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider",
                project.stage === "live"
                  ? "border-accent/40 text-accent-bright"
                  : "border-white/20 text-muted"
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  project.stage === "live" ? "bg-accent-bright" : "bg-white/40"
                )}
              />
              {project.statusLabel}
            </span>
          </div>
          {project.url ? (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group/link inline-flex items-center gap-2 font-mono text-label uppercase transition-colors duration-300 hover:text-accent-bright"
            >
              {project.stage === "live" ? "Explore project" : "Preview in progress"}
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/link:rotate-45" />
            </a>
          ) : (
            <span className="font-mono text-label uppercase text-muted">Link coming soon</span>
          )}
        </div>

        {/* Video frame */}
        <div
          data-frame
          className="will-clip relative aspect-video overflow-hidden rounded-2xl border border-line bg-surface-2 transition-colors duration-500 group-hover/case:border-line-accent"
        >
          <div data-media className="absolute inset-0 will-transform">
            <VideoReveal video={project.video} />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          {/* gold edge-glow on hover */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 ring-1 ring-inset ring-accent/30 transition-opacity duration-500 group-hover/case:opacity-100"
          />
          <p className="absolute bottom-5 left-6 max-w-md font-mono text-xs uppercase tracking-wider text-white/70">
            <span className="text-accent-bright">{project.industry}</span>
          </p>
        </div>

        {/* Tagline + case study */}
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <p data-story-copy className="max-w-md font-display text-display-sm leading-tight">
            {project.tagline}
          </p>
          <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {STEPS.map((s) => (
              <div key={s.key} data-story-copy>
                <dt className="eyebrow mb-2">{s.label}</dt>
                <dd className="text-body-lg leading-snug text-paper/80">{project[s.key]}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Indicative post-launch results, where the client has shared them.
            Framed as directional — see the disclaimer under the work section. */}
        {project.results && project.results.length > 0 && (
          <div className="mt-12 border-t border-line-accent pt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
              <h4 className="eyebrow">Indicative results</h4>
              {project.resultsIntro && (
                <p className="max-w-2xl text-sm leading-relaxed text-muted">
                  {project.resultsIntro}
                </p>
              )}
            </div>
            <dl className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {project.results.map((r) => (
                <div key={r.label}>
                  <dd className="font-display text-display-md font-semibold tabular-nums text-gold">
                    {r.value}
                  </dd>
                  <dt className="mt-2 text-sm leading-snug text-muted">{r.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        )}

        {/* What I was responsible for on this project. */}
        <ul className="mt-8 flex flex-wrap gap-x-3 gap-y-2">
          {project.contributions.map((c) => (
            <li
              key={c}
              className="rounded-full border border-line px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-muted"
            >
              {c}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
