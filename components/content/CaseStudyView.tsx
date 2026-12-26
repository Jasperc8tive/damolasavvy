/**
 * One project (/work/<slug>/). Decision D28: the page wears the client's own
 * colour, opens on their name and website, and then shows their pages one after
 * another. D4: role and scope come before the story; outcome figures appear
 * only with the client's recorded written permission (the schema refuses them
 * otherwise). D5: testimonials carry consent.
 */
import Link from "next/link";
import { Section, Wrap } from "@/components/ds/Layout";
import { Alert, Note } from "@/components/ds/Text";
import { CaseDetails } from "@/components/content/CaseDetails";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { WorkPlate } from "@/components/site/Artwork";
import { CaseFilm } from "@/components/site/CaseFilm";
import { Arrow, Cta } from "@/components/site/Editorial";
import { getRenderable, type Entry } from "@/lib/content/loader";
import { renderMdx } from "@/lib/content/mdx";
import { tallSources, videoSources } from "@/lib/ds/recording";
import { elevationImage } from "@/lib/ds/elevation";
import { byShowcase, hasTallRecording, trimmed } from "@/lib/ds/showcase";
import { screenImage, screenRows, type Screen } from "@/lib/ds/pages";
import { PUBLICATION_STATUSES } from "@/lib/ds/taxonomy";
import { breadcrumbLd } from "@/lib/seo/jsonld";

type Case = Entry<"work">;

const VERIFICATION: Record<Case["data"]["verification"], string> = {
  documented: "Role and scope are documented in Damola’s project records.",
  "client-confirmed": "Role and scope are confirmed by the client.",
  unverified: "Role and scope have not yet been verified.",
};

