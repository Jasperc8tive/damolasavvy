/**
 * Selected Work. Layout and drawings: Damola's website source package; the
 * projects are the approved case studies, with role and scope only (D4).
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button } from "@/components/ds/Button";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead, Meta, Note } from "@/components/ds/Text";
import { Breadcrumbs } from "@/components/content/PublicationView";
import { JsonLd } from "@/components/seo/JsonLd";
import { DecisionField, WorkPlate, byPlate } from "@/components/site/Artwork";
import { Arrow, Eyebrow, ProjectCard, SplitHeading } from "@/components/site/Editorial";
import { ProjectFinder } from "@/components/site/ProjectFinder";
import { getRenderable } from "@/lib/content/loader";
import { liveRoutes } from "@/lib/ds/live";
import { breadcrumbLd, collectionLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

const TITLE = "Selected work";
/** Board 10.20.02, section 06. */
const DESCRIPTION =
  "Selected projects across industries, framed around customer understanding, communication and digital experiences.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/work/" });

const METHOD = [
  { meta: "01 / Context", title: "Understand.", text: "Investigate people, business needs and constraints." },
  { meta: "02 / Reasoning", title: "Connect.", text: "Translate customer questions into strategic choices." },
  { meta: "03 / Intervention", title: "Build.", text: "Design communication and experiences that serve a purpose." },
  { meta: "04 / Evidence", title: "Learn.", text: "Separate observations, outcomes and open questions." },
];

const two = (n: number) => String(n).padStart(2, "0");

export default function WorkIndex() {
  const items = byPlate(getRenderable("work"));
  if (!items.length) notFound();
  const featured = items.find((e) => e.slug === "total-blinds");
  const sectors = new Set(items.map((e) => e.data.industry));
  const trail = [
    { name: "Home", path: "/" },
    { name: TITLE, path: "/work/" },
  ];

  return (
    <>
      <JsonLd data={[collectionLd({ path: "/work/", name: TITLE, description: DESCRIPTION }), breadcrumbLd(trail)]} />
      <Section aria-labelledby="work-title" className="!pt-8">
        <Wrap>
          <Breadcrumbs trail={trail} />
          <div className="ds-opening">
            <div>
              <Eyebrow>{TITLE}</Eyebrow>
              <h1 id="work-title" className="ds-hero-title mt-6">
                Thinking through <em>real businesses.</em>
              </h1>
              <Lead className="mt-6">{DESCRIPTION}</Lead>
              <div className="ds-row mt-8">
                <Button href="#projects">
                  Explore the projects <Arrow to="down" />
                </Button>
              </div>
              <dl className="ds-counts">
                <div>
                  <dt>{items.length === 1 ? "Project" : "Projects"}</dt>
                  <dd>{two(items.length)}</dd>
                </div>
                <div>
                  <dt>{sectors.size === 1 ? "Sector" : "Sectors"}</dt>
                  <dd>{two(sectors.size)}</dd>
                </div>
                <div>
                  <dt>Connected approach</dt>
                  <dd>01</dd>
                </div>
              </dl>
            </div>
            <figure className="ds-plate">
              <DecisionField />
              <figcaption className="ds-note">
                <span>The architecture of professional practice</span>
                <span>Conceptual illustration</span>
              </figcaption>
            </figure>
          </div>
        </Wrap>
      </Section>

      {featured ? (
        <Section tone="dark" aria-labelledby="featured">
          <Wrap>
            <div className="ds-opening">
              <div className="border border-[var(--ds-hairline)]">
                <WorkPlate slug={featured.slug} />
              </div>
              <div className="grid justify-items-start gap-5">
                <Eyebrow>Featured case study / {featured.data.title}</Eyebrow>
                <h2 id="featured" className="ds-title">
                  Make the choice easier.
                </h2>
                <p className="ds-lead">{featured.data.description}</p>
                <p className="ds-status-line">{featured.data.role}. This project is in development.</p>
                <Button href={featured.href} variant="outline">
                  <span>
                    Read the case study<span className="sr-only">: {featured.data.title}</span>
                  </span>
                  <Arrow />
                </Button>
              </div>
            </div>
          </Wrap>
        </Section>
      ) : null}

      <Section aria-labelledby="projects">
        <Wrap>
          <SplitHeading
            id="projects"
            eyebrow="Project directory"
            title="Practice across industries."
            lead="Explore selected projects by sector or area of practice."
          />
          <ProjectFinder
            projects={items.map((entry, i) => ({
              id: entry.slug,
              name: `${entry.data.title} ${entry.data.description} ${entry.data.role}`,
              sector: entry.data.industry,
              practice: entry.data.scope,
              card: <ProjectCard entry={entry} index={i} scope />,
            }))}
          />
          <Note className="mt-10">Conceptual illustrations, not project photographs.</Note>
        </Wrap>
      </Section>

      <Section tone="dark" aria-labelledby="method">
        <Wrap>
          <SplitHeading
            id="method"
            eyebrow="Professional method"
            title="Show the thinking."
            lead="A portfolio should reveal how decisions are made, what evidence supports them and what still needs to be learned."
          />
          <ol className="ds-columns">
            {METHOD.map((m) => (
              <li key={m.title}>
                <Meta>{m.meta}</Meta>
                <h3>{m.title}</h3>
                <p>{m.text}</p>
              </li>
            ))}
          </ol>
          <Note className="mt-8">
            Informed by the developing Connected Growth Framework. This is not a claim that every project used it.
          </Note>
        </Wrap>
      </Section>

      <Section tone="quiet" aria-labelledby="collaborate">
        <Wrap>
          <div className="ds-opening">
            <div>
              <Eyebrow>Professional collaboration</Eyebrow>
              <h2 id="collaborate" className="ds-title mt-4">
                Build what matters.
              </h2>
            </div>
            <div className="grid gap-6">
              <p className="ds-lead">
                Work with Damola on connecting customer understanding, brand communication, discovery and digital
                experience. Start by identifying the business decision you need to make.
              </p>
              <div className="ds-row">
                <Button href={liveRoutes().has("/advisory/") ? "/advisory/" : "/contact/"}>
                  Work with me <Arrow />
                </Button>
              </div>
            </div>
          </div>
        </Wrap>
      </Section>
    </>
  );
}
