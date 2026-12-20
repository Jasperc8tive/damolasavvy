/**
 * The Savvy Perspective. Layout and copy: Damola's website source package.
 * Sections appear only when they have public content (D9). The package's
 * reading list, territories and archive filter are for a larger library:
 * add them once several essays are public.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button } from "@/components/ds/Button";
import { Cover } from "@/components/ds/Cover";
import { Section, Wrap } from "@/components/ds/Layout";
import { Meta } from "@/components/ds/Text";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import { PublicationList, formatDate } from "@/components/content/PublicationView";
import { JsonLd } from "@/components/seo/JsonLd";
import { HubDrawing } from "@/components/site/Artwork";
import { numberer } from "@/components/site/Blocks";
import { Arrow, ArrowLink, Eyebrow, Portrait, SectionIndex, SplitHeading } from "@/components/site/Editorial";
import { getRenderable, getRenderableBySlug } from "@/lib/content/loader";
import { BRAND } from "@/lib/ds/taxonomy";
import { breadcrumbLd, collectionLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

const TITLE = "The Savvy Perspective";
const DESCRIPTION = "Essays and developed perspectives from Damola Savvy on people, brands and connected business growth.";

const newestFirst = () =>
  getRenderable("perspectives").sort((a, b) => (b.data.publishedAt ?? "").localeCompare(a.data.publishedAt ?? ""));

export function generateMetadata(): Metadata {
  const items = newestFirst();
  if (!items.length) return { robots: { index: false, follow: false } };
  return pageMetadata({
    title: TITLE,
    description: DESCRIPTION,
    path: "/perspectives/",
    noindex: !items.some((e) => e.isPublic),
  });
}

export default function PerspectivesPage() {
  const [lead, ...more] = newestFirst();
  if (!lead) notFound();
  const theory = getRenderableBySlug("frameworks", "digital-disconnect");
  const next = numberer();
  const trail = [
    { name: "Home", path: "/" },
    { name: "Perspectives", path: "/perspectives/" },
  ];
  const index: [string, string][] = [["selection", "Editor’s selection"]];
  if (more.length) index.push(["essays", "Essays"]);
  if (theory) index.push(["theory", "Working theory"]);
  index.push(["editor", "From the editor"]);

  return (
    <>
      <Section aria-labelledby="journal-title" className="!pb-0 !pt-12">
        <JsonLd
          data={[collectionLd({ path: "/perspectives/", name: TITLE, description: DESCRIPTION }), breadcrumbLd(trail)]}
        />
        <Wrap>
          <Breadcrumbs trail={trail} />
          <div className="ds-nameplate">
            <div className="ds-between">
              <Meta>A business journal</Meta>
              <Meta>Founded by {BRAND.fullName}</Meta>
            </div>
            <h1 id="journal-title">
              The Savvy <em>Perspective.</em>
            </h1>
            <p>People. Brands. Business. Connected thinking.</p>
          </div>
          <SectionIndex items={index} className="ds-index--centre" />
        </Wrap>
      </Section>

      <Section aria-labelledby="selection" className="ds-ruled">
        <Wrap>
          <div className="ds-feature">
            <div>
              <Eyebrow>
                {next()} / Editor’s selection · {lead.data.format}
              </Eyebrow>
              <h2 id="selection">{lead.data.title}</h2>
              <p className="ds-lead">{lead.data.description}</p>
              <Meta>
                By {lead.data.author}
                {lead.data.publishedAt ? ` · ${formatDate(lead.data.publishedAt)}` : ""}
              </Meta>
              <Button href={lead.href}>
                <span>
                  Explore the {lead.data.format.toLowerCase()}
                  <span className="sr-only">: {lead.data.title}</span>
                </span>{" "}
                <Arrow />
              </Button>
            </div>
            <Cover motif={lead.data.cover ?? "field"} meta={lead.data.id} />
          </div>
        </Wrap>
      </Section>

      {more.length ? (
        <Section aria-labelledby="essays">
          <Wrap>
            <SplitHeading
              id="essays"
              eyebrow={`${next()} / Editorial reading room`}
              title="Ideas worth investigating."
              lead="Exploring the connections between customer intelligence, brand meaning and digital growth."
            />
            <PublicationList items={more} headingLevel={3} />
          </Wrap>
        </Section>
      ) : null}

      {theory ? (
        <Section tone="dark" aria-labelledby="theory">
          <Wrap>
            <div className="ds-feature">
              <div>
                <Eyebrow>{next()} / Savvy Research · Working theory</Eyebrow>
                <h2 id="theory">The Digital Disconnect.</h2>
                <p className="ds-lead">
                  What happens when individually capable digital responsibilities do not share the same understanding of
                  the business and its customers?
                </p>
                <p>A developing conceptual theory. Empirical validation is pending.</p>
                <ArrowLink href={theory.href}>Explore the working theory</ArrowLink>
              </div>
              <figure className="ds-feature-figure">
                <HubDrawing motif="gap" />
                <figcaption className="ds-meta">Potential strategic gap / Conceptual illustration</figcaption>
              </figure>
            </div>
          </Wrap>
        </Section>
      ) : null}

      <Section aria-labelledby="editor">
        <Wrap>
          <div className="ds-opening ds-opening--author">
            <Portrait />
            <div className="grid justify-items-start gap-5">
              <Eyebrow>{next()} / From the editor</Eyebrow>
              <h2 id="editor" className="ds-title">
                I’m {BRAND.author}.
              </h2>
              <p>
                I’m {BRAND.fullName}, a {BRAND.designation}. The Savvy Perspective is where I investigate how customer
                psychology, brand storytelling, search intelligence and website architecture connect. My focus is
                Nigerian businesses, with a wider interest in African business intelligence.
              </p>
              <p className="ds-signoff">{BRAND.signOff}</p>
              <ArrowLink href="/about/">About the author</ArrowLink>
            </div>
          </div>
        </Wrap>
      </Section>
    </>
  );
}
