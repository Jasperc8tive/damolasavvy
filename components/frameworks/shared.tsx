/** Shared parts of the two framework pages (Boards 10.20.10 and 10.20.11). */
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cover, type CoverMotif } from "@/components/ds/Cover";
import { Section, Wrap } from "@/components/ds/Layout";
import { Alert, Chip, Lead, Meta } from "@/components/ds/Text";
import { Breadcrumbs, formatDate } from "@/components/content/PublicationView";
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
  motif,
  figure,
  caption,
  children,
}: {
  entry: Entry<"frameworks">;
  motif: CoverMotif;
  figure: string;
  caption: string;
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
    <Section aria-labelledby="framework-title">
      {entry.isPublic ? <JsonLd data={breadcrumbLd(trail)} /> : null}
      <Wrap>
        <Breadcrumbs trail={trail} />
        {!entry.isPublic ? (
          <Alert title="Not published" className="mb-8">
            Status: {PUBLICATION_STATUSES[data.status]}. This page is visible only on a local development server.
          </Alert>
        ) : null}
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <Meta>{data.statusLine}</Meta>
            <h1 id="framework-title" className="mt-4">
              {data.title}.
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
          <figure className="m-0">
            <Cover motif={motif} meta={figure} />
            <figcaption className="ds-note mt-3">{caption}</figcaption>
          </figure>
        </div>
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
      <path d="M120 24Q150 -10 180 24" style={{ stroke: "var(--ds-sage)", strokeDasharray: "3 4", fill: "none" }} />
      <circle cx={120} cy={24} r={5} style={{ fill: "var(--ds-earth)" }} />
      <circle cx={180} cy={24} r={5} style={{ fill: "var(--ds-earth)" }} />
      <circle cx={150} cy={offset} r={3} style={{ fill: "var(--ds-brass)" }} />
    </svg>
  );
}
