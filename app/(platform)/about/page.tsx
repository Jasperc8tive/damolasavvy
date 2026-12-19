/**
 * About. Layout: Damola's website source package; copy: Board 10.20.06 as
 * approved, author identity first (D1). Jasper Creatives is named as Damola's
 * company (D11; founding year from the profile CV). The portrait is a
 * signature plate until a photograph is approved (lib/ds/portrait.ts). The
 * project list shows the approved case studies, not the board's plates.
 */
import type { Metadata } from "next";
import { Button } from "@/components/ds/Button";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead, Meta, Note } from "@/components/ds/Text";
import { Breadcrumbs } from "@/components/content/PublicationView";
import { JsonLd } from "@/components/seo/JsonLd";
import { ConnectedField, FieldBand, GapDrawing, LayersDrawing, TerritoryIcon, byPlate } from "@/components/site/Artwork";
import { Arrow, ArrowLink, Eyebrow, Portrait, SplitHeading } from "@/components/site/Editorial";
import { getRenderable } from "@/lib/content/loader";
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
  { name: "People", meta: "Customer intelligence", text: "Investigate needs, motivations and the circumstances that shape decisions." },
  { name: "Value", meta: "Product & positioning", text: "Translate product attributes into meaningful customer outcomes." },
  { name: "Story", meta: "Brand storytelling", text: "Develop a coherent narrative grounded in what a business can deliver." },
  { name: "Content", meta: "Editorial intelligence", text: "Connect useful communication with customer information requirements." },
  { name: "Search", meta: "SEO & discovery", text: "Investigate the language people use when looking for solutions." },
  { name: "Experience", meta: "Website architecture", text: "Structure digital experiences around information, decisions and commercial needs." },
];

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about/" },
];

