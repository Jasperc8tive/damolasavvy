/**
 * Selected work (/work/). Decision D4: role and scope come first; outcome
 * figures appear only with the client's recorded written permission (the
 * schema refuses them otherwise). D5: testimonials carry consent.
 */
import Link from "next/link";
import { Button } from "@/components/ds/Button";
import { Section, Wrap } from "@/components/ds/Layout";
import { Alert, Lead, Note } from "@/components/ds/Text";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { WorkPlate } from "@/components/site/Artwork";
import { CaseFilm } from "@/components/site/CaseFilm";
import { SilkPanel } from "@/components/site/SilkPanel";
import { getRenderable, type Entry } from "@/lib/content/loader";
import { renderMdx } from "@/lib/content/mdx";
import { tallSources, videoSources } from "@/lib/ds/recording";
import { byShowcase, FEATURED, trimmed } from "@/lib/ds/showcase";
import { PUBLICATION_STATUSES } from "@/lib/ds/taxonomy";
import { breadcrumbLd } from "@/lib/seo/jsonld";

type Case = Entry<"work">;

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
    { name: data.title, path: entry.href },
  ];

  const tall = FEATURED.includes(entry.slug);
  const others = byShowcase(getRenderable("work"));
  const next = others[(others.findIndex((e) => e.slug === entry.slug) + 1) % others.length];

  return (
    <article className="ds-case">
      {entry.isPublic ? <JsonLd data={breadcrumbLd(trail)} /> : null}
      <Section className="ds-silk-open ds-case-open">
        <Wrap>
          <Breadcrumbs trail={trail} />
          {!entry.isPublic ? (
            <Alert title="Not published" className="mb-8">
              Status: {PUBLICATION_STATUSES[data.status]}. This page is visible only on a local development server.
            </Alert>
          ) : null}
          <div>
            <h1>{data.title}</h1>
            <div className="ds-case-intro">
              <Lead>{data.description}</Lead>
              {data.liveUrl ? (
                <Button href={data.liveUrl} variant="outline" rel="noopener noreferrer">
                  Visit the website
                  <span className="sr-only"> (opens the client’s site)</span>
                </Button>
              ) : null}
            </div>
          </div>
        </Wrap>
      </Section>

      {data.video ? (
        <CaseFilm
          title={data.title}
          sources={[...(tall ? tallSources(data.video) : []), ...videoSources(data.video)]}
          poster={data.poster}
          tallPoster={tall ? data.video.replace(/-desktop\.mp4$/, "-phone.webp") : undefined}
          trim={trimmed(entry.slug)}
        />
      ) : null}

      <Section>
        <Wrap>
          {data.video ? null : (
            <figure className="ds-plate mb-16">
              <WorkPlate slug={entry.slug} />
              <figcaption className="ds-note">Conceptual illustration, not a project photograph</figcaption>
            </figure>
          )}
          <dl className="ds-case-facts">
            <div>
              <dt>My role</dt>
              <dd>{data.role}</dd>
            </div>
            <div>
              <dt>Industry</dt>
              <dd>{data.industry}</dd>
            </div>
            <div>
              <dt>Scope</dt>
              <dd>
                <ul>
                  {data.scope.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>

          <div className="ds-prose ds-case-story">{content}</div>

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

          <Note className="ds-case-note">
            {VERIFICATION[data.verification]} Results are shown only with the client’s written permission.
          </Note>
        </Wrap>
      </Section>

      {data.testimonial ? (
        <Section tone="dark" className="ds-silk ds-case-words" aria-label={`${data.testimonial.name} on working with Damola`}>
          <SilkPanel />
          <Wrap>
            <figure>
              <blockquote>“{data.testimonial.quote}”</blockquote>
              <figcaption>
                {data.testimonial.name}
                {data.testimonial.role ? `, ${data.testimonial.role}` : ""}
              </figcaption>
            </figure>
          </Wrap>
        </Section>
      ) : null}

      <nav className="ds-case-next" aria-label="More work">
        <Wrap>
          {next && next.slug !== entry.slug ? (
            <p>
              <span>Next project</span>
              <Link href={next.href}>{next.data.title}</Link>
            </p>
          ) : null}
          <Link href="/work/" className="ds-action-link">
            All selected work
          </Link>
        </Wrap>
      </nav>
    </article>
  );
}
