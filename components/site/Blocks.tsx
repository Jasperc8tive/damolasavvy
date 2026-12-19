/**
 * Building blocks for the launch pages (homepage, About, Start Here,
 * Contact). Copy passed into them comes from the Stage 10 boards; see each
 * page for its source.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { Meta } from "@/components/ds/Text";
import { Eyebrow, SplitHeading } from "@/components/site/Editorial";
import { cn } from "@/lib/cn";

/**
 * Numbered section heading: "01 / Eyebrow", a heading and an optional lead.
 * Full-width sections set the lead beside the heading; inside a column
 * (`className` given) it sits below.
 */
export function SectionHeading({
  id,
  number,
  eyebrow,
  title,
  lead,
  className,
}: {
  id: string;
  number?: string;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  className?: string;
}) {
  const label = number ? `${number} / ${eyebrow}` : eyebrow;
  if (className === undefined) return <SplitHeading id={id} eyebrow={label} title={title} lead={lead} />;
  return (
    <div className={cn("mb-10 grid max-w-[46rem] gap-4", className)}>
      <Eyebrow>{label}</Eyebrow>
      <h2 id={id} className="ds-title">
        {title}
      </h2>
      {lead ? <p className="ds-lead">{lead}</p> : null}
    </div>
  );
}

/** Two-digit section numbers for the sections a page actually renders. */
export function numberer() {
  let n = 0;
  return () => String(++n).padStart(2, "0");
}

/**
 * A titled panel. When `href` is given the title links there; pages pass an
 * href only for destinations that exist (lib/ds/live.ts, decision D9).
 */
export function Tile({
  meta,
  title,
  children,
  href,
  action,
  status,
  headingLevel = 3,
}: {
  meta?: string;
  title: string;
  children?: ReactNode;
  href?: string;
  action?: string;
  status?: string;
  headingLevel?: 2 | 3;
}) {
  const Heading = `h${headingLevel}` as "h2" | "h3";
  return (
    <div className="ds-panel flex h-full flex-col gap-3">
      {meta ? <Meta>{meta}</Meta> : null}
      <Heading className="!text-[28px]">{title}</Heading>
      {children ? <div className="grid gap-3">{children}</div> : null}
      {status ? <p className="ds-note mt-auto pt-2">{status}</p> : null}
      {href ? (
        <p className={status ? "" : "mt-auto pt-2"}>
          <Link href={href} className="ds-action-link">
            {action ?? "Explore"}
            <span className="sr-only">: {title}</span>
          </Link>
        </p>
      ) : null}
    </div>
  );
}

/** Ordered grid of tiles, stacking on small screens. */
export function TileGrid({ children, count = 3 }: { children: ReactNode; count?: 2 | 3 }) {
  return <ul className={cn("m-0 list-none p-0", count === 3 ? "ds-thirds" : "ds-pair")}>{children}</ul>;
}
