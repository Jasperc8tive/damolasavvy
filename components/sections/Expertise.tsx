"use client";

import { Lazy3D } from "@/components/three/Lazy3D";
import { BlurText } from "@/components/ui/BlurText";
import { PILLARS } from "@/content/site-content";

/**
 * What I do, as three pillars rather than a flat list of skills. The pillars
 * are shown as one connected row so it reads as a single joined-up capability:
 * Build → Experience → Growth.
 */
export function Expertise() {
  return (
    <section
      id="expertise"
      className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-ink py-section"
    >
      <div className="pointer-events-none absolute inset-0 z-0 opacity-90">
        <Lazy3D scene="expertise" />
      </div>

      <div className="container relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow mx-auto mb-8 w-fit">What I do</p>
          <h2 className="font-display text-display-xl">
            <BlurText as="span" type="words" className="inline">
              Three parts of
            </BlurText>{" "}
            <BlurText as="span" type="words" className="serif-accent inline text-gold-shimmer">
              one system.
            </BlurText>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-body-lg text-muted">
            Build, experience and growth are not separate services. Each one only works because
            of the other two.
          </p>
        </div>

        <ol className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <li key={pillar.n} className="group bg-ink p-8 transition-colors duration-500 hover:bg-surface-2 lg:p-10">
              <span className="font-mono text-label uppercase text-accent">Pillar {pillar.n}</span>
              <h3 className="mt-4 font-display text-display-sm">{pillar.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{pillar.body}</p>
              <ul className="mt-7 flex flex-col gap-2 border-t border-line pt-5">
                {pillar.items.map((item) => (
                  <li key={item} className="font-mono text-xs uppercase tracking-wider text-muted">
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
