/**
 * Selected Work: an animated showcase of the websites, then the other approved
 * case studies. Role and scope only (D4); motion stays within D12.
 */
import "@/styles/ds/showcase.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button } from "@/components/ds/Button";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead, Meta, Note } from "@/components/ds/Text";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { WorkPlate, WorkSheet, byPlate } from "@/components/site/Artwork";
import { Arrow, Eyebrow, ProjectCard, SplitHeading } from "@/components/site/Editorial";
import { Showcase } from "@/components/site/Showcase";
import { WorkStack } from "@/components/site/WorkStack";
import { getRenderable } from "@/lib/content/loader";
import { liveRoutes } from "@/lib/ds/live";
import { videoSources } from "@/lib/ds/recording";
import { SHOWCASE, SHOWCASE_FIELDS, type ShowcaseField } from "@/lib/ds/showcase";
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

export default function WorkIndex() {
  const items = byPlate(getRenderable("work"));
  if (!items.length) notFound();
  const sites = SHOWCASE.flatMap(({ slug, field, trim }) => {
    const entry = items.find((e) => e.slug === slug);
    return entry ? [{ entry, field, trim }] : [];
  });
  const others = items.filter((e) => !sites.some((s) => s.entry === e));
  const fields = (Object.keys(SHOWCASE_FIELDS) as ShowcaseField[]).filter((f) => sites.some((s) => s.field === f));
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
                <Button href={sites.length ? "#websites" : "#more"}>
                  See the work <Arrow to="down" />
                </Button>
              </div>
            </div>
            {sites.length ? (
              <WorkStack
                items={sites.map(({ entry }) => ({
                  slug: entry.slug,
                  title: entry.data.title,
                  sheet: <WorkSheet slug={entry.slug} />,
                }))}
              />
            ) : null}
          </div>
        </Wrap>
      </Section>

      {sites.length ? (
        <Section tone="dark" aria-labelledby="websites" className="ds-show-section">
          <Wrap>
            <SplitHeading
              id="websites"
              eyebrow="Websites"
              title="See them running."
              lead="Recorded from the live websites. Open a project for the brief, the approach and my role."
            />
            <Showcase
              fields={fields.map((id) => ({ id, label: SHOWCASE_FIELDS[id] }))}
              items={sites.map(({ entry: { slug, href, data }, field, trim }, i) => ({
                slug,
                field,
                trim,
                href,
                title: data.title,
                description: data.description,
                industry: data.industry,
                role: data.role,
                liveUrl: data.liveUrl,
                recording: data.video
                  ? { sources: videoSources(data.video, { half: i > 0 && i < sites.length - 1 }), poster: data.poster }
                  : undefined,
                drawing: <WorkPlate slug={slug} />,
              }))}
            />
          </Wrap>
        </Section>
      ) : null}

      {others.length ? (
        <Section aria-labelledby="more">
          <Wrap>
            <SplitHeading
              id="more"
              eyebrow="Beyond the build"
              title="More selected work."
              lead="Projects where my part was mainly strategy, search and content."
            />
            <ul className="ds-projects ds-projects--two">
              {others.map((entry, i) => (
                <li key={entry.slug}>
                  <ProjectCard entry={entry} index={i} scope />
                </li>
              ))}
            </ul>
            <Note className="mt-10">Conceptual illustrations, not project photographs.</Note>
          </Wrap>
        </Section>
      ) : null}

      <Section tone="quiet" aria-labelledby="method">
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

      <Section aria-labelledby="collaborate">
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
