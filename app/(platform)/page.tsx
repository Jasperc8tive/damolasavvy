/**
 * Homepage. Copy: Board 10.20.02 (desktop homepage) and Board 10.20.05
 * ("Start the learning path"). Sections without approved, live content are
 * omitted, not faked: selected-work plates and the newsletter arrive with
 * their own pages, and research shows only while its page is live. Every link goes to a live page (D9).
 */
import type { Metadata } from "next";
import { Button } from "@/components/ds/Button";
import { Cover } from "@/components/ds/Cover";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead, Meta } from "@/components/ds/Text";
import { PublicationList } from "@/components/content/PublicationView";
import { LegacyHashRedirect } from "@/components/site/LegacyHashRedirect";
import { SectionHeading, Tile, TileGrid, numberer } from "@/components/site/Blocks";
import { getRenderable } from "@/lib/content/loader";
import { liveRoutes } from "@/lib/ds/live";
import { BRAND } from "@/lib/ds/taxonomy";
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
  const next = numberer();

  const legacy: Record<string, string> = { "#enquiry": "/contact/", "#contact": "/contact/" };
  if (live.has("/advisory/")) legacy["#enquiry"] = "/advisory/#enquiry";
  if (live.has("/work/")) Object.assign(legacy, { "#work": "/work/", "#stories": "/work/" });

  return (
    <>
      <LegacyHashRedirect map={legacy} />

      <Section aria-labelledby="home-title">
        <Wrap>
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div>
              <Meta>{BRAND.territory}</Meta>
              <h1 id="home-title" className="mt-4">
                {BRAND.philosophy}
              </h1>
              <Lead className="mt-6 max-w-[40rem]">
                I’m {BRAND.author}, a {BRAND.designation} exploring how customer psychology, brand storytelling, search
                intelligence and website architecture connect to help businesses make better growth decisions.
              </Lead>
              <div className="ds-row mt-8">
                {href("/perspectives/") ? (
                  <Button href="/perspectives/">Explore my perspectives</Button>
                ) : (
                  <Button href="/start-here/">Start the learning path</Button>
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
            <figure className="m-0">
              <Cover motif="field" meta="DS / FIG. 001 · Connected Field" />
              <figcaption className="ds-note mt-3">
                Conceptual illustration: the architecture of understanding.
              </figcaption>
            </figure>
          </div>
          <p className="ds-signoff mt-12">{BRAND.mantra}</p>
        </Wrap>
      </Section>

      <Section tone="quiet" aria-labelledby="pathways">
        <Wrap>
          <SectionHeading
            id="pathways"
            number={next()}
            eyebrow="Start with a question"
            title="Explore connected thinking."
            lead="Wherever you are in your business journey, begin with what you are trying to understand."
          />
          <TileGrid>
            <li>
              <Tile
                meta="Perspectives"
                title="Think."
                href={href("/perspectives/")}
                action="Explore perspectives"
              >
                <p>Reconsider familiar assumptions about people, brands and business growth.</p>
              </Tile>
            </li>
            <li>
              <Tile meta="Knowledge" title="Learn." href="/start-here/" action="Start the learning path">
                <p>Understand the principles and frameworks behind connected business thinking.</p>
              </Tile>
            </li>
            <li>
              <Tile meta="Application" title="Apply." href={href("/work/")} action="Explore selected work">
                <p>Translate understanding into better business decisions through practical examples.</p>
              </Tile>
            </li>
          </TileGrid>
        </Wrap>
      </Section>

      {perspectives.length ? (
        <Section aria-labelledby="journal">
          <Wrap>
            <SectionHeading
              id="journal"
              number={next()}
              eyebrow="Independent editorial journal"
              title="The Savvy Perspective."
              lead="Ideas worth investigating, from the human behind the purchase to the architecture of digital experiences."
            />
            <PublicationList items={perspectives} headingLevel={3} />
          </Wrap>
        </Section>
      ) : null}

      <Section tone="dark" aria-labelledby="frameworks">
        <Wrap>
          <SectionHeading
            id="frameworks"
            number={next()}
            eyebrow="Intellectual frameworks"
            title="Make the connections visible."
            lead="Developing ways to investigate strategic misalignment and translate customer understanding into business decisions."
          />
          <TileGrid count={2}>
            <li>
              <Tile
                meta="01 / Working theory"
                title="The Digital Disconnect Theory."
                status="Conceptual development · Empirical validation pending"
                href={href("/research/digital-disconnect/")}
                action="Explore the model"
              >
                <p>
                  A proposed explanation of how important relationships within digital business strategy may become
                  disconnected.
                </p>
              </Tile>
            </li>
            <li>
              <Tile
                meta="02 / Proposed methodology"
                title="The Connected Growth Framework."
                status="Practical evaluation pending · Measure, learn, adapt"
                href={href("/frameworks/connected-growth/")}
                action="Explore the methodology"
              >
                <p>
                  A customer-centred methodology connecting people, value, story, content, search and experience.
                </p>
              </Tile>
            </li>
          </TileGrid>
        </Wrap>
      </Section>

      <Section aria-labelledby="territories">
        <Wrap>
          <SectionHeading
            id="territories"
            number={next()}
            eyebrow="Six intellectual territories"
            title="One connected body of knowledge."
            lead="Explore the relationships between six responsibilities that often operate separately."
          />
          <ol className="ds-thirds m-0 list-none p-0">
            {TERRITORIES.map((t, i) => (
              <li key={t.name} className="grid gap-2 border-t border-[var(--ds-border)] pt-4">
                <Meta>{String(i + 1).padStart(2, "0")}</Meta>
                <h3 className="!text-[24px]">{t.name}</h3>
                <p>{t.text}</p>
              </li>
            ))}
          </ol>
        </Wrap>
      </Section>

      {live.has("/research/") ? (
        <Section tone="dark" aria-labelledby="research">
          <Wrap>
            <SectionHeading
              id="research"
              number={next()}
              eyebrow="Savvy Research"
              title="Understanding African business from within."
              lead="Savvy Research is a research initiative investigating how Nigerian and African businesses understand customers, use digital capabilities and connect strategic decisions."
              className="!mb-6"
            />
            <div className="ds-stack max-w-[46rem]">
              <p>
                The proposed Nigerian Digital Disconnect Study will investigate strategic alignment. Original findings
                have not yet been established.
              </p>
              <div className="ds-row">
                <Button href="/research/" variant="outline">
                  Explore the research
                </Button>
              </div>
            </div>
          </Wrap>
        </Section>
      ) : null}

      <Section tone="quiet" aria-labelledby="author">
        <Wrap>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="grid content-start gap-3">
              <Meta>{next()} / The person behind the thinking</Meta>
              <h2 id="author">I’m {BRAND.author}.</h2>
              <p className="ds-lead">{BRAND.designation}.</p>
            </div>
            <div className="ds-reading !mx-0 grid gap-5">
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
              <p className="ds-signoff">
                {BRAND.author}. {BRAND.signOff}
              </p>
              <div className="ds-row">
                <Button href="/about/" variant="outline">
                  About Damola
                </Button>
              </div>
            </div>
          </div>
        </Wrap>
      </Section>
    </>
  );
}
