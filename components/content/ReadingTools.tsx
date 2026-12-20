"use client";

import { useEffect, useRef, useState } from "react";

const SIZES = [
  { label: "Smaller text", sign: "A−", scale: "0.9" },
  { label: "Default text", sign: "A", scale: "1" },
  { label: "Larger text", sign: "A+", scale: "1.15" },
];

/**
 * Text size, copy link, print and reading progress for the element with id
 * `target`. Nothing is stored or sent.
 */
export function ReadingTools({ target, format }: { target: string; format: string }) {
  const [scale, setScale] = useState("1");
  const [copied, setCopied] = useState("");
  const [read, setRead] = useState(0);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const el = document.getElementById(target);
      if (!el) return;
      const { top, height } = el.getBoundingClientRect();
      const range = Math.max(1, height - window.innerHeight);
      const share = Math.min(1, Math.max(0, -top / range));
      if (bar.current) bar.current.style.transform = `scaleX(${share})`;
      setRead(Math.round(share * 100));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [target, scale]);

  function resize(next: string) {
    document.getElementById(target)?.style.setProperty("--ds-read-scale", next);
    setScale(next);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href.split("#")[0]);
      setCopied("Link copied.");
    } catch {
      setCopied("Copy the address from your browser’s address bar.");
    }
  }

  return (
    <div className="ds-read-tools" role="group" aria-label="Reading tools">
      <span className="ds-read-bar" aria-hidden="true">
        <span ref={bar} />
      </span>
      <p className="ds-meta">Reading tools</p>
      <div className="ds-read-sizes">
        {SIZES.map((s) => (
          <button
            key={s.scale}
            type="button"
            aria-label={s.label}
            aria-pressed={scale === s.scale}
            onClick={() => resize(s.scale)}
          >
            {s.sign}
          </button>
        ))}
      </div>
      <button type="button" onClick={copy}>
        Copy link
      </button>
      <button type="button" onClick={() => window.print()}>
        Print {format}
      </button>
      <p className="ds-meta ds-read-share" aria-hidden="true">
        {read}% read
      </p>
      <p className="ds-read-status" role="status">
        {copied}
      </p>
    </div>
  );
}
