/**
 * Homepage (decisions D14, D17 and D18), in the order of the master redesign
 * directive. Client work leads: eight client homepages stand as an elevation,
 * and the page then goes down to what they rest on. The testimonial comes from
 * its case study (consent: D5). Sections without approved, live content are
 * omitted, and every link goes to a live page (D9).
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Section, Wrap } from "@/components/ds/Layout";
import { Capabilities } from "@/components/site/Capabilities";
import { Cta, Portrait } from "@/components/site/Editorial";
import { Elevation } from "@/components/site/Elevation";
import { Exhibit } from "@/components/site/Exhibit";
import { InterfacesFigure, LayersFigure, ThinkingFigure } from "@/components/site/Figures";
import { LegacyHashRedirect } from "@/components/site/LegacyHashRedirect";
import { Recording } from "@/components/site/Recording";
import { firstParagraph, readingMinutes } from "@/lib/content/excerpt";
import { byNewest, getRenderable, getRenderableBySlug } from "@/lib/content/loader";
import { liveRoutes } from "@/lib/ds/live";
import { videoSources } from "@/lib/ds/recording";
import { byShowcase, FEATURED } from "@/lib/ds/showcase";
import { BRAND } from "@/lib/ds/taxonomy";
import { pageMetadata } from "@/lib/seo/metadata";
import "@/styles/ds/home.css";

const DESCRIPTION =
  "Damola Savvy connects business strategy, brand thinking, digital architecture and human behaviour to build websites and brands with a purpose.";

export const metadata: Metadata = {
  ...pageMetadata({ title: BRAND.designation, description: DESCRIPTION, path: "/" }),
  title: { absolute: `${BRAND.name} · ${BRAND.designation}` },
};

/** Whose words are quoted. */
const TESTIMONIAL_FROM = "skirttique";

/** What a website is part of, in the directive's words and order. */
const SYSTEM = ["Positioning", "Audience understanding", "Content", "Technology", "Visibility", "Commercial objectives"];

