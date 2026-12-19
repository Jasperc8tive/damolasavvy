/**
 * Rules of the educational self-assessment DS-T001 (Board 10.20.12,
 * knowledge/03). They describe the answers given and never produce a score.
 * "Unknown" and "not applicable" are never counted as gaps, and unanswered
 * prompts are kept apart from all three.
 */
import type { AlignmentResponse } from "@/lib/ds/taxonomy";

export type Answer = AlignmentResponse | null;

export const PROMPTS_PER_INTERFACE = 2;

export type Category = "Reported gap" | "Partial practice" | "Evidence needed" | "Not applicable" | "Reported consistent";

/** A reported gap outranks a partial practice, which outranks uncertainty. */
export function categorise(answers: readonly Answer[]): Category {
  if (answers.includes("gap")) return "Reported gap";
  if (answers.includes("partial")) return "Partial practice";
  if (answers.includes("unknown") || answers.includes(null)) return "Evidence needed";
  if (answers.every((a) => a === "na")) return "Not applicable";
  return "Reported consistent";
}

export type ProfileRow = { index: number; answers: Answer[]; category: Category };

/** One row per interface, in the canonical order. */
export function profile(answers: readonly Answer[]): ProfileRow[] {
  return Array.from({ length: answers.length / PROMPTS_PER_INTERFACE }, (_, index) => {
    const own = answers.slice(index * PROMPTS_PER_INTERFACE, (index + 1) * PROMPTS_PER_INTERFACE);
    return { index, answers: own, category: categorise(own) };
  });
}

/** Rows to investigate: reported gaps first, then partial practices. */
export function priorities(rows: readonly ProfileRow[]): ProfileRow[] {
  return [
    ...rows.filter((r) => r.category === "Reported gap"),
    ...rows.filter((r) => r.category === "Partial practice"),
  ];
}

/** Every row with an "insufficient evidence" answer, whatever its category. */
export function uncertain(rows: readonly ProfileRow[]): ProfileRow[] {
  return rows.filter((r) => r.answers.includes("unknown"));
}

/** Completion and evidence coverage, reported as two separate counts. */
export function coverage(answers: readonly Answer[]) {
  const answered = answers.filter((a) => a !== null);
  const notApplicable = answered.filter((a) => a === "na").length;
  const unknown = answered.filter((a) => a === "unknown").length;
  const applicable = answered.length - notApplicable;
  return {
    total: answers.length,
    answered: answered.length,
    unanswered: answers.length - answered.length,
    notApplicable,
    unknown,
    applicable,
    /** Applicable prompts the person had enough evidence to answer. */
    supported: applicable - unknown,
  };
}
