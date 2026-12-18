/**
 * Selected work (/work/). Decision D4: role and scope come first; outcome
 * figures appear only with the client's recorded written permission (the
 * schema refuses them otherwise). D5: testimonials carry consent.
 */
import Link from "next/link";
import { Reading, Section, Wrap } from "@/components/ds/Layout";
import { Alert, Chip, Lead, Meta, Note, Quote } from "@/components/ds/Text";
import { Card } from "@/components/ds/Card";
import { Breadcrumbs } from "@/components/content/PublicationView";
import { JsonLd } from "@/components/seo/JsonLd";
import type { Entry } from "@/lib/content/loader";
import { renderMdx } from "@/lib/content/mdx";
import { PUBLICATION_STATUSES } from "@/lib/ds/taxonomy";
import { breadcrumbLd } from "@/lib/seo/jsonld";

type Case = Entry<"work">;

/**
 * Responsive sources for a case-study recording (Board 10.20.18: responsive
 * sources). Recordings are encoded at three widths beside the file named in
 * the entry (`<id>-desktop.mp4`): a phone gets the 720px file, a tablet the
 * 1120px one, so nobody downloads the 1600px file on a small screen. Each
 * width comes as WebM first, then MP4. A file not named `-desktop.mp4` is
 * played as it is.
 */
const VIDEO_WIDTHS = [
  { label: "mobile", media: "(max-width: 639px)" },
  { label: "tablet", media: "(min-width: 640px) and (max-width: 1023px)" },
  { label: "desktop", media: "(min-width: 1024px)" },
] as const;

function videoSources(src: string) {
  const match = src.match(/^(.*)-desktop\.mp4$/);
  if (!match) {
    return [
      { src: src.replace(/\.mp4$/, ".webm"), type: "video/webm" },
      { src, type: "video/mp4" },
    ];
  }
  const base = match[1];
  return (["webm", "mp4"] as const).flatMap((ext) =>
    VIDEO_WIDTHS.map(({ label, media }) => ({ src: `${base}-${label}.${ext}`, type: `video/${ext}`, media }))
  );
}

const VERIFICATION: Record<Case["data"]["verification"], string> = {
  documented: "Role and scope are documented in Damola’s project records.",
  "client-confirmed": "Role and scope are confirmed by the client.",
  unverified: "Role and scope have not yet been verified.",
};

export async function CaseStudyView({ entry }: { entry: Case }) {
  const { data } = entry;
  const content = await renderMdx(entry.body);
  const trail = [
    { name: "Home", path: "/" },
    { name: "Selected work", path: "/work/" },
    { name: data.client, path: entry.href },
  ];

  return (
    <article>
      {entry.isPublic ? <JsonLd data={breadcrumbLd(trail)} /> : null}
      <Section>
        <Wrap>
          <Breadcrumbs trail={trail} />
          {!entry.isPublic ? (
            <Alert title="Not published" className="mb-8">
              Status: {PUBLICATION_STATUSES[data.status]}. This page is visible only on a local development server.
            </Alert>
          ) : null}
          <Reading className="!mx-0">
            <Meta>Selected work · {data.industry}</Meta>
            <h1 className="mt-4">{data.title}</h1>
            <Lead className="mt-6">{data.description}</Lead>
          </Reading>

          <dl className="ds-pair mt-10 max-w-[56rem]">
            <div className="grid content-start gap-2">
              <dt className="ds-meta">My role</dt>
              <dd className="m-0">{data.role}</dd>
            </div>
            <div className="grid content-start gap-2">
              <dt className="ds-meta">Scope</dt>
              <dd className="m-0">
                <ul className="ds-row m-0 list-none p-0">
                  {data.scope.map((s) => (
                    <li key={s}>
                      <Chip>{s}</Chip>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
          {data.liveUrl ? (
            <p className="mt-6">
              <a href={data.liveUrl} rel="noopener noreferrer" className="ds-action-link">
                Visit the {data.client} website<span className="sr-only"> (opens the client’s site)</span>
              </a>
            </p>
          ) : null}
        </Wrap>
      </Section>

      {data.video ? (
        <Section tone="quiet" className="!py-10">
          <Wrap>
            <figure className="m-0">
              <video
                controls
                muted
                playsInline
                preload="none"
                poster={data.poster}
                className="block aspect-video w-full rounded-[var(--ds-radius)] bg-[var(--ds-forest)]"
              >
                {videoSources(data.video).map((source) => (
                  <source key={source.src} {...source} />
                ))}
              </video>
              <figcaption className="ds-note mt-3">Screen recording of the {data.client} website.</figcaption>
            </figure>
          </Wrap>
        </Section>
      ) : null}

      <Section className={data.video ? undefined : "!pt-0"}>
        <Wrap>
          <Reading className="ds-prose !mx-0">{content}</Reading>

          {data.outcomes.length ? (
            <section aria-labelledby="outcomes" className="ds-reading !mx-0 mt-12">
              <h2 id="outcomes" className="!text-[28px]">
                Outcomes
              </h2>
              <ul className="mt-4 grid list-disc gap-3 pl-5">
                {data.outcomes.map((o) => (
                  <li key={o.metric}>
                    <strong>{o.value}</strong> {o.metric}
                    <span className="ds-note block">
                      Source: {o.source}. Limitations: {o.limitations}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {data.testimonial ? (
            <div className="ds-reading !mx-0 mt-12">
              <Quote
                source={
                  <>
                    {data.testimonial.name}
                    {data.testimonial.role ? `, ${data.testimonial.role}` : ""}
                  </>
                }
              >
                “{data.testimonial.quote}”
              </Quote>
            </div>
          ) : null}

          <Note className="ds-reading !mx-0 mt-12">
            {VERIFICATION[data.verification]} Results are shown only with the client’s written permission.
          </Note>
          <p className="mt-6">
            <Link href="/work/" className="ds-action-link">All selected work</Link>
          </p>
        </Wrap>
      </Section>
    </article>
  );
}

/** Index cards. Callers never pass an empty list. */
export function CaseStudyList({ items }: { items: Case[] }) {
  return (
    <ul className="ds-thirds m-0 list-none p-0">
      {items.map((e) => (
        <li key={e.slug}>
          <Card
            kind="case"
            id={e.data.industry}
            title={e.data.title}
            excerpt={e.data.description}
            href={e.href}
            role={e.data.role}
            status={e.isPublic ? "published" : e.data.status === "published" ? "approved" : e.data.status}
            headingLevel={2}
          />
        </li>
      ))}
    </ul>
  );
}
