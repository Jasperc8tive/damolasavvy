import { type ReactNode } from "react";
import { BlurText } from "@/components/ui/BlurText";
import { cn } from "@/lib/cn";

/**
 * A section heading written as a source comment: `/* Selected work *\/`.
 * The slashes are decoration (hidden from assistive tech); the words are the
 * heading and are set in full ink so they pass contrast.
 */
export function SectionTitle({
  children,
  as = "h2",
  className,
}: {
  children: string;
  as?: "h2" | "h3";
  className?: string;
}) {
  const Tag = as;
  return (
    <Tag className={cn("font-display text-section", className)}>
      <span aria-hidden className="comment-mark">
        {"/* "}
      </span>
      <BlurText as="span" type="words" className="inline">
        {children}
      </BlurText>
      <span aria-hidden className="comment-mark">
        {" */"}
      </span>
    </Tag>
  );
}

type SectionProps = {
  id?: string;
  title: string;
  intro?: ReactNode;
  /** Right-hand slot beside the heading (a note, a link). */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Shared section frame: one container width, one heading voice, one rhythm. */
export function Section({ id, title, intro, aside, children, className }: SectionProps) {
  return (
    <section id={id} className={cn("py-section", className)}>
      <div className="container">
        <div className="mb-12 grid gap-6 lg:mb-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-end">
          <div>
            <SectionTitle>{title}</SectionTitle>
            {intro && <div className="mt-5 max-w-2xl text-lead font-light text-muted">{intro}</div>}
          </div>
          {aside && <div className="text-body-lg text-muted lg:text-right">{aside}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}