/** The body in two parts: its first section, then everything after it. */
function parts(body: string): [first: string, rest: string] {
  const [first = "", ...rest] = body.split(/^(?=## )/m).filter((p) => p.trim());
  return [first, rest.join("")];
}

function Facts({ data }: { data: Case["data"] }) {
  return (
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
  );
}

function Visit({ url }: { url?: string }) {
  if (!url) return null;
  return (
    <a href={url} rel="noopener noreferrer" className="ds-cta">
      Visit the website
      <span className="sr-only"> (opens the client’s site)</span> <Arrow />
    </a>
  );
}

function Screens({ slug, title, rows }: { slug: string; title: string; rows: Screen[][] }) {
  return rows.map((row) => {
    const { view } = row[0];
    const list = (
      <ul data-view={view}>
        {row.map((screen) => (
          <li key={screen.file}>
            <figure>
              <div className="ds-case-screen">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img {...screenImage(slug, screen)} alt={`${screen.caption}, from the ${title} website`} loading="lazy" decoding="async" />
              </div>
              <figcaption>{screen.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    );
    // The phones scroll sideways in their own box on a small screen, so the box takes focus.
    return view === "phone" ? (
      <div key={row[0].file} className="ds-case-phones ds-dark ds-case-ground" role="region" aria-label={`${title} on a phone`} tabIndex={0}>
        {list}
      </div>
    ) : (
      <div key={row[0].file}>{list}</div>
    );
  });
}

export async function CaseStudyView({ entry }: { entry: Case }) {
  const { data, slug } = entry;
  const [brief, approach] = parts(entry.body);
  const trail = [
    { name: "Home", path: "/" },
    { name: "Selected work", path: "/work/" },
    { name: data.title, path: entry.href },
  ];

  const tall = hasTallRecording(slug);
  const others = byShowcase(getRenderable("work"));
  const next = others[(others.findIndex((e) => e.slug === slug) + 1) % others.length];
  const elevation = elevationImage(slug);
  const rows = screenRows(data.pages);
  const verification = <Note>{VERIFICATION[data.verification]} Results are shown only with the client’s written permission.</Note>;

  return (
    <>
      <article className="ds-case" data-client={slug}>
        {entry.isPublic ? <JsonLd data={breadcrumbLd(trail)} /> : null}

        <div className="ds-case-bar ds-dark ds-case-ground">
          <Wrap>
            <Breadcrumbs trail={trail} />
            <CaseDetails title={data.title}>
              <div>
                <Facts data={data} />
                <Visit url={data.liveUrl} />
              </div>
              <div>
                <div className="ds-prose">{await renderMdx(entry.body, { ids: false })}</div>
                {verification}
              </div>
            </CaseDetails>
          </Wrap>
        </div>

        <Section tone="dark" className="ds-case-open ds-case-ground">
          <Wrap>
            {!entry.isPublic ? (
              <Alert title="Not published" className="mb-8">
                Status: {PUBLICATION_STATUSES[data.status]}. This page is visible only on a local development server.
              </Alert>
            ) : null}
            <h1>{data.title}</h1>
            <p>{data.description}</p>
            <Visit url={data.liveUrl} />
          </Wrap>
        </Section>

        {data.video ? (
          <CaseFilm
            title={data.title}
            sources={[...(tall ? tallSources(data.video) : []), ...videoSources(data.video)]}
            poster={data.poster}
            tallPoster={tall ? data.video.replace(/-desktop\.mp4$/, "-phone.webp") : undefined}
            trim={trimmed(slug)}
          />
        ) : null}

        <Section className="ds-case-summary">
          <Wrap>
            <Facts data={data} />
            <div className="ds-prose">{await renderMdx(brief)}</div>
          </Wrap>
        </Section>

        {rows.length ? (
          <div className="ds-case-screens">
            <Screens slug={slug} title={data.title} rows={rows.slice(0, 2)} />
          </div>
        ) : null}

        <Section className="ds-case-body">
          <Wrap className="ds-case-story" data-elevation={elevation ? "" : undefined}>
            <div>
              {approach ? <div className="ds-prose">{await renderMdx(approach)}</div> : null}
              {data.outcomes.length ? (
                <section aria-labelledby="outcomes">
                  <h2 id="outcomes">Outcomes</h2>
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
              {verification}
            </div>
            <figure>
              {elevation ? (
                <>
                  <div className="ds-case-elevation">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      {...elevation}
                      sizes="(min-width: 900px) 40vw, 90vw"
                      alt={`The ${data.title} homepage, from the top`}
                      loading="lazy"
                    />
                  </div>
                  <figcaption className="ds-note">The homepage, from the top. Captured on 24 December 2026.</figcaption>
                </>
              ) : (
                <>
                  <WorkPlate slug={entry.slug} />
                  <figcaption className="ds-note">Conceptual illustration, not a project photograph</figcaption>
                </>
              )}
            </figure>
          </Wrap>
        </Section>

        {rows.length ? (
          <div className="ds-case-screens">
            <Screens slug={slug} title={data.title} rows={rows.slice(2)} />
            <p className="ds-note">Screens captured from the live website on 26 December 2026.</p>
          </div>
        ) : null}

        {data.testimonial ? (
          <Section className="ds-case-words" aria-label={`${data.testimonial.name} on working with Damola`}>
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
      </article>

      <nav className="ds-case-next ds-dark ds-case-ground" aria-label="More work" data-client={next?.slug}>
        <Wrap>
          <div>
            <span>Next project</span>
            <Cta href="/work/">All selected work</Cta>
          </div>
        </Wrap>
        {next && next.slug !== slug ? (
          <div className="ds-case-onward">
            <Wrap>
              <p>
                <Link href={next.href}>{next.data.title}</Link>
                <span>{next.data.description}</span>
              </p>
            </Wrap>
            {next.data.poster ? (
              <div className="ds-frame" data-trim={trimmed(next.slug)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={next.data.poster} width={1600} height={742} alt="" loading="lazy" />
              </div>
            ) : null}
          </div>
        ) : null}
      </nav>
    </>
  );
}
