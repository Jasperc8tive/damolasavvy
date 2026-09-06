"use client";

import { useRef } from "react";
import { Panel } from "@/components/ui/Panel";
import { BlurText } from "@/components/ui/BlurText";
import { useGSAP } from "@/hooks/useGSAP";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { FUTURE_AREAS } from "@/content/site-content";

/**
 * Ambition, framed so it never competes with the offer today: websites and
 * digital experiences are the work — this is where it is heading.
 */
export function Future() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(() => {
    if (reduced || !ref.current) return;
    gsap.from("[data-area]", {
      opacity: 0,
      y: 24,
      stagger: 0.07,
      duration: 0.6,
      scrollTrigger: { trigger: ref.current, start: "top 70%" },
    });
  }, [reduced]);

  return (
    <Panel tone="dark" label="Beyond websites">
      <div ref={ref} className="container">
        <h2 className="max-w-4xl font-display text-display-lg">
          <BlurText as="span" type="words" className="inline">
            Websites today.
          </BlurText>{" "}
          <BlurText as="span" type="words" className="serif-accent inline text-gold">
            Digital products and growth systems next.
          </BlurText>
        </h2>
        <p className="mt-6 max-w-2xl text-body-lg text-muted">
          My long-term focus extends beyond websites into digital products, automation systems and
          scalable technology that help businesses grow. It is where the work is going — and it is
          why the websites I build today are structured to be extended tomorrow.
        </p>

        <ul className="mt-14 flex flex-wrap gap-3">
          {FUTURE_AREAS.map((area) => (
            <li
              key={area}
              data-area
              className="rounded-full border border-line px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-muted transition-colors duration-300 hover:border-line-accent hover:text-accent-bright"
            >
              {area}
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}
