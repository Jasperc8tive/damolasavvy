import Link from "next/link";
import { Alert, Chip, Lead, Meta } from "@/components/ds/Text";
import { Reading, Section, Wrap } from "@/components/ds/Layout";
import { Card } from "@/components/ds/Card";
import { JsonLd } from "@/components/seo/JsonLd";
import { classification, type Entry } from "@/lib/content/loader";
import { headingsOf, renderMdx } from "@/lib/content/mdx";
import { PUBLICATION_STATUSES } from "@/lib/ds/taxonomy";
import { articleLd, breadcrumbLd } from "@/lib/seo/jsonld";

type Pub = Entry<"perspectives" | "insights">;

const SECTION_LABEL = { perspectives: "Perspectives", insights: "Knowledge Library" } as const;

export function formatDate(iso?: string) {
  if (!iso) return "";
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function Breadcrumbs({ trail }: { trail: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="ds-meta m-0 flex list-none flex-wrap gap-2 p-0">
        {trail.map((t, i) => (
          <li key={t.path} className="flex gap-2">
            {i > 0 ? <span aria-hidden="true">/</span> : null}
            {i === trail.length - 1 ? (
              <span aria-current="page">{t.name}</span>
            ) : (
              <Link href={t.path}>{t.name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * Provisional publication template (Phase 2). It proves the content model,
 * classification, sources, update history and structured data. Phase 3
 * replaces the layout with the Board 10.20.07/08 essay design.
 */
export async function PublicationView({ entry }: { entry: Pub }) {
  const { data } = entry;
  const { series, territory, collection } = classification(entry);
  const headings = headingsOf(entry.body);
  const content = await renderMdx(entry.body);
  const section = SECTION_LABEL[entry.type];
  const trail = [
    { name: "Home", path: "/" },
    { name: section, path: `/${entry.type}/` },
    { name: data.title, path: entry.href },
  ];

  return (
    <article>
      {entry.isPublic ? (
        <JsonLd
          data={[
            articleLd({
              path: entry.href,
              headline: data.title,
              description: data.description,
              datePublished: data.publishedAt as string,
              dateModified: data.updatedAt,
              section: series.title,
              keywords: [series.title, territory, collection, data.format],
            }),
            breadcrumbLd(trail),
          ]}
        />
      ) : null}

      <Section>
        <Wrap>
          <Breadcrumbs trail={trail} />
          {!entry.isPublic ? (
            <Alert title="Not published" className="mb-8">
              Status: {PUBLICATION_STATUSES[data.status]}. This page is visible only on a local development server.
            </Alert>
          ) : null}
          <Reading className="!mx-0">
            <Meta>
              {data.id} · <Link href={`/insights/series/${series.slug}/`}>{series.title}</Link> · {data.format}
            </Meta>
            <h1 className="mt-4">{data.title}</h1>
            <Lead className="mt-6">{data.description}</Lead>
            <div className="ds-row mt-6">
              <Chip>{data.evidence}</Chip>
              <Chip>Territory: {territory}</Chip>
              <Chip>Collection: {collection}</Chip>
            </div>
            <p className="ds-note mt-4">
              By {data.author}
              {data.publishedAt ? (
                <>
                  {" "}
                  · Published <time dateTime={data.publishedAt}>{formatDate(data.publishedAt)}</time>
                </>
              ) : null}
              {data.updatedAt ? (
                <>
                  {" "}
                  · Updated <time dateTime={data.updatedAt}>{formatDate(data.updatedAt)}</time>
                </>
              ) : null}
            </p>
          </Reading>
        </Wrap>
      </Section>

      <Section className="!pt-0">
        <Wrap>
          {headings.length > 1 ? (
            <nav aria-labelledby="toc-title" className="ds-reading !mx-0 mb-10">
              <h2 id="toc-title" className="ds-meta !font-ds-mono !text-[12px] !tracking-[.06em]">
                Contents
              </h2>
              <ol className="mt-2 list-decimal pl-5">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`}>{h.text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}
          <Reading className="ds-prose !mx-0">{content}</Reading>

          {data.sources.length ? (
            <section aria-labelledby="sources-title" className="ds-reading !mx-0 mt-12">
              <h2 id="sources-title" className="!text-[28px]">
                Sources
              </h2>
              <ol className="mt-4 grid list-decimal gap-2 pl-5">
                {data.sources.map((s) => (
                  <li key={s.title}>
                    {s.url ? (
                      <a href={s.url} rel="noopener noreferrer">
                        {s.title}
                      </a>
                    ) : (
                      s.title
                    )}
                    {s.publisher ? `, ${s.publisher}` : ""}
                    {s.date ? ` (${s.date})` : ""}
                    {s.note ? <span className="ds-note block">{s.note}</span> : null}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {data.updates.length ? (
            <section aria-labelledby="updates-title" className="ds-reading !mx-0 mt-12">
              <h2 id="updates-title" className="!text-[28px]">
                Update history
              </h2>
              <ul className="mt-4 grid list-disc gap-2 pl-5">
                {data.updates.map((u) => (
                  <li key={`${u.date}-${u.note}`}>
                    <time dateTime={u.date}>{formatDate(u.date)}</time>: {u.note}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </Wrap>
      </Section>
    </article>
  );
}

/** List of publication cards, used by archives. Callers never pass an empty list. */
export function PublicationList({ items, headingLevel = 2 }: { items: Pub[]; headingLevel?: 2 | 3 }) {
  return (
    <ul className="ds-thirds m-0 list-none p-0">
      {items.map((e) => {
        const { series } = classification(e);
        return (
          <li key={e.data.id}>
            <Card
              kind="editorial"
              id={e.data.id}
              title={e.data.title}
              excerpt={e.data.description}
              href={e.href}
              series={series.title}
              format={e.data.format}
              evidence={e.data.evidence}
              status={e.isPublic ? "published" : e.data.status === "published" ? "approved" : e.data.status}
              cover={e.data.cover ? { motif: e.data.cover } : undefined}
              headingLevel={headingLevel}
            />
          </li>
        );
      })}
    </ul>
  );
}
