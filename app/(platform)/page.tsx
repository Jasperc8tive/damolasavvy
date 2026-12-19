/**
 * Homepage. Layout and artwork: Damola's website source package; copy: Board
 * 10.20.02 and 10.20.05 as approved. Sections without approved, live content
 * are omitted, not faked: the journal waits for a published essay and the
 * newsletter for its own page. Every link goes to a live page (D9).
 */
import type { Metadata } from "next";
import { Button } from "@/components/ds/Button";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead, Meta, Note } from "@/components/ds/Text";
import { ConnectedField, GapDrawing, LayersDrawing, TerritoryIcon, byPlate } from "@/components/site/Artwork";
import { numberer } from "@/components/site/Blocks";
import { Arrow, ArrowLink, Eyebrow, Portrait, ProjectCard, SplitHeading } from "@/components/site/Editorial";
import { LegacyHashRedirect } from "@/components/site/LegacyHashRedirect";
import { getRenderable } from "@/lib/content/loader";
import { liveRoutes } from "@/lib/ds/live";
import { BRAND, seriesById } from "@/lib/ds/taxonomy";
import { pageMetadata } from "@/lib/seo/metadata";

const DESCRIPTION =
  "DamolaSavvy explores how customer psychology, brand storytelling, search intelligence and website architecture connect to help businesses make better growth decisions.";

export const metadata: Metadata = {
  ...pageMetadata({ title: BRAND.philosophy, description: DESCRIPTION, path: "/" }),
  title: { absolute: `${BRAND.name} · ${BRAND.philosophy}` },
};

const TERRITORIES = [
  { name: "People", text: "Customer situations, motivations and decisions." },
  { name: "Value", text: "The outcomes customers genuinely hope to gain." },
  { name: "Story", text: "Brand meaning, relevance and credible promises." },
  { name: "Content", text: "Communication that serves real information needs." },
  { name: "Search", text: "Customer language and meaningful discovery." },
  { name: "Experience", text: "Digital environments that support decisions." },
];

