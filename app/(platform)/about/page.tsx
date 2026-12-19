/**
 * About. Copy: Board 10.20.06 (About Damola), author identity first (D1).
 * The portrait waits for an approved original photograph. Jasper Creatives is
 * named as Damola's company (D11; founding year from the profile CV).
 * The board's project plates are not used: /work/ carries the verified set.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ds/Button";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead, Meta, Note, Quote } from "@/components/ds/Text";
import { Breadcrumbs } from "@/components/content/PublicationView";
import { JsonLd } from "@/components/seo/JsonLd";
import { SectionHeading, Tile, TileGrid, numberer } from "@/components/site/Blocks";
import { liveRoutes } from "@/lib/ds/live";
import { BRAND } from "@/lib/ds/taxonomy";
import { SITE } from "@/lib/constants";
import { breadcrumbLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: `About ${BRAND.fullName}`,
  description: `${BRAND.fullName}, publishing as ${BRAND.author}, is a ${BRAND.designation} exploring how businesses understand people, communicate value, become discoverable and create meaningful digital experiences.`,
  path: "/about/",
});

const DISCIPLINES = [
  { meta: "01 / Discovery", title: "Digital marketing", text: "Understanding how businesses communicate and reach relevant audiences." },
  { meta: "02 / Intent", title: "Search intelligence", text: "Examining how customer language and search behaviour inform discovery." },
  { meta: "03 / Meaning", title: "Brand strategy", text: "Exploring positioning, storytelling and the communication of value." },
  { meta: "04 / Architecture", title: "Digital experiences", text: "Connecting customer requirements to website structure and commercial pathways." },
];

const TERRITORIES = [
  { title: "People.", meta: "Customer intelligence", text: "Investigate needs, motivations and the circumstances that shape decisions." },
  { title: "Value.", meta: "Product & positioning", text: "Translate product attributes into meaningful customer outcomes." },
  { title: "Story.", meta: "Brand storytelling", text: "Develop a coherent narrative grounded in what a business can deliver." },
  { title: "Content.", meta: "Editorial intelligence", text: "Connect useful communication with customer information requirements." },
  { title: "Search.", meta: "SEO & discovery", text: "Investigate the language people use when looking for solutions." },
  { title: "Experience.", meta: "Website architecture", text: "Structure digital experiences around information, decisions and commercial needs." },
];

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about/" },
];

export default function AboutPage() {
  const live = liveRoutes();
  const next = numberer();

  return (
    <>
      <JsonLd data={breadcrumbLd(TRAIL)} />
      <Section aria-labelledby="about-title">
        <Wrap>
          <Breadcrumbs trail={TRAIL} />
          <div className="max-w-[48rem]">
            <Meta>About the author</Meta>
            <h1 id="about-title" className="mt-4">
              {BRAND.fullName}.
            </h1>
            <p className="ds-lead mt-4 font-ds-display">{BRAND.designation}</p>
            <Lead className="mt-6">
              I explore how businesses understand people, communicate value, become discoverable and create meaningful
              digital experiences.
            </Lead>
            <p className="ds-note mt-4">
              Publishing as {BRAND.author} · Based in {SITE.location}
            </p>
            <div className="ds-row mt-8">
              <Button href="#story">Discover my story</Button>
              {live.has("/work/") ? (
                <Button href="/work/" variant="outline">
                  Explore selected work
                </Button>
              ) : null}
            </div>
          </div>
        </Wrap>
      </Section>

      <Section tone="quiet" aria-labelledby="story" id="story-section">
        <Wrap>
          <SectionHeading
            id="story"
            number={next()}
            eyebrow="The professional journey"
            title="How I came to think in connections."
          />
          <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div className="ds-reading !mx-0 grid gap-5">
              <p>
                My professional journey has developed across digital marketing, SEO, brand communication and website
                projects. Each discipline has shaped the way I understand the others.
              </p>
              <p>
                Working with businesses across different industries has encouraged me to look beyond individual
                marketing activities. I became interested in the questions that come before a campaign, a website or a
                piece of content.
              </p>
              <p>
                Who are the people a business intends to serve? What do they genuinely value? How does that knowledge
                influence the way a brand communicates, how customers discover it and the experience they encounter?
              </p>
              <p>
                {BRAND.name} is a place to investigate these relationships, develop practical frameworks and share what
                I learn. My focus begins with Nigerian businesses and extends towards a wider understanding of African
                business intelligence.
              </p>
              <p>Alongside {BRAND.name}, I run Jasper Creatives, the company I founded in 2025.</p>
            </div>
            <Quote source={`${BRAND.author} / Core philosophy`}>“{BRAND.philosophy}”</Quote>
          </div>

          <h3 className="mt-16">From practice to perspective.</h3>
          <p className="mb-8 mt-3">Four areas of practice that inform the work I do today.</p>
          <ul className="ds-pair m-0 list-none p-0 lg:grid-cols-4">
            {DISCIPLINES.map((d) => (
              <li key={d.title}>
                <Tile meta={d.meta} title={d.title} headingLevel={3}>
                  <p>{d.text}</p>
                </Tile>
              </li>
            ))}
          </ul>
        </Wrap>
      </Section>

      <Section tone="dark" aria-labelledby="philosophy">
        <Wrap>
          <SectionHeading
            id="philosophy"
            number={next()}
            eyebrow="The intellectual philosophy"
            title={BRAND.philosophy}
            lead={
              <>
                Customer knowledge becomes more useful when it informs the decisions a business makes about value,
                brand, content, search and experience. I call this territory {BRAND.territory}.
              </>
            }
          />
          <p className="ds-signoff">{BRAND.mantra}</p>
        </Wrap>
      </Section>

      <Section aria-labelledby="expertise">
        <Wrap>
          <SectionHeading
            id="expertise"
            number={next()}
            eyebrow="Multidisciplinary expertise"
            title="Six territories. One connected practice."
            lead="My work brings together disciplines that can strengthen one another when they share a meaningful understanding of the customer and business."
          />
          <TileGrid>
            {TERRITORIES.map((t) => (
              <li key={t.title}>
                <Tile meta={t.meta} title={t.title}>
                  <p>{t.text}</p>
                </Tile>
              </li>
            ))}
          </TileGrid>
        </Wrap>
      </Section>

      <Section tone="quiet" aria-labelledby="ideas">
        <Wrap>
          <SectionHeading
            id="ideas"
            number={next()}
            eyebrow="Intellectual work"
            title="Ideas in development."
            lead="Conceptual work intended to connect professional practice with careful investigation, open discussion and evidence."
          />
          <TileGrid count={2}>
            <li>
              <Tile
                meta="Working theory / DDT"
                title="The Digital Disconnect Theory."
                status="Empirical validation pending"
                href={live.has("/research/digital-disconnect/") ? "/research/digital-disconnect/" : undefined}
                action="Explore the model"
              >
                <p>Investigating possible strategic misalignment between business and digital responsibilities.</p>
              </Tile>
            </li>
            <li>
              <Tile
                meta="Proposed methodology / CGF"
                title="The Connected Growth Framework."
                status="Practical evaluation pending"
                href={live.has("/frameworks/connected-growth/") ? "/frameworks/connected-growth/" : undefined}
                action="Explore the methodology"
              >
                <p>A proposed customer-centred methodology connecting six areas of business intelligence.</p>
              </Tile>
            </li>
          </TileGrid>
          <Note className="mt-6">
            The Digital Disconnect Index is a related, unvalidated measurement instrument; no research-grade assessment
            is claimed here.
          </Note>
        </Wrap>
      </Section>

      <Section aria-labelledby="research">
        <Wrap>
          <SectionHeading id="research" number={next()} eyebrow="Savvy Research" title="Understanding African business from within." />
          <div className="ds-reading !mx-0 grid gap-5">
            <p>
              My research ambition is to investigate how Nigerian businesses understand their customers, use digital
              capabilities and connect strategic decisions.
            </p>
            <p>
              The Nigerian Digital Disconnect Study is currently a proposed programme. Its objective is to investigate
              the theory rigorously, including evidence that might challenge it.
            </p>
            {live.has("/research/") ? (
              <p>
                <Link href="/research/" className="ds-action-link">
                  Explore the research direction
                </Link>
              </p>
            ) : null}
          </div>
        </Wrap>
      </Section>

      <Section tone="dark" aria-labelledby="conversation">
        <Wrap>
          <SectionHeading
            id="conversation"
            number={next()}
            eyebrow="Continue the conversation"
            title="Let’s build what matters."
            lead="Explore my thinking, discuss a research question or consider a more connected approach to your business’s digital strategy."
          />
          <div className="ds-row">
            <Button href="/contact/">Contact</Button>
            {live.has("/perspectives/") ? (
              <Button href="/perspectives/" variant="outline">
                The Savvy Perspective
              </Button>
            ) : null}
          </div>
        </Wrap>
      </Section>
    </>
  );
}
