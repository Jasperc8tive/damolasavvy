/** Shared parts of the two framework pages (Boards 10.20.10 and 10.20.11). */
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Section, Wrap } from "@/components/ds/Layout";
import { Alert, Chip, Lead } from "@/components/ds/Text";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import { formatDate } from "@/components/content/PublicationView";
import { Eyebrow, SectionIndex } from "@/components/site/Editorial";
import { SystemPlate, TitleWithEmphasis } from "@/components/site/SystemPlate";
import { JsonLd } from "@/components/seo/JsonLd";
import { getRenderableBySlug, type Entry } from "@/lib/content/loader";
import { BRAND, PUBLICATION_STATUSES } from "@/lib/ds/taxonomy";
import { breadcrumbLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export const FRAMEWORKS_TITLE = "Frameworks";

export function frameworkMetadata(slug: string): Metadata {
  const entry = getRenderableBySlug("frameworks", slug);
  if (!entry) return { robots: { index: false, follow: false } };
  return pageMetadata({
    title: entry.data.title,
    description: entry.data.description,
    path: entry.href,
    noindex: !entry.isPublic,
  });
}

export function FrameworkHero({
  entry,
  state,
  callout,
  labels,
  caption,
  sections,
  children,
}: {
  entry: Entry<"frameworks">;
  state: "broken" | "restored";
  callout: string;
  labels: [left: string, right: string];
  caption: string;
  /** Sections offered under the opening. */
  sections: [id: string, label: string][];
  /** Page actions. */
  children: ReactNode;
}) {
  const { data } = entry;
  const trail = [
    { name: "Home", path: "/" },
    { name: FRAMEWORKS_TITLE, path: "/frameworks/" },
    { name: data.title, path: entry.href },
  ];
  const updated = data.updatedAt ?? data.publishedAt;
  return (
    <Section aria-labelledby="framework-title" className="!pb-0 !pt-8">
      {entry.isPublic ? <JsonLd data={breadcrumbLd(trail)} /> : null}
      <Wrap>
        <Breadcrumbs trail={trail} />
        {!entry.isPublic ? (
          <Alert title="Not published" className="mb-8">
            Status: {PUBLICATION_STATUSES[data.status]}. This page is visible only on a local development server.
          </Alert>
        ) : null}
        <div className="ds-opening">
          <div>
            <Eyebrow>{data.statusLine}</Eyebrow>
            <h1 id="framework-title" className="ds-hero-title mt-6">
              <TitleWithEmphasis>{`${data.title}.`}</TitleWithEmphasis>
            </h1>
            <p className="mt-5">
              <Chip>{data.label}</Chip>
            </p>
            <Lead className="mt-6">{data.description}</Lead>
            <div className="ds-row mt-8">{children}</div>
            <p className="ds-note mt-6">
              By {BRAND.fullName} · Publishing as {BRAND.author}
              {updated ? (
                <>
                  {" · Last updated "}
                  <time dateTime={updated}>{formatDate(updated)}</time>
                </>
              ) : null}
            </p>
          </div>
          <SystemPlate state={state} callout={callout} labels={labels} caption={caption} />
        </div>
        <SectionIndex items={sections} className="mt-14" />
      </Wrap>
    </Section>
  );
}

/** Label and text pairs inside an explorer or scenario panel. */
export function Facts({ items }: { items: [label: string, text: string][] }) {
  return (
    <dl className="ds-facts">
      {items.map(([label, text]) => (
        <div key={label}>
          <dt className="ds-meta">{label}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A connection with a break between its two points. Decorative. */
export function BreakGlyph({ offset = 7 }: { offset?: number }) {
  return (
    <svg className="ds-glyph" viewBox="0 0 300 48" aria-hidden="true" focusable="false">
      <path d="M3 24H120M180 24H297" style={{ stroke: "var(--ds-border)", fill: "none" }} />
      <path d="M120 24Q150 -10 180 24" style={{ stroke: "var(--ds-graphite)", strokeDasharray: "3 4", fill: "none" }} />
      <circle cx={120} cy={24} r={5} style={{ fill: "var(--ds-heading)" }} />
      <circle cx={180} cy={24} r={5} style={{ fill: "var(--ds-heading)" }} />
      <circle cx={150} cy={offset} r={3} style={{ fill: "var(--ds-mark)" }} />
    </svg>
  );
}
