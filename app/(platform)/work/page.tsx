/**
 * Selected Work: an animated showcase of the websites, then the other approved
 * case studies. Role and scope only (D4); motion stays within D12.
 */
import "@/styles/ds/showcase.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead, Meta, Note } from "@/components/ds/Text";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { WorkPlate, byPlate } from "@/components/site/Artwork";
import { Cta, SplitHeading } from "@/components/site/Editorial";
import { Showcase } from "@/components/site/Showcase";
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
      <Section aria-labelledby="work-title" className="ds-page-open">
        <Wrap>
          <Breadcrumbs trail={trail} />
          <h1 id="work-title">Thinking through real businesses.</h1>
          <Lead>{DESCRIPTION}</Lead>
        </Wrap>
      </Section>

      {sites.length ? (
        <Section aria-labelledby="websites" className="ds-show-section">
          <Wrap>
            <h2 id="websites" className="sr-only">
              Websites
            </h2>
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
        <Section aria-labelledby="more" className="ds-more-work">
          <Wrap>
            <SplitHeading
              id="more"
              eyebrow="Beyond the build"
              title="Strategy, search and content."
              lead="Projects where my part was mainly strategy, search and content."
            />
            <ul className="ds-ledger">
              {others.map(({ slug, href, data }) => (
                <li key={slug}>
                  <h3>
                    <Link href={href}>{data.title}</Link>
                  </h3>
                  <p>{data.industry}</p>
                  <p>{data.role}</p>
                </li>
              ))}
            </ul>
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
            <h2 id="collaborate">Build what matters.</h2>
            <div className="grid gap-6">
              <p className="ds-lead">
                Work with Damola on connecting customer understanding, brand communication, discovery and digital
                experience. Start by identifying the business decision you need to make.
              </p>
              <Cta href={liveRoutes().has("/advisory/") ? "/advisory/" : "/contact/"}>Start a conversation</Cta>
            </div>
          </div>
        </Wrap>
      </Section>
    </>
  );
}
