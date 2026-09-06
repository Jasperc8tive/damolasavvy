"use client";

import { Panel } from "@/components/ui/Panel";
import { BlurText } from "@/components/ui/BlurText";

/** Light statement panel — the brand thesis. */
export function StatementIntro() {
  return (
    <Panel tone="light" crosshairs className="flex min-h-[80svh] items-center">
      <div className="container max-w-5xl">
        <p className="eyebrow mb-10">The difference</p>
        <h2 className="font-display text-display-lg">
          <BlurText as="span" type="words" className="block">
            Most businesses have websites.
          </BlurText>
          <span className="block">
            <BlurText as="span" type="words" className="inline">
              Very few have
            </BlurText>{" "}
            <BlurText as="span" type="words" className="serif-accent inline text-accent-deep">
              digital experiences.
            </BlurText>
          </span>
        </h2>

        <div className="mt-10 grid gap-8 border-t border-line-dark pt-10 md:grid-cols-2 md:gap-16">
          <p className="text-body-lg leading-relaxed text-muted-light">
            A website is simply a destination. A digital experience guides people, builds trust,
            and moves them toward action.
          </p>
          <p className="font-display text-display-md leading-tight">
            I build{" "}
            <span className="serif-accent text-accent-deep">the difference.</span>
          </p>
        </div>
      </div>
    </Panel>
  );
}