export default function HomePage() {
  const live = liveRoutes();
  const work = byShowcase(getRenderable("work"));
  const featured = FEATURED.flatMap(({ slug, frame }) => {
    const entry = work.find((e) => e.slug === slug);
    if (!entry?.data.video || !entry.data.poster) return [];
    const tall = entry.data.video.replace(/-desktop\.mp4$/, "-phone");
    const recording =
      frame === "tall"
        ? {
            sources: [
              { src: `${tall}.webm`, type: "video/webm" },
              { src: `${tall}.mp4`, type: "video/mp4" },
            ],
            poster: `${tall}.webp`,
            size: [780, 1120] as const,
          }
        : { sources: videoSources(entry.data.video, { half: frame !== "full" }), poster: entry.data.poster };
    return [{ entry, frame, recording, brief: firstParagraph(entry.body, "The brief") }];
  });
  const rest = work.filter((e) => !featured.some((f) => f.entry === e));
  const words = work.find((e) => e.slug === TESTIMONIAL_FROM)?.data.testimonial;
  const theory = getRenderableBySlug("frameworks", "digital-disconnect");
  const method = getRenderableBySlug("frameworks", "connected-growth");
  const essays = getRenderable("perspectives").sort(byNewest);
  const [lead, ...others] = essays;

  const legacy: Record<string, string> = { "#enquiry": "/contact/", "#contact": "/contact/" };
  if (live.has("/advisory/")) legacy["#enquiry"] = "/advisory/#enquiry";
  if (live.has("/work/")) Object.assign(legacy, { "#work": "/work/", "#stories": "/work/" });

  return (
    <>
      <LegacyHashRedirect map={legacy} />

      <section className="ds-home-open" aria-labelledby="home-title">
        <div className="ds-wrap">
          <div className="ds-home-text">
            <p className="ds-meta">
              {BRAND.author}, {BRAND.designation}
            </p>
            <h1 id="home-title">
              <span>Designed with intelligence.</span> <span>Built for growth.</span>
            </h1>
            <p className="ds-lead">
              I connect business strategy, brand thinking, digital architecture and human behaviour to build experiences
              that make businesses more meaningful, effective and valuable.
            </p>
            <div className="ds-ctas">
              <Cta href="/work/">Explore selected work</Cta>
              <Cta href="/think/">Explore my thinking</Cta>
            </div>
          </div>
          <Elevation work={work} />
        </div>
      </section>

      <section className="ds-ground ds-dark" aria-labelledby="ground">
        <Wrap>
          <div className="ds-ground-head">
            <h2 id="ground">Beautiful websites are not enough.</h2>
            <p>A website is not an isolated business asset. It is part of a larger system connecting:</p>
          </div>
          <ol className="ds-strata">
            {SYSTEM.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p className="ds-bedrock">{BRAND.philosophy}</p>
        </Wrap>
      </section>

      <Section aria-labelledby="work" className="ds-home-work">
        <Exhibit head={<h2 id="work">Selected work</h2>}>
          <ul className="ds-exhibit">
            {featured.map(({ entry: { slug, href, data }, frame, recording, brief }) => (
              <li key={slug} data-frame={frame}>
                <article>
                  <div className="ds-frame">
                    <Recording {...recording} title={data.title} />
                  </div>
                  <div className="ds-exhibit-text">
                    <h3>
                      <Link href={href}>{data.title}</Link>
                    </h3>
                    <p>{brief ?? data.description}</p>
                    <p className="ds-meta">{data.industry}</p>
                    <p className="ds-meta">{data.role}</p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </Exhibit>
        <Wrap>
          <ul className="ds-ledger">
            {rest.map(({ slug, href, data }) => (
              <li key={slug}>
                <h3>
                  <Link href={href}>{data.title}</Link>
                </h3>
                <p>{data.industry}</p>
                <p>{data.role}</p>
              </li>
            ))}
          </ul>
          <Cta href="/work/">See all selected work</Cta>
        </Wrap>
      </Section>

      <Section aria-labelledby="capabilities" className="ds-home-capabilities">
        <Wrap>
          <div>
            <h2 id="capabilities">Where strategy meets execution.</h2>
            <Cta href="/expertise/">See the expertise in full</Cta>
          </div>
          <Capabilities work={work} />
        </Wrap>
      </Section>

      {words ? (
        <section className="ds-home-words" aria-label={`${words.name} on working with Damola`}>
          <Wrap>
            <figure>
              <blockquote>“{words.quote}”</blockquote>
              <figcaption>
                {words.name}, {words.role}
              </figcaption>
            </figure>
          </Wrap>
        </section>
      ) : null}

      <Section tone="quiet" aria-labelledby="ideas" className="ds-home-ideas">
        <Wrap>
          <h2 id="ideas">A different way to think about digital growth.</h2>
          {theory?.data.kind === "theory" ? (
            <article>
              <InterfacesFigure interfaces={theory.data.model.interfaces.map((i) => i.name)} />
              <div>
                <h3>
                  <Link href={theory.href}>{theory.data.title}</Link>
                </h3>
                <p>{theory.data.proposition.lead}</p>
                <p className="ds-meta">A developing theory. Eight places where a business can lose the connection.</p>
              </div>
            </article>
          ) : null}
          {method?.data.kind === "methodology" ? (
            <article>
              <LayersFigure layers={method.data.layers.items.map((l) => l.name)} />
              <div>
                <h3>
                  <Link href={method.href}>{method.data.title}</Link>
                </h3>
                <p>{method.data.idea.lead}</p>
                <p className="ds-meta">A proposed methodology, still to be validated in practice.</p>
              </div>
            </article>
          ) : null}
          <article>
            <ThinkingFigure />
            <div>
              <h3>
                <Link href="/about/#philosophy">{BRAND.territory}</Link>
              </h3>
              <p>
                Customer knowledge becomes more useful when it informs the decisions a business makes about value, brand,
                content, search and experience.
              </p>
              <p className="ds-meta">The territory the theory and the framework belong to.</p>
            </div>
          </article>
          {live.has("/research/") ? <Cta href="/research/">Explore Savvy Research</Cta> : null}
        </Wrap>
      </Section>

      {lead ? (
        <Section aria-labelledby="perspective" className="ds-home-journal">
          <Wrap>
            <div className="ds-home-journal-head">
              <h2 id="perspective">The Savvy Perspective</h2>
              <p>
                Essays on why people choose, what a business promises them and how its website, content and search can
                help. New here? Begin with the reading path. <Link href="/start-here/">Start here</Link>
              </p>
            </div>
            <ul>
              {[lead, ...others.slice(0, 3)].map((e, i) => (
                <li key={e.slug} data-lead={i === 0 ? "" : undefined}>
                  <h3>
                    <Link href={e.href}>{e.data.title}</Link>
                  </h3>
                  {i === 0 ? <p>{e.data.description}</p> : null}
                  <p className="ds-meta">
                    {e.data.format}, {readingMinutes(e.body)} minute read
                  </p>
                </li>
              ))}
            </ul>
            <Cta href="/perspectives/">Read The Savvy Perspective</Cta>
          </Wrap>
        </Section>
      ) : null}

      <Section aria-labelledby="author" className="ds-home-author">
        <Wrap>
          <Portrait />
          <div>
            <h2 id="author">Curiosity is the foundation of better thinking.</h2>
            <p className="ds-lead">
              My professional journey has developed across digital marketing, SEO, brand communication and website
              projects. Each discipline has shaped the way I understand the others.
            </p>
            <p>
              Working with businesses across different industries has encouraged me to look beyond individual marketing
              activities. I became interested in the questions that come before a campaign, a website or a piece of
              content.
            </p>
            <Cta href="/about/">More about Damola</Cta>
          </div>
        </Wrap>
      </Section>

      <Section tone="dark" aria-labelledby="enquire" className="ds-forest ds-home-close">
        <Wrap>
          <h2 id="enquire">Good work begins with a good conversation.</h2>
          <div>
            <p className="ds-lead">
              If you are building something meaningful and want to connect strategy, design and technology more
              effectively, I would like to hear about it.
            </p>
            <Cta href={live.has("/advisory/") ? "/advisory/#enquiry" : "/contact/"}>Start a conversation</Cta>
          </div>
        </Wrap>
      </Section>
    </>
  );
}
