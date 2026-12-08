"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LiveTime } from "@/components/chrome/LiveTime";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { SITE, CALENDLY_ENABLED } from "@/lib/constants";

/** Each word is something on the services list, never a promise beyond it. */
const NEXT = ["website", "online store", "landing page", "redesign"] as const;

/** Bumped by hand on a meaningful release; the date is the build date. */
const VERSION = "v3.0";
const BUILT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: SITE.timezone,
}).format(new Date(process.env.NEXT_PUBLIC_BUILD_DATE ?? Date.now()));

function RotatingWord() {
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % NEXT.length), 2400);
    return () => window.clearInterval(id);
  }, [reduced]);

  return (
    <span className="relative inline-grid overflow-hidden align-bottom">
      {/* Screen readers get the whole list once, not a word that keeps changing. */}
      <span className="sr-only">{NEXT.join(", ")}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={NEXT[i]}
          aria-hidden
          className="pb-[0.08em] text-accent"
          initial={{ y: "70%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-70%", opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          {NEXT[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Footer() {
  return (
    <footer id="contact" className="border-t border-line pb-28 pt-section sm:pb-24">
      <div className="container">
        <h2 className="max-w-[16ch] font-display text-hero">
          Let’s build your next <RotatingWord />
        </h2>

        <div className="mt-10 flex flex-wrap gap-3 lg:mt-14">
          <a href={`mailto:${SITE.email}`} className="btn-ink">
            Email me
          </a>
          {CALENDLY_ENABLED && (
            <a href={SITE.calendly} target="_blank" rel="noopener noreferrer" className="btn-line">
              Book a call
            </a>
          )}
          <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className="btn-line">
            WhatsApp
          </a>
          <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer" className="btn-line">
            LinkedIn
          </a>
        </div>

        <div className="mt-20 grid gap-8 border-t border-line pt-8 text-[15px] text-muted sm:grid-cols-2 lg:mt-28 lg:grid-cols-4">
          <div>
            <p className="font-semibold text-ink">{SITE.name}</p>
            <p>{SITE.roles[0]} and {SITE.roles[1].toLowerCase()}</p>
          </div>
          <div>
            <p>Based in {SITE.location}</p>
            <p>
              <LiveTime /> in Lagos now
            </p>
          </div>
          <div>
            <a href={`mailto:${SITE.email}`} className="link-underline block w-fit text-ink">
              {SITE.email}
            </a>
            <a href={`tel:${SITE.phone}`} className="link-underline block w-fit text-ink">
              {SITE.phoneDisplay}
            </a>
          </div>
          <div className="lg:text-right">
            <p>
              {VERSION}, updated {BUILT}
            </p>
            <p>
              &copy; {new Date().getFullYear()} {SITE.fullName}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
