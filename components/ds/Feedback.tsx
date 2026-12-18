import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ALIGNMENT_RESPONSES, type AlignmentResponse } from "@/lib/ds/taxonomy";

/**
 * Progress bar with an accessible name and value. Use for reading progress or
 * assessment completion, never for a score.
 */
export function Progress({
  value,
  max = 100,
  label,
  valueText,
  className,
}: {
  value: number;
  max?: number;
  label: string;
  /** Human-readable value, e.g. "4 of 16 prompts answered". */
  valueText?: string;
  className?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      className={cn("ds-progress", className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
    >
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

/**
 * Alignment status with a colour square AND a text label. Colour is never the
 * only signal; `unknown` and `na` are distinct from `gap` (Stage 03).
 */
export function Status({
  status,
  children,
  className,
}: {
  status: AlignmentResponse;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("ds-status", className)} data-status={status === "aligned" ? undefined : status}>
      <span>{children ?? ALIGNMENT_RESPONSES[status]}</span>
    </p>
  );
}

/** Disclosure built on native <details>/<summary>. */
export function Accordion({
  summary,
  children,
  defaultOpen,
  className,
}: {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  return (
    <details className={cn("ds-accordion", className)} open={defaultOpen}>
      <summary>{summary}</summary>
      <div>{children}</div>
    </details>
  );
}
