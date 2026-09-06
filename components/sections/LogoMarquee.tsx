"use client";

import Image from "next/image";
import { PROJECTS } from "@/content/projects";

/** Monochrome client-logo marquee (trust strip). */
export function LogoMarquee() {
  const track = (
    <div className="flex shrink-0 animate-marquee items-center gap-16 pr-16" aria-hidden>
      {PROJECTS.map((p) => (
        <span key={p.id} className="flex items-center gap-16 whitespace-nowrap">
          <span className="flex items-center gap-3 font-display text-2xl font-medium text-paper/80">
            <span className="relative h-8 w-8 overflow-hidden rounded-md bg-white/90">
              <Image src={p.logo} alt="" fill className="object-cover grayscale" sizes="32px" />
            </span>
            {p.name}
          </span>
          <span className="text-accent opacity-50">✦</span>
        </span>
      ))}
    </div>
  );

  return (
    <section aria-label="Clients and brands" className="border-y border-line bg-ink py-8">
      <div className="container mb-6">
        <span className="eyebrow">Trusted by ambitious brands and businesses</span>
      </div>

      {/* The visual marquee is decorative and duplicated for the loop, so it is
          hidden from assistive tech — this list carries the same information. */}
      <ul className="sr-only">
        {PROJECTS.map((p) => (
          <li key={p.id}>
            {p.name} — {p.industry}
          </li>
        ))}
      </ul>

      <div className="flex w-full overflow-hidden">
        {track}
        {track}
      </div>
    </section>
  );
}
