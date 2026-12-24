"use client";

/**
 * The websites, playing. Every project is in the server HTML; this adds the
 * field filter, plays each recording while it is on screen and stops it when
 * it leaves. One button pauses all of them (WCAG 2.2.2). Recordings start
 * paused for visitors who ask for reduced motion or reduced data.
 */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Arrow } from "@/components/site/Arrow";
import { PauseButton, Recording, useRecordings, type RecordingData } from "@/components/site/Recording";

export type ShowcaseItem = {
  slug: string;
  field: string;
  trim?: boolean;
  title: string;
  href: string;
  description: string;
  industry: string;
  role: string;
  liveUrl?: string;
  recording?: RecordingData;
  /** Shown when there is no current recording. */
  drawing: ReactNode;
};

/** The first project leads at full width, and so does the last when it would
    otherwise sit alone. The rest are uneven pairs, alternating sides. */
function place(index: number, count: number) {
  if (count !== 2 && (index === 0 || (count % 2 === 0 && index === count - 1))) return "lead";
  return ["wide-left", "narrow-right", "narrow-left", "wide-right"][(count === 2 ? index : index - 1) % 4];
}

export function Showcase({ items, fields }: { items: ShowcaseItem[]; fields: { id: string; label: string }[] }) {
  const [field, setField] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const [playing, setPlaying] = useRecordings(list);

  const choose = useCallback((next: string) => {
    const root = document.documentElement;
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setField(next);
      return;
    }
    root.dataset.regrouping = "";
    document
      .startViewTransition(() => flushSync(() => setField(next)))
      .finished.finally(() => delete root.dataset.regrouping);
  }, []);

  /* A name in the opening may point at a project the filter has hidden. */
  useEffect(() => {
    const reveal = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.('a[href^="#work-"]');
      if (link) flushSync(() => setField(""));
    };
    document.addEventListener("click", reveal, true);
    return () => document.removeEventListener("click", reveal, true);
  }, []);

  const shown = items.filter((item) => !field || item.field === field);

  return (
    <>
      <div className="ds-show-controls">
        <div role="group" aria-label="Filter websites by field">
          {[{ id: "", label: "All" }, ...fields].map((f) => (
            <button
              key={f.id}
              type="button"
              className="ds-btn ds-btn--outline"
              aria-pressed={field === f.id}
              onClick={() => choose(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <PauseButton playing={playing} onChange={setPlaying} />
      </div>
      <p role="status" className="sr-only">
        {shown.length} of {items.length} websites shown
      </p>
      <ul className="ds-show" ref={list}>
        {items.map((item) => {
          const index = shown.indexOf(item);
          return (
            <li
              key={item.slug}
              id={`work-${item.slug}`}
              hidden={index < 0}
              data-place={index < 0 ? undefined : place(index, shown.length)}
              style={{ "--name": `work-${item.slug}` } as CSSProperties}
            >
              <article>
                <div className="ds-frame ds-show-frame" data-trim={item.trim ? "" : undefined}>
                  {item.recording ? <Recording {...item.recording} title={item.title} /> : item.drawing}
                </div>
                <div className="ds-show-text">
                  <h3>
                    <Link href={item.href}>
                      {item.title}
                      <span className="sr-only">, case study</span>
                      <Arrow />
                    </Link>
                  </h3>
                  <div>
                    <p>{item.description}</p>
                    <dl>
                      <div>
                        <dt>Industry</dt>
                        <dd>{item.industry}</dd>
                      </div>
                      <div>
                        <dt>My role</dt>
                        <dd>{item.role}</dd>
                      </div>
                    </dl>
                    {item.recording ? null : <p className="ds-note">Conceptual illustration, not a screenshot.</p>}
                    {item.liveUrl ? (
                      <a href={item.liveUrl} rel="noopener noreferrer" className="ds-action-link">
                        Visit the website<span className="sr-only">: {item.title}</span>
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </>
  );
}
