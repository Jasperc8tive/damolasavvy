import Link from "next/link";
import type { ReactNode } from "react";
import { Cover, type CoverMotif } from "./Cover";
import {
  PUBLICATION_STATUSES,
  RESEARCH_STATUSES,
  type EvidenceClassification,
  type PublicationStatus,
  type ResearchStatus,
} from "@/lib/ds/taxonomy";
import { cn } from "@/lib/cn";

/**
 * Publication / research / case card (Board 17 rule 6): id, title, excerpt,
 * series, format, evidence classification, status, cover, canonical href.
 *
 * Status is always shown as text unless the item is published, so drafts and
 * proposals can never pass as published work. Phase 2 content loaders also
 * keep non-published items out of production entirely.
 */
type CardCommon = {
  id: string;
  title: string;
  excerpt?: ReactNode;
  href?: string;
  /** e.g. series title or "Case study". */
  series?: string;
  /** e.g. "Essay", "Insight", "Video". */
  format?: string;
  cover?: { motif: CoverMotif; tone?: "dark" | "light" };
  headingLevel?: 2 | 3 | 4;
  className?: string;
};

export type CardProps =
  | (CardCommon & { kind: "editorial"; status: PublicationStatus; evidence: EvidenceClassification })
  | (CardCommon & { kind: "research"; researchStatus: ResearchStatus; evidence: EvidenceClassification })
  | (CardCommon & { kind: "case"; status: PublicationStatus; role: string });

function statusLabel(props: CardProps): string | null {
  if (props.kind === "research") return RESEARCH_STATUSES[props.researchStatus];
  return props.status === "published" ? null : PUBLICATION_STATUSES[props.status];
}

export function Card(props: CardProps) {
  const { id, title, excerpt, href, series, format, cover, headingLevel = 3, className } = props;
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4";
  const status = statusLabel(props);
  const metaParts = [id, series, format].filter(Boolean).join(" · ");

  return (
    <article className={cn("ds-card", className)}>
      {cover ? <Cover motif={cover.motif} tone={cover.tone} /> : null}
      <div className="ds-card-body">
        <p className="ds-meta">{metaParts}</p>
        <Heading className="ds-card-title">{href ? <Link href={href}>{title}</Link> : title}</Heading>
        {excerpt ? <p>{excerpt}</p> : null}
        <div className="ds-row">
          {props.kind !== "case" ? <span className="ds-chip">{props.evidence}</span> : null}
          {props.kind === "case" ? <span className="ds-chip">Role: {props.role}</span> : null}
          {status ? <span className="ds-chip">Status: {status}</span> : null}
        </div>
      </div>
    </article>
  );
}
