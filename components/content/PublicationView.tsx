import Link from "next/link";
import { Alert, Chip, Lead, Meta } from "@/components/ds/Text";
import { Reading, Section, Wrap } from "@/components/ds/Layout";
import { Card } from "@/components/ds/Card";
import { Cover } from "@/components/ds/Cover";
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
      <ol className="ds-meta m-0 flex list-none flex-wrap items-center gap-x-2 p-0">
        {trail.map((t, i) => (
          <li key={t.path} className="flex items-center gap-2">
            {i > 0 ? <span aria-hidden="true">/</span> : null}
            {i === trail.length - 1 ? (
              <span aria-current="page">{t.name}</span>
            ) : (
              <Link href={t.path} className="ds-action-link">{t.name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Reading time at about 230 words a minute, never less than a minute. */
function readingMinutes(body: string) {
  return Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 230));
}

/**
 * Publication template, after Board 10.20.08 (editorial reading): series line,
 * centred header with format, territory and evidence classification, byline
 * with reading time, optional cover, contents beside the text on wide screens
 * (above it on small ones), then sources and update history.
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

      <Section className="!pb-10">
        <Wrap>
          <Breadcrumbs trail={trail} />
          {!entry.isPublic ? (
            <Alert title="Not published" className="mb-8">
              Status: {PUBLICATION_STATUSES[data.status]}. This page is visible only on a local development server.
            </Alert>
          ) : null}
          <div className="ds-between border-b border-[var(--ds-border)] pb-4">
            <p className="m-0 font-ds-display text-[24px] italic">
              <Link href={`/insights/series/${series.slug}/`} className="!no-underline hover:!underline">
                {series.title}.
              </Link>
            </p>
            <Meta>
              {data.format} / {data.id}
            </Meta>
          </div>
          <header className="mx-auto mt-12 max-w-[52rem] text-center">
            <Meta>
              {data.format} · {territory} · {data.evidence}
            </Meta>
            <h1 className="mt-5">{data.title}</h1>
            <Lead className="mx-auto mt-6 max-w-[40rem]">{data.description}</Lead>
            <p className="ds-note mt-6">
              By <strong>{data.author}</strong> · {readingMinutes(entry.body)} min read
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
          </header>
          {data.cover ? <Cover motif={data.cover} meta={series.title} className="mt-12 !aspect-[16/5]" /> : null}
        </Wrap>
      </Section>

      <Section className="!pt-0">
        <Wrap>
          <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
            <aside className="lg:sticky lg:top-24 lg:self-start">
              {headings.length > 1 ? (
                <nav aria-labelledby="toc-title">
                  <h2 id="toc-title" className="ds-meta !font-ds-mono !text-[12px] !tracking-[.06em]">
                    In this {data.format.toLowerCase()}
                  </h2>
                  <ol className="mt-3 grid list-none gap-0 p-0">
                    {headings.map((h, i) => (
                      <li key={h.id} className="border-b border-[var(--ds-border)] py-2">
                        <a href={`#${h.id}`} className="grid grid-cols-[2rem_1fr] text-[15px] !no-underline hover:!underline">
                          <span className="ds-meta" aria-hidden="true">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              ) : null}
              <ul className="ds-row m-0 mt-6 list-none p-0">
                <li>
                  <Chip>{data.evidence}</Chip>
                </li>
                <li>
                  <Chip>Territory: {territory}</Chip>
                </li>
                <li>
                  <Chip>Collection: {collection}</Chip>
                </li>
              </ul>
            </aside>

            <div>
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
            </div>
          </div>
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