export default function HomePage() {
  const live = liveRoutes();
  const href = (path: string) => (live.has(path) ? path : undefined);
  const perspectives = getRenderable("perspectives")
    .sort((a, b) => (b.data.publishedAt ?? "").localeCompare(a.data.publishedAt ?? ""))
    .slice(0, 3);
  const [lead, ...rest] = perspectives;
  const work = byPlate(getRenderable("work")).slice(0, 6);
  const study = "/research/nigerian-digital-disconnect-study/";
  const next = numberer();
  const eyebrow = (text: string) => `${next()} / ${text}`;

  const legacy: Record<string, string> = { "#enquiry": "/contact/", "#contact": "/contact/" };
  if (live.has("/advisory/")) legacy["#enquiry"] = "/advisory/#enquiry";
  if (live.has("/work/")) Object.assign(legacy, { "#work": "/work/", "#stories": "/work/" });

  return (
    <>
      <LegacyHashRedirect map={legacy} />

      <Section aria-labelledby="home-title" className="!pb-0 !pt-12 lg:!pt-16">
        <Wrap>
          <div className="ds-opening">
            <div>
              <Eyebrow>{BRAND.territory}</Eyebrow>
              <h1 id="home-title" className="ds-hero-title mt-6 !text-[clamp(44px,5.8vw,84px)]">
                Growth begins with <em>understanding people.</em>
              </h1>
              <Lead className="mt-7 max-w-[38rem]">
                I’m {BRAND.author}, a {BRAND.designation} exploring how customer psychology, brand storytelling, search
                intelligence and website architecture connect to help businesses make better growth decisions.
              </Lead>
              <div className="ds-row mt-8">
                {lead ? (
                  <Button href="/perspectives/">
                    Explore my perspectives <Arrow />
                  </Button>
                ) : (
                  <Button href="/start-here/">
                    Start the learning path <Arrow />
                  </Button>
                )}
                {href("/frameworks/") ? (
                  <Button href="/frameworks/" variant="outline">
                    Discover the frameworks
                  </Button>
                ) : (
                  <Button href="/about/" variant="outline">
                    About Damola
                  </Button>
                )}
              </div>
            </div>
            <figure className="ds-plate">
              <div className="ds-plate-art">
                <div className="ds-plate-labels">
                  <Meta>DS / Fig. 001</Meta>
                  <Meta>Connected Field</Meta>
                </div>
                <ConnectedField />
                <div className="ds-plate-foot">
                  <p>{BRAND.creativeDirection}.</p>
                  <Meta>People · Knowledge · Relationships · Systems</Meta>
                </div>
              </div>
              <figcaption className="ds-note">
                <span>Connections made visible</span>
                <span>Conceptual illustration</span>
              </figcaption>
            </figure>
          </div>
          <div className="ds-strip mt-14">
            <p>{BRAND.mantra}</p>
            <Meta>Original thinking / Practical application</Meta>
          </div>
        </Wrap>
      </Section>

      <Section aria-labelledby="pathways" className="ds-ruled">
        <Wrap>
          <SplitHeading
            id="pathways"
            eyebrow={eyebrow("Start with a question")}
            title="Explore connected thinking."
            lead="Wherever you are in your business journey, begin with what you are trying to understand."
          />
          <ul className="ds-joined">
            <li className="ds-dark">
              <Meta>{lead ? "Perspectives" : "Frameworks and research"}</Meta>
              <h3>Think.</h3>
              <p>Reconsider familiar assumptions about people, brands and business growth.</p>
              {lead ? (
                <ArrowLink href="/perspectives/">Explore perspectives</ArrowLink>
              ) : href("/frameworks/") ? (
                <ArrowLink href="/frameworks/">Explore the frameworks</ArrowLink>
              ) : null}
            </li>
            <li className="ds-quiet">
              <Meta>Knowledge</Meta>
              <h3>Learn.</h3>
              <p>Understand the principles and frameworks behind connected business thinking.</p>
              <ArrowLink href="/start-here/">Start the learning path</ArrowLink>
            </li>
            <li>
              <Meta>Application</Meta>
              <h3>Apply.</h3>
              <p>Translate understanding into better business decisions through practical examples.</p>
              {href("/work/") ? <ArrowLink href="/work/">Explore selected work</ArrowLink> : null}
            </li>
          </ul>
        </Wrap>
      </Section>

      {lead ? (
        <Section aria-labelledby="journal">
          <Wrap>
            <SplitHeading
              id="journal"
              eyebrow={eyebrow("Independent editorial journal")}
              title="The Savvy Perspective."
              lead="Ideas worth investigating, from the human behind the purchase to the architecture of digital experiences."
            />
            <div className="ds-journal" data-rest={rest.length > 0}>
              <article className="ds-journal-lead ds-dark">
                <ConnectedField />
                <Meta>
                  {lead.data.format} / {seriesById(lead.data.series)?.title}
                </Meta>
                <h3>{lead.data.title}</h3>
                <p>{lead.data.description}</p>
                <ArrowLink href={lead.href} about={lead.data.title}>
                  Read the perspective
                </ArrowLink>
              </article>
              {rest.length ? (
                <ul className="ds-journal-rest">
                  {rest.map((e) => (
                    <li key={e.data.id}>
                      <Meta>
                        {e.data.format} / {seriesById(e.data.series)?.title}
                      </Meta>
                      <h3 className="!text-[28px]">{e.data.title}</h3>
                      <p>{e.data.description}</p>
                      <ArrowLink href={e.href} about={e.data.title}>
                        Read the perspective
                      </ArrowLink>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </Wrap>
        </Section>
      ) : null}

      <Section tone="dark" aria-labelledby="frameworks">
        <Wrap>
          <SplitHeading
            id="frameworks"
            eyebrow={eyebrow("Intellectual frameworks")}
            title="Make the connections visible."
            lead="Developing ways to investigate strategic misalignment and translate customer understanding into business decisions."
          />
          <ul className="ds-pair m-0 list-none p-0">
            <li>
              <article className="ds-idea ds-idea--green">
                <Meta>01 / Working theory</Meta>
                <h3>The Digital Disconnect Theory.</h3>
                <p>
                  A proposed explanation of how important relationships within digital business strategy may become
                  disconnected.
                </p>
                <GapDrawing />
                <div className="ds-idea-foot">
                  <Meta>Conceptual development · Empirical validation pending</Meta>
                  {href("/research/digital-disconnect/") ? (
                    <ArrowLink href="/research/digital-disconnect/" about="The Digital Disconnect Theory">
                      Explore the model
                    </ArrowLink>
                  ) : null}
                </div>
              </article>
            </li>
            <li>
              <article className="ds-idea ds-quiet ds-relight">
                <Meta>02 / Proposed methodology</Meta>
                <h3>The Connected Growth Framework.</h3>
                <p>A customer-centred methodology connecting people, value, story, content, search and experience.</p>
                <LayersDrawing />
                <div className="ds-idea-foot">
                  <Meta>Practical evaluation pending · Measure, learn, adapt</Meta>
                  {href("/frameworks/connected-growth/") ? (
                    <ArrowLink href="/frameworks/connected-growth/" about="The Connected Growth Framework">
                      Explore the methodology
                    </ArrowLink>
                  ) : null}
                </div>
              </article>
            </li>
          </ul>
        </Wrap>
      </Section>

      <Section aria-labelledby="territories" className="ds-ruled">
        <Wrap>
          <SplitHeading
            id="territories"
            eyebrow={eyebrow("Six intellectual territories")}
            title="One connected body of knowledge."
            lead="Explore the relationships between six responsibilities that often operate separately."
          />
          <ol className="ds-territories">
            {TERRITORIES.map((t, i) => (
              <li key={t.name}>
                <Meta>{String(i + 1).padStart(2, "0")}</Meta>
                <TerritoryIcon name={t.name} />
                <h3>{t.name}.</h3>
                <p>{t.text}</p>
              </li>
            ))}
          </ol>
        </Wrap>
      </Section>

      {live.has("/research/") ? (
        <Section aria-labelledby="research" className="ds-ruled">
          <Wrap>
            <div className="ds-opening">
              <div className="grid justify-items-start gap-5">
                <Eyebrow>{eyebrow("Savvy Research")}</Eyebrow>
                <h2 id="research" className="ds-title">
                  Understanding African business from within.
                </h2>
                <p className="ds-lead">
                  Savvy Research is a research initiative investigating how Nigerian and African businesses understand
                  customers, use digital capabilities and connect strategic decisions.
                </p>
                <p className="ds-status-line">
                  The proposed Nigerian Digital Disconnect Study will investigate strategic alignment. Original findings
                  have not yet been established.
                </p>
                <Button href="/research/" variant="outline">
                  Explore the research
                </Button>
              </div>
              <article className="ds-cover-card ds-quiet">
                <div className="ds-between">
                  <Meta>Savvy Research</Meta>
                  <Meta>SR-NDDS-001</Meta>
                </div>
                <ConnectedField tone="light" />
                <h3>The Nigerian Digital Disconnect Study.</h3>
                <Meta>Proposed study · Planned start 2027, conditional</Meta>
                {live.has(study) ? <ArrowLink href={study}>Read about the study</ArrowLink> : null}
              </article>
            </div>
          </Wrap>
        </Section>
      ) : null}

      {live.has("/work/") ? (
        <Section aria-labelledby="work-title">
          <Wrap>
            <SplitHeading
              id="work-title"
              eyebrow={eyebrow("Selected professional work")}
              title="Thinking translated into practice."
              lead="Selected projects across industries, framed around customer understanding, communication and digital experiences."
            />
            <ul className="ds-projects">
              {work.map((entry, i) => (
                <li key={entry.slug}>
                  <ProjectCard entry={entry} index={i} />
                </li>
              ))}
            </ul>
            <Note className="mt-8">Conceptual illustrations, not project photographs.</Note>
          </Wrap>
        </Section>
      ) : null}

      <Section tone="quiet" aria-labelledby="author">
        <Wrap>
          <div className="ds-opening ds-opening--author">
            <Portrait />
            <div className="grid justify-items-start gap-5">
              <Eyebrow>{eyebrow("The person behind the thinking")}</Eyebrow>
              <h2 id="author" className="ds-title">
                I’m {BRAND.author}.
              </h2>
              <p className="ds-lead">{BRAND.designation}.</p>
              <p>
                My work brings together customer understanding, brand storytelling, search intelligence and website
                architecture.
              </p>
              <p>
                Working across different businesses and industries has encouraged me to think beyond the individual
                responsibilities traditionally associated with digital marketing. I’m interested in how the knowledge a
                business develops about people can influence what it offers, how it communicates and the experiences it
                creates.
              </p>
              <p>
                {BRAND.name} is a place to investigate these relationships, develop practical frameworks and share what
                I learn — beginning with Nigerian businesses.
              </p>
              <p className="ds-signoff">{BRAND.signOff}</p>
              <Button href="/about/" variant="outline">
                More about Damola <Arrow />
              </Button>
            </div>
          </div>
        </Wrap>
      </Section>
    </>
  );
}
