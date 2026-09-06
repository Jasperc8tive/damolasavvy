"use client";

import { CrosshairFrame } from "@/components/ui/Crosshair";
import { CaseStudy } from "./CaseStudy";
import { LIVE_PROJECTS, DEVELOPMENT_PROJECTS } from "@/content/projects";

function GroupHeading({ label, note }: { label: string; note: string }) {
  return (
    <div className="container border-t border-line-accent pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <h3 className="font-display text-display-sm">{label}</h3>
        <p className="max-w-md font-mono text-label uppercase leading-relaxed text-muted">{note}</p>
      </div>
    </div>
  );
}

export function Work() {
  return (
    <section id="work" className="bg-ink">
      {/* WORK palate-cleanser */}
      <div className="relative flex h-[60svh] items-center justify-center">
        <CrosshairFrame />
        <span className="font-mono text-label uppercase text-muted">( Selected Work )</span>
        <h2 className="absolute font-display text-giant font-semibold opacity-[0.04]">WORK</h2>
      </div>

      {/* Launched work first — these are publicly accessible. */}
      <GroupHeading
        label="Live & Completed Projects"
        note="Launched and publicly accessible"
      />
      {LIVE_PROJECTS.map((project) => (
        <CaseStudy key={project.id} project={project} />
      ))}

      {/* Work in progress is labelled as such, never presented as finished. */}
      {DEVELOPMENT_PROJECTS.length > 0 && (
        <>
          <div className="pt-[8vh]">
            <GroupHeading
              label="Selected Work in Development"
              note="Currently being built — shown in progress"
            />
          </div>
          {DEVELOPMENT_PROJECTS.map((project) => (
            <CaseStudy key={project.id} project={project} />
          ))}
        </>
      )}

      {/* Honest framing for the figures shown in the case studies above. */}
      <div className="container border-t border-line pt-8">
        <p className="max-w-3xl text-sm leading-relaxed text-muted">
          Indicative performance observations based on post-launch user activity and website
          conversion behaviour. Metrics are directional and subject to ongoing measurement.
        </p>
      </div>
    </section>
  );
}
