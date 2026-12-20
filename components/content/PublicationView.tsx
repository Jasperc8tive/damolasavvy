import Link from "next/link";
import { Alert, Meta } from "@/components/ds/Text";
import { Section, Wrap } from "@/components/ds/Layout";
import { Card } from "@/components/ds/Card";
import { Cover } from "@/components/ds/Cover";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArrowLink, SplitHeading } from "@/components/site/Editorial";
import { HubCard } from "@/components/site/Hub";
import { classification, getRenderable, type Entry } from "@/lib/content/loader";
import { headingsOf, renderMdx } from "@/lib/content/mdx";
import { isLive } from "@/lib/ds/live";
import { BRAND, PUBLICATION_STATUSES } from "@/lib/ds/taxonomy";
import { articleLd, breadcrumbLd } from "@/lib/seo/jsonld";
import { Breadcrumbs } from "./Breadcrumbs";
import { ReadingTools } from "./ReadingTools";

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

/** Reading time at about 230 words a minute, never less than a minute. */
function readingMinutes(body: string) {
  return Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 230));
}

/** Where to read on: other public writing first, then the frameworks and the self-assessment. */
function readNext(entry: Pub) {
  const others = (["perspectives", "insights"] as const)
    .flatMap((type) => getRenderable(type) as Pub[])
    .filter((e) => e.href !== entry.href)
    .slice(0, 2)
    .map((e) => ({
      motif: "overlap" as const,
      meta: `${classification(e).series.title} / ${e.data.format}`,
      title: e.data.title,
      text: e.data.description,
      href: e.href,
      action: `Read the ${e.data.format.toLowerCase()}`,
    }));
  const ideas = [
    {
      motif: "gap" as const,
      meta: "Working theory",
      title: "The Digital Disconnect Theory",
      text: "A developing conceptual model for strategic misalignment.",
      href: "/research/digital-disconnect/",
      action: "Explore the theory",
    },
    {
      motif: "layers" as const,
      meta: "Proposed methodology",
      title: "The Connected Growth Framework",
      text: "Connect people, value, story, content, search and experience through measurement and learning.",
      href: "/frameworks/connected-growth/",
      action: "Explore the framework",
    },
    {
      motif: "loop" as const,
      meta: "Self-assessment",
      title: "Digital Alignment Self-Assessment",
      text: "Reflect on the connections between eight strategic business interfaces.",
      href: "/tools/digital-alignment-self-assessment/",
      action: "Open the self-assessment",
    },
  ].filter((i) => isLive(i.href));
  return [...others, ...ideas].slice(0, 3);
}

/**
 * Publication template, after the article page in Damola's website source
 * package: journal line, centred title, cover, then contents, text and
 * reading tools side by side (stacked on phones). Classification, dates,
 * sources and updates close the piece, with the author and where to read on.
 */
