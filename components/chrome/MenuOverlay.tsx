"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { MENU_LINKS, SITE } from "@/lib/constants";
import { useLenis } from "@/components/providers/SmoothScrollProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { LiveTime } from "./LiveTime";

const ease = [0.76, 0, 0.24, 1] as const;

export function MenuOverlay({
  open,
  onClose,
  onAsk,
}: {
  open: boolean;
  onClose: () => void;
  onAsk: () => void;
}) {
  const lenis = useLenis();
  const reduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(
      () => panelRef.current?.querySelector<HTMLElement>("button")?.focus(),
      50
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !panelRef.current) return;
      const f = panelRef.current.querySelectorAll<HTMLElement>("a[href], button");
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [open, onClose]);

  /** Lenis owns the scroll position when it is running; fall back to native. */
  const go = (id: string) => {
    onClose();
    setTimeout(() => {
      const target = document.getElementById(id);
      if (!target) return;
      if (lenis) lenis.scrollTo(target, { offset: -80 });
      else target.scrollIntoView({ behavior: "smooth" });
    }, 200);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[105] bg-scrim backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-x-3 top-3 z-[106] flex max-h-[calc(100dvh-1.5rem)] flex-col overflow-y-auto rounded-[28px] bg-card p-6 shadow-float sm:inset-x-auto sm:right-4 sm:top-4 sm:w-[460px] sm:p-8"
            initial={{ opacity: 0, y: reduced ? 0 : -16, scale: reduced ? 1 : 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduced ? 0 : -16, scale: reduced ? 1 : 0.98 }}
            transition={{ duration: reduced ? 0 : 0.45, ease }}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">Menu</span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="btn-line h-11 w-11 min-h-0 px-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav aria-label="Sections" className="mt-6 flex flex-col">
              {MENU_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => go(link.id)}
                  className="cursor-pointer border-b border-line py-3 text-left text-title font-semibold transition-colors duration-200 hover:text-accent"
                >
                  {link.label}
                </button>
              ))}
            </nav>

            <div className="mt-8 grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={() => go("enquiry")} className="btn-ink">
                Start a project
              </button>
              <button type="button" onClick={onAsk} className="btn-line">
                Ask Damola
              </button>
            </div>

            <div className="mt-8 space-y-1 text-body-lg">
              <a href={`mailto:${SITE.email}`} className="link-underline block w-fit">
                {SITE.email}
              </a>
              <a
                href={SITE.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline block w-fit"
              >
                WhatsApp {SITE.phoneDisplay}
              </a>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-line pt-4 text-sm text-muted">
              <span>{SITE.location}</span>
              <LiveTime />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
