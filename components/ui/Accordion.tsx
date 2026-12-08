"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

export type AccordionItem = {
  n: string;
  title: string;
  body?: string;
  items?: readonly string[];
};

/** Expanding list with hairline dividers (services, FAQ). */
export function Accordion({
  items,
  defaultOpen = 0,
  headingLevel = "h3",
}: {
  items: readonly AccordionItem[];
  defaultOpen?: number | null;
  headingLevel?: "h3" | "h4";
}) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const reduced = useReducedMotion();
  const base = useId();
  const Heading = headingLevel;

  return (
    <div className="border-t border-line">
      {items.map((item, i) => {
        const isOpen = open === i;
        const panelId = `${base}-panel-${i}`;
        const buttonId = `${base}-button-${i}`;
        return (
          <div key={item.n} className="border-b border-line">
            <Heading className="font-sans">
              <button
                id={buttonId}
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="group flex w-full cursor-pointer items-center gap-6 py-6 text-left lg:py-7"
              >
                <span className="flex-1 text-title font-semibold transition-colors duration-200 group-hover:text-accent">
                  {item.title}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong transition-[transform,background-color,color] duration-300",
                    isOpen ? "rotate-45 border-ink bg-ink text-on-ink" : "group-hover:border-ink"
                  )}
                >
                  <Plus className="h-4 w-4" />
                </span>
              </button>
            </Heading>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={reduced ? false : { opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="grid gap-6 pb-8 pr-16 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
                    {item.body && <p className="max-w-[52ch] text-body-lg text-muted">{item.body}</p>}
                    {item.items && (
                      <ul className="flex flex-wrap content-start gap-2">
                        {item.items.map((sub) => (
                          <li key={sub} className="chip">
                            {sub}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
