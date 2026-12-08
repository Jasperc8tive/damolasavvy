"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, X } from "lucide-react";
import { answer, SUGGESTIONS, type AssistantAnswer, type AssistantLink } from "@/lib/assistant";
import { useLenis } from "@/components/providers/SmoothScrollProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

type Message = { role: "user" | "assistant"; text: string; links?: AssistantLink[] };

const GREETING: Message = {
  role: "assistant",
  text:
    "Ask about services, pricing, timelines, the process or any project on this page. Answers come only from what this site says.",
};

const ease = [0.76, 0, 0.24, 1] as const;

export function AskDamola({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);
  const titleId = useId();
  const lenis = useLenis();
  const reduced = useReducedMotion();

  // Focus the input on open; keep Tab inside the dialog; Esc closes.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => inputRef.current?.focus(), 50);
    lenis?.stop();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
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
      lenis?.start();
      previous?.focus?.();
    };
  }, [open, onClose, lenis]);

  // Keep the newest message in view.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, thinking]);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const ask = (question: string) => {
    const q = question.trim();
    if (!q || thinking) return;
    setDraft("");
    setMessages((m) => [...m, { role: "user", text: q }]);
    const reply: AssistantAnswer = answer(q);
    setThinking(true);
    // A short beat so the reply reads as a reply; none under reduced motion.
    timer.current = window.setTimeout(
      () => {
        setThinking(false);
        setMessages((m) => [...m, { role: "assistant", ...reply }]);
      },
      reduced ? 0 : 450
    );
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(draft);
  };

  const follow = (link: AssistantLink) => {
    if (link.external || !link.href.startsWith("#")) return; // normal navigation
    onClose();
    window.setTimeout(() => {
      const target = document.querySelector(link.href);
      if (!target) return;
      if (lenis) lenis.scrollTo(target as HTMLElement, { offset: -80 });
      else target.scrollIntoView({ behavior: "smooth" });
    }, 250);
  };

  const asked = messages.some((m) => m.role === "user");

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
            aria-labelledby={titleId}
            data-lenis-prevent
            className="on-ink fixed inset-x-3 bottom-3 top-3 z-[106] flex flex-col overflow-hidden rounded-[28px] bg-ink text-on-ink shadow-float sm:inset-x-auto sm:right-4 sm:top-4 sm:bottom-4 sm:w-[440px]"
            initial={{ x: "110%" }}
            animate={{ x: 0 }}
            exit={{ x: "110%" }}
            transition={{ duration: reduced ? 0 : 0.6, ease }}
          >
            <header className="flex items-center justify-between gap-4 px-6 pb-4 pt-6">
              <div>
                <h2 id={titleId} className="text-xl font-semibold tracking-tight">
                  Ask Damola
                </h2>
                <p className="mt-0.5 text-sm text-on-ink-muted">Scripted from this site. No guesses.</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Ask Damola"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-veil-strong transition-colors duration-200 hover:bg-veil"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div
              ref={logRef}
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              className="flex-1 space-y-4 overflow-y-auto px-6 py-2"
            >
              {messages.map((m, i) => (
                <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                  <div
                    className={cn(
                      "max-w-[88%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed",
                      m.role === "user"
                        ? "rounded-br-md bg-on-ink text-ink"
                        : "rounded-bl-md bg-veil-soft text-on-ink"
                    )}
                  >
                    <span className="sr-only">{m.role === "user" ? "You: " : "Damola: "}</span>
                    {m.text}
                    {m.links && m.links.length > 0 && (
                      <span className="mt-3 flex flex-wrap gap-2">
                        {m.links.map((l) => (
                          <a
                            key={l.label}
                            href={l.href}
                            target={l.external ? "_blank" : undefined}
                            rel={l.external ? "noopener noreferrer" : undefined}
                            onClick={(e) => {
                              if (!l.external && l.href.startsWith("#")) {
                                e.preventDefault();
                                follow(l);
                              }
                            }}
                            className="inline-flex min-h-[36px] items-center rounded-lg bg-veil px-3 text-sm text-on-ink transition-colors duration-200 hover:bg-veil-strong"
                          >
                            {l.label}
                          </a>
                        ))}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {thinking && (
                <div className="flex justify-start" aria-label="Damola is typing">
                  <div className="flex gap-1 rounded-2xl rounded-bl-md bg-veil-soft px-4 py-4">
                    {[0, 1, 2].map((d) => (
                      <span
                        key={d}
                        className="h-1.5 w-1.5 animate-dot-pulse rounded-full bg-on-ink"
                        style={{ animationDelay: `${d * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {!asked && (
              <div className="px-6 pb-3">
                <p className="mb-2 text-sm text-on-ink-muted">Try one of these</p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => ask(s)}
                      className="min-h-[36px] cursor-pointer rounded-lg border border-veil-strong px-3 text-left text-sm text-on-ink transition-colors duration-200 hover:bg-veil"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={onSubmit} className="border-t border-veil p-4">
              <label htmlFor={`${titleId}-q`} className="sr-only">
                Your question
              </label>
              <div className="flex items-center gap-2 rounded-2xl bg-veil-soft p-1.5 pl-4 ring-accent-soft focus-within:ring-2">
                <input
                  ref={inputRef}
                  id={`${titleId}-q`}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask about pricing, timelines, projects"
                  autoComplete="off"
                  maxLength={200}
                  className="min-w-0 flex-1 bg-transparent py-2 text-[15px] text-on-ink placeholder:text-on-ink-muted focus:outline-none focus-visible:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send question"
                  disabled={!draft.trim() || thinking}
                  className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-on-ink text-ink transition-opacity duration-200 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
