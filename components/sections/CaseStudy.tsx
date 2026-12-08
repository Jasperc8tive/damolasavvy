"use client";

import { useEffect, useId, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import type { Project } from "@/content/projects";
import { VideoReveal } from "@/components/ui/VideoReveal";
import { useLenis } from "@/components/providers/SmoothScrollProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

const STEPS = [
  { key: "problem", label: "Problem" },
  { key: "strategy", label: "Strategy" },
  { key: "solution", label: "Solution" },
  { key: "outcome", label: "Outcome" },
] as const;

export const RESULTS_DISCLAIMER =
  "Indicative performance observations based on post-launch user activity and website conversion behaviour. Metrics are directional and subject to ongoing measurement.";

function StatusChip({ project, className }: { project: Project; className?: string }) {
  return (
    <span
      className={cn(
        "chip",
        project.stage === "live" ? "bg-ink text-on-ink" : "bg-chip-strong text-ink",
        className
      )}
    >
      {project.statusLabel}
    </span>
  );
}

/** One project in the grid: the site playing, its tags, name and one line. */
export function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const liveLabel = project.stage === "live" ? `Visit ${project.name}` : `Preview ${project.name}, in progress`;

  return (
    <article className="group relative">
      <div className="relative">
        <button
          type="button"
          onClick={onOpen}
          aria-haspopup="dialog"
          aria-label={`Open the ${project.name} case study`}
          className="block w-full cursor-pointer overflow-hidden rounded-[24px] bg-chip ring-1 ring-line transition-shadow duration-300 hover:shadow-card lg:rounded-[32px]"
        >
          <div className="relative aspect-[16/11]">
            <VideoReveal video={project.video} size="card" />
          </div>
        </button>
        {project.url && (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={liveLabel}
            className="round-arrow absolute bottom-4 right-4 hover:bg-ink hover:text-on-ink"
          >
            <ArrowUpRight aria-hidden className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45" />
          </a>
        )}
      </div>

      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Project details">
        <li>
          <StatusChip project={project} />
        </li>
        {project.contributions.slice(0, 2).map((c) => (
          <li key={c} className="chip">
            {c}
          </li>
        ))}
      </ul>

      <h3 className="mt-4 text-title">
        <button
          type="button"
          onClick={onOpen}
          className="cursor-pointer text-left transition-colors duration-200 hover:text-accent"
        >
          {project.name}
        </button>
      </h3>
      <p className="mt-2 max-w-[40ch] text-body-lg text-muted">{project.tagline}</p>
    </article>
  );
}

/** The full case study, opened from a card. */
export function CaseDialog({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!project) return;
    const previous = document.activeElement as HTMLElement | null;
    lenis?.stop();
    const t = window.setTimeout(
      () => panelRef.current?.querySelector<HTMLElement>("[data-close]")?.focus(),
      50
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !panelRef.current) return;
      const f = panelRef.current.querySelectorAll<HTMLElement>("a[href], button");
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      lenis?.start();
      previous?.focus?.();
    };
  }, [project, onClose, lenis]);

  return (
    <AnimatePresence>
      {project && (
        <>
          <motion.div
            className="fixed inset-0 z-[105] bg-scrim backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            key={project.id}
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            data-lenis-prevent
            className="fixed inset-x-2 bottom-0 top-10 z-[106] overflow-y-auto rounded-t-[28px] bg-canvas shadow-float sm:inset-x-6 lg:inset-x-0 lg:top-6 lg:mx-auto lg:w-[min(1100px,calc(100vw-3rem))] lg:rounded-t-[40px]"
            initial={{ y: reduced ? 0 : "100%", opacity: reduced ? 0 : 1 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: reduced ? 0 : "100%", opacity: reduced ? 0 : 1 }}
            transition={{ duration: reduced ? 0.15 : 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-glass px-5 py-4 backdrop-blur-md sm:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-card ring-1 ring-line">
                  <Image src={project.logo} alt="" fill className="object-cover" sizes="36px" />
                </span>
                <h2 id={titleId} className="truncate text-2xl font-semibold tracking-tight">
                  {project.name}
                </h2>
                <StatusChip project={project} className="hidden sm:inline-flex" />
              </div>
              <button
                type="button"
                data-close
                onClick={onClose}
                aria-label="Close case study"
                className="btn-line h-11 w-11 min-h-0 shrink-0 bg-card px-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-5 pb-12 sm:px-8 lg:px-12">
              <div className="overflow-hidden rounded-[24px] bg-chip">
                <div className="relative aspect-video">
                  <VideoReveal video={project.video} load="now" />
                </div>
              </div>

              <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
                <div>
                  <p className="text-sm text-muted">{project.industry}</p>
                  <p className="mt-3 text-title font-semibold">{project.tagline}</p>
                  {project.url && (
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ink mt-8"
                    >
                      {project.stage === "live" ? "Visit the live site" : "Preview the build in progress"}
                    </a>
                  )}
                </div>
                <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
                  {STEPS.map((s) => (
                    <div key={s.key}>
                      <dt className="text-sm font-medium text-ink">{s.label}</dt>
                      <dd className="mt-2 text-body-lg text-muted">{project[s.key]}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {project.results && project.results.length > 0 && (
                <section aria-labelledby={`${titleId}-results`} className="mt-14 border-t border-line pt-10">
                  <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
                    <h3 id={`${titleId}-results`} className="text-2xl font-semibold tracking-tight">
                      Indicative results
                    </h3>
                    {project.resultsIntro && (
                      <p className="text-body-lg text-muted">{project.resultsIntro}</p>
                    )}
                  </div>
                  <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {project.results.map((r) => (
                      <div key={r.label} className="flex flex-col-reverse rounded-[20px] bg-card p-5 shadow-card">
                        <dt className="mt-3 text-sm text-muted">{r.label}</dt>
                        <dd className="text-figure font-semibold tabular-nums">{r.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-5 max-w-3xl text-sm text-muted">{RESULTS_DISCLAIMER}</p>
                </section>
              )}

              <div className="mt-12 border-t border-line pt-8">
                <h3 className="text-sm font-medium">What I did</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {project.contributions.map((c) => (
                    <li key={c} className="chip">
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
