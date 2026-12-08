"use client";

import { useCallback, useState } from "react";
import { Section } from "@/components/ui/Section";
import { ProjectCard, CaseDialog, RESULTS_DISCLAIMER } from "./CaseStudy";
import { PROJECTS, LIVE_PROJECTS, DEVELOPMENT_PROJECTS, type Project } from "@/content/projects";

const COUNT_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
const word = (n: number) => COUNT_WORDS[n] ?? String(n);

export function Work() {
  const [open, setOpen] = useState<Project | null>(null);
  const close = useCallback(() => setOpen(null), []);

  // Counted from the data, so the line can never drift from the grid.
  const summary = `${word(PROJECTS.length)} builds. ${word(LIVE_PROJECTS.length)} live, ${word(
    DEVELOPMENT_PROJECTS.length
  ).toLowerCase()} in development.`;

  return (
    <Section id="work" title="Selected work" aside={summary}>
      {/* Live work first, then work in progress: never presented as finished. */}
      <div className="grid gap-x-8 gap-y-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-y-20 lg:gap-x-12 md:[&>*:nth-child(even)]:mt-24">
        {[...LIVE_PROJECTS, ...DEVELOPMENT_PROJECTS].map((project) => (
          <ProjectCard key={project.id} project={project} onOpen={() => setOpen(project)} />
        ))}
      </div>

      <p className="mt-16 max-w-3xl border-t border-line pt-6 text-sm text-muted">
        Open any project for the full case study. {RESULTS_DISCLAIMER}
      </p>

      <CaseDialog project={open} onClose={close} />
    </Section>
  );
}
