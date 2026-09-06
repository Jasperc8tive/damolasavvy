"use client";

import { useRef } from "react";
import { Panel } from "@/components/ui/Panel";
import { BlurText } from "@/components/ui/BlurText";
import { useGSAP } from "@/hooks/useGSAP";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { PROCESS_PHASES } from "@/content/site-content";

/**
 * Eight stages, grouped into four readable phases. The point of the section is
 * to show there is a system: nothing starts with design.
 */
export function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(() => {
    if (reduced || !ref.current) return;
    gsap.from("[data-step]", {
      opacity: 0,
      y: 40,
      stagger: 0.08,
      duration: 0.6,
      scrollTrigger: { trigger: ref.current, start: "top 65%" },
    });
  }, [reduced]);

  return (
    <Panel id="process" tone="dark" label="Process">
      <div ref={ref} className="container">
        <div className="mb-16 max-w-2xl">
          <BlurText as="h2" type="words" className="font-display text-display-lg">
            Understand. Plan. Create. Improve.
          </BlurText>
          <p className="mt-5 text-body-lg text-muted">
            I don&apos;t start by designing. Every project runs through the same four phases, so
            decisions are made in the right order — and for a reason you can see.
          </p>
        </div>

        <ol className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_PHASES.map((phase) => (
            <li
              key={phase.n}
              data-step
              className="group border-t border-line pt-5 transition-colors duration-300 hover:border-line-accent"
            >
              <span className="font-mono text-label uppercase text-muted">
                Phase — <span className="text-accent">{phase.n}</span>
              </span>
              <h3 className="mt-4 font-display text-display-sm">{phase.phase}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{phase.body}</p>

              <ul className="mt-6 flex flex-col gap-4 border-t border-line/60 pt-5">
                {phase.stages.map((stage) => (
                  <li key={stage.title}>
                    <span className="block font-mono text-xs uppercase tracking-wider text-paper/80">
                      {stage.title}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted">
                      {stage.body}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </Panel>
  );
}