export async function PublicationView({ entry }: { entry: Pub }) {
  const { data } = entry;
  const { series, territory, collection } = classification(entry);
  const headings = headingsOf(entry.body);
  const content = await renderMdx(entry.body);
  const section = SECTION_LABEL[entry.type];
  const format = data.format.toLowerCase();
  const seriesHref = `/insights/series/${series.slug}/`;
  const trail = [
    { name: "Home", path: "/" },
    { name: section, path: `/${entry.type}/` },
    { name: data.title, path: entry.href },
  ];
  const next = readNext(entry);

  const contents = (
    <ol className="ds-contents">
      {headings.map((h, i) => (
        <li key={h.id}>
          <a href={`#${h.id}`}>
            <span className="ds-meta" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            {h.text}
          </a>
        </li>
      ))}
    </ol>
  );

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

      <Section className="!pb-10 !pt-12">
        <Wrap>
          <Breadcrumbs trail={trail} />
          {!entry.isPublic ? (
            <Alert title="Not published" className="mb-8">
              Status: {PUBLICATION_STATUSES[data.status]}. This page is visible only on a local development server.
            </Alert>
          ) : null}
          <div className="ds-between border-b border-[var(--ds-border)] pb-4">
            <p className="ds-essay-journal">
              <Link href={entry.type === "perspectives" ? "/perspectives/" : seriesHref}>
                {entry.type === "perspectives" ? "The Savvy Perspective" : series.title}.
              </Link>
            </p>
            <Meta>
              {data.format} / {data.id}
            </Meta>
          </div>
          <header className="ds-essay-head">
            <Meta>
              {data.format} · {territory} · {data.evidence}
            </Meta>
            <h1>{data.title}</h1>
            <p className="ds-essay-dek">{data.description}</p>
            <div className="ds-byline">
              <strong>{data.author}</strong>
              <Meta>
                {BRAND.fullName} · {readingMinutes(entry.body)} min read
                {data.publishedAt ? (
                  <>
                    {" · "}
                    <time dateTime={data.publishedAt}>{formatDate(data.publishedAt)}</time>
                  </>
                ) : null}
              </Meta>
            </div>
          </header>
          {data.cover ? <Cover motif={data.cover} meta={BRAND.creativeDirection} className="ds-essay-cover" /> : null}
        </Wrap>
      </Section>

      <Section className="ds-ruled !pt-0">
        <Wrap>
          <div className="ds-essay">
            <aside className="ds-essay-side" aria-label={`About this ${format}`}>
              {headings.length > 1 ? (
                <>
                  <nav aria-label={`In this ${format}`}>
                    <p className="ds-meta">In this {format}</p>
                    {contents}
                  </nav>
                  <details>
                    <summary>
                      In this {format} · {headings.length} sections
                    </summary>
                    {contents}
                  </details>
                </>
              ) : null}
            </aside>
            <ReadingTools target="reading" format={format} />
            <div id="reading" className="ds-essay-text">
              <div className="ds-prose">{content}</div>

              <section aria-labelledby="notes-title" className="ds-essay-notes">
                <Meta>Editorial transparency</Meta>
                <h2 id="notes-title">Evidence and reading notes</h2>
                <dl>
                  <dt>Classification</dt>
                  <dd>{data.evidence}</dd>
                  <dt>Series</dt>
                  <dd>{entry.isPublic ? <Link href={seriesHref}>{series.title}</Link> : series.title}</dd>
                  <dt>Territory</dt>
                  <dd>{territory}</dd>
                  <dt>Collection</dt>
                  <dd>{collection}</dd>
                  {data.publishedAt ? (
                    <>
                      <dt>Published</dt>
                      <dd>{formatDate(data.publishedAt)}</dd>
                    </>
                  ) : null}
                  {data.updatedAt ? (
                    <>
                      <dt>Updated</dt>
                      <dd>
                        <time dateTime={data.updatedAt}>{formatDate(data.updatedAt)}</time>
                      </dd>
                    </>
                  ) : null}
                </dl>
                {data.sources.length ? (
                  <>
                    <h3>Sources</h3>
                    <ol>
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
                  </>
                ) : null}
                {data.updates.length ? (
                  <>
                    <h3>Update history</h3>
                    <ul>
                      {data.updates.map((u) => (
                        <li key={`${u.date}-${u.note}`}>
                          <time dateTime={u.date}>{formatDate(u.date)}</time>: {u.note}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </section>

              <section aria-labelledby="author-title" className="ds-essay-author">
                <Meta>About the author</Meta>
                <h2 id="author-title">{BRAND.fullName}.</h2>
                <p>
                  Publishing as {BRAND.author}. {BRAND.designation} exploring customer intelligence, storytelling, search
                  and website architecture.
                </p>
                <ArrowLink href="/about/">Author profile</ArrowLink>
              </section>
            </div>
          </div>
        </Wrap>
      </Section>

      {next.length ? (
        <Section aria-labelledby="read-next" className="ds-read-next">
          <Wrap>
            <SplitHeading id="read-next" eyebrow="Continue the inquiry" title="Read across the connections." />
            <ul className="ds-thirds m-0 list-none p-0">
              {next.map((n) => (
                <li key={n.href}>
                  <HubCard motif={n.motif} meta={n.meta} title={n.title} href={n.href} action={n.action}>
                    {n.text}
                  </HubCard>
                </li>
              ))}
            </ul>
          </Wrap>
        </Section>
      ) : null}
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
