"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Panel } from "@/components/ui/Panel";
import { BlurText } from "@/components/ui/BlurText";
import { TESTIMONIALS } from "@/content/testimonials";
import { cn } from "@/lib/cn";

export function Stories() {
  const [active, setActive] = useState(0);
  const t = TESTIMONIALS[active];

  return (
    <Panel id="stories" tone="light" label="Client Stories">
      <div className="container">
        <div className="mb-16 flex flex-wrap items-end justify-between gap-6">
          <h2 className="font-display text-display-lg">
            <BlurText as="span" type="words" className="inline">
              Client
            </BlurText>{" "}
            <BlurText as="span" type="words" className="serif-accent inline text-accent-deep">
              stories
            </BlurText>
          </h2>
          <p className="max-w-xs text-body-lg text-muted-light">
            Every quote below is from a client whose project appears in the work above.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          {/* Selector list */}
          <ul className="flex flex-col gap-1 border-t border-line-dark pt-4">
            {TESTIMONIALS.map((item, i) => (
              <li key={`${item.name}-${i}`}>
                <button
                  onClick={() => setActive(i)}
                  className={cn(
                    "flex w-full items-center gap-3 py-3 text-left font-mono text-sm uppercase tracking-wider transition-all duration-300",
                    active === i ? "text-accent-deep opacity-100" : "opacity-40 hover:opacity-70"
                  )}
                >
                  <span
                    className={cn(
                      "h-px transition-all duration-300",
                      active === i ? "w-8 bg-accent" : "w-3 bg-current"
                    )}
                  />
                  {item.name}
                </button>
              </li>
            ))}
          </ul>

          {/* Active quote */}
          <div className="relative min-h-[280px]">
            <AnimatePresence mode="wait">
              <motion.figure
                key={active}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <span aria-hidden className="serif-accent block text-7xl leading-none text-accent-deep/70">
                  &ldquo;
                </span>
                <blockquote className="-mt-4 font-display text-display-sm leading-tight">
                  {t.quote}
                </blockquote>
                <figcaption className="mt-8 border-t border-line-dark pt-5">
                  <span className="block font-display text-lg">{t.name}</span>
                  <span className="text-sm text-muted-light">{t.role}</span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Panel>
  );
}