export default function AboutPage() {
  const live = liveRoutes();
  const work = byPlate(getRenderable("work")).slice(0, 6);
  const sections = [
    { id: "story", label: "My story" },
    { id: "philosophy", label: "Philosophy" },
    { id: "expertise", label: "Expertise" },
    { id: "ideas", label: "Intellectual work" },
    { id: "research", label: "Research" },
    ...(work.length ? [{ id: "work", label: "Selected work" }] : []),
  ];
  const number = (id: string) => String(sections.findIndex((s) => s.id === id) + 1).padStart(2, "0");

  return (
    <>
      <JsonLd data={breadcrumbLd(TRAIL)} />
      <Section aria-labelledby="about-title" className="!pb-0 !pt-8">
        <Wrap>
          <Breadcrumbs trail={TRAIL} />
          <div className="ds-opening ds-opening--portrait">
            <div>
              <Eyebrow>About the author</Eyebrow>
              <h1 id="about-title" className="ds-hero-title mt-6">
                <span>Damola </span>
                <span>Doyin Felix.</span>
              </h1>
              <p className="mt-6 text-[20px] font-bold text-[var(--ds-muted)]">{BRAND.designation}</p>
              <Lead className="mt-4">
                I explore how businesses understand people, communicate value, become discoverable and create meaningful
                digital experiences.
              </Lead>
              <p className="ds-note mt-4">
                Publishing as {BRAND.author} · Based in {SITE.location}
              </p>
              <div className="ds-row mt-8">
                <Button href="#story">
                  Discover my story <Arrow to="down" />
                </Button>
                {work.length ? (
                  <Button href="/work/" variant="outline">
                    Explore selected work <Arrow />
                  </Button>
                ) : null}
              </div>
            </div>
            <Portrait priority />
          </div>
          <nav className="ds-index mt-14" aria-label="On this page">
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`}>
                {number(s.id)} / {s.label}
              </a>
            ))}
          </nav>
        </Wrap>
      </Section>

      <Section aria-labelledby="story" className="ds-ruled">
        <Wrap>
          <SplitHeading
            id="story"
            eyebrow={`${number("story")} / The professional journey`}
            title="How I came to think in connections."
            lead="My professional journey has developed across digital marketing, SEO, brand communication and website projects. Each discipline has shaped the way I understand the others."
          />
          <div className="ds-opening ds-opening--author">
            <figure className="ds-quote-card">
              <blockquote>“{BRAND.philosophy}”</blockquote>
              <figcaption className="ds-meta">{BRAND.author} / Core philosophy</figcaption>
            </figure>
            <div className="ds-reading !mx-0 grid gap-5">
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
          </div>
        </Wrap>
      </Section>

      <Section aria-labelledby="practice">
        <Wrap>
          <SplitHeading
            id="practice"
            eyebrow="The disciplines that shaped my thinking"
            title="From practice to perspective."
            lead="Four areas of practice that inform the work I do today."
          />
          <ul className="ds-columns">
            {DISCIPLINES.map((d) => (
              <li key={d.title}>
                <Meta>{d.meta}</Meta>
                <h3>{d.title}</h3>
                <p>{d.text}</p>
              </li>
            ))}
          </ul>
        </Wrap>
      </Section>

      <Section tone="dark" aria-labelledby="philosophy">
        <Wrap>
          <div className="ds-opening">
            <div>
              <Eyebrow>{number("philosophy")} / The intellectual philosophy</Eyebrow>
              <h2 id="philosophy" className="ds-hero-title mt-5 !text-[clamp(40px,5.5vw,78px)]">
                {BRAND.philosophy}
              </h2>
              <p className="ds-lead mt-6">
                Customer knowledge becomes more useful when it informs the decisions a business makes about value,
                brand, content, search and experience. I call this territory {BRAND.territory}.
              </p>
            </div>
            <div className="ds-field-frame">
              <Meta>{BRAND.creativeDirection}</Meta>
              <FieldBand />
              <p>{BRAND.mantra}</p>
            </div>
          </div>
        </Wrap>
      </Section>

      <Section aria-labelledby="expertise" className="ds-ruled">
        <Wrap>
          <SplitHeading
            id="expertise"
            eyebrow={`${number("expertise")} / Multidisciplinary expertise`}
            title={
              <>
                Six territories. <span className="block">One connected practice.</span>
              </>
            }
            lead="My work brings together disciplines that can strengthen one another when they share a meaningful understanding of the customer and business."
          />
          <ol className="ds-territories">
            {TERRITORIES.map((t, i) => (
              <li key={t.name}>
                <Meta>
                  {String(i + 1).padStart(2, "0")} / {t.meta}
                </Meta>
                <TerritoryIcon name={t.name} />
                <h3>{t.name}.</h3>
                <p>{t.text}</p>
              </li>
            ))}
          </ol>
        </Wrap>
      </Section>

      <Section aria-labelledby="ideas" className="ds-ruled">
        <Wrap>
          <SplitHeading
            id="ideas"
            eyebrow={`${number("ideas")} / Intellectual work`}
            title="Ideas in development."
            lead="Conceptual work intended to connect professional practice with careful investigation, open discussion and evidence."
          />
          <ul className="ds-pair m-0 list-none p-0">
            <li>
              <article className="ds-idea ds-dark ds-idea--green">
                <Meta>Working theory / DDT</Meta>
                <GapDrawing />
                <h3>The Digital Disconnect Theory.</h3>
                <p>Investigating possible strategic misalignment between business and digital responsibilities.</p>
                <div className="ds-idea-foot">
                  <Meta>Empirical validation pending</Meta>
                  {live.has("/research/digital-disconnect/") ? (
                    <ArrowLink href="/research/digital-disconnect/" about="The Digital Disconnect Theory">
                      Explore the model
                    </ArrowLink>
                  ) : null}
                </div>
              </article>
            </li>
            <li>
              <article className="ds-idea ds-quiet">
                <Meta>Proposed methodology / CGF</Meta>
                <LayersDrawing />
                <h3>The Connected Growth Framework.</h3>
                <p>A proposed customer-centred methodology connecting six areas of business intelligence.</p>
                <div className="ds-idea-foot">
                  <Meta>Practical evaluation pending</Meta>
                  {live.has("/frameworks/connected-growth/") ? (
                    <ArrowLink href="/frameworks/connected-growth/" about="The Connected Growth Framework">
                      Explore the methodology
                    </ArrowLink>
                  ) : null}
                </div>
              </article>
            </li>
          </ul>
          <Note className="mt-6">
            The Digital Disconnect Index is a related, unvalidated measurement instrument; no research-grade assessment
            is claimed here.
          </Note>
        </Wrap>
      </Section>

      <Section aria-labelledby="research" className="ds-ruled">
        <Wrap>
          <div className="ds-opening">
            <article className="ds-cover-card ds-quiet">
              <div className="ds-between">
                <Meta>Savvy Research</Meta>
                <Meta>SR-NDDS-001</Meta>
              </div>
              <ConnectedField tone="light" />
              <h3>The Nigerian Digital Disconnect Study.</h3>
              <Meta>Proposed study · Planned start 2027, conditional</Meta>
            </article>
            <div className="grid justify-items-start gap-5">
              <Eyebrow>{number("research")} / Savvy Research</Eyebrow>
              <h2 id="research" className="ds-title">
                Understanding African business from within.
              </h2>
              <p>
                My research ambition is to investigate how Nigerian businesses understand their customers, use digital
                capabilities and connect strategic decisions.
              </p>
              <p className="ds-status-line">
                The Nigerian Digital Disconnect Study is currently a proposed programme. Its objective is to investigate
                the theory rigorously, including evidence that might challenge it.
              </p>
              {live.has("/research/") ? (
                <Button href="/research/" variant="outline">
                  Explore the research direction <Arrow />
                </Button>
              ) : null}
            </div>
          </div>
        </Wrap>
      </Section>

      {work.length ? (
        <Section aria-labelledby="work">
          <Wrap>
            <SplitHeading
              id="work"
              eyebrow={`${number("work")} / Selected professional work`}
              title="Thinking through real businesses."
              lead="Selected projects across industries, framed around customer understanding, communication and digital experiences."
            />
            <ul className="ds-worklist">
              {work.map(({ slug, href, data }, i) => (
                <li key={slug}>
                  <Meta>
                    {String(i + 1).padStart(2, "0")} / {data.industry}
                  </Meta>
                  <h3>{data.title}</h3>
                  <p className="text-[15px]">{data.role}</p>
                  <ArrowLink href={href} about={data.title}>
                    Explore project
                  </ArrowLink>
                </li>
              ))}
            </ul>
          </Wrap>
        </Section>
      ) : null}

      <Section tone="quiet" aria-labelledby="conversation">
        <Wrap>
          <div className="ds-opening">
            <div>
              <Eyebrow>Continue the conversation</Eyebrow>
              <h2 id="conversation" className="ds-title mt-4">
                Let’s build what matters.
              </h2>
            </div>
            <div className="grid gap-6">
              <p className="ds-lead">
                Explore my thinking, discuss a research question or consider a more connected approach to your
                business’s digital strategy.
              </p>
              <div className="ds-row">
                <Button href="/contact/">
                  Contact <Arrow />
                </Button>
                {live.has("/perspectives/") ? (
                  <Button href="/perspectives/" variant="outline">
                    The Savvy Perspective
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </Wrap>
      </Section>
    </>
  );
}
