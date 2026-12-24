/**
 * Start Here. Copy: Board 10.20.05 (Learn: "A pathway for deeper
 * understanding") and Board 10.20.02 (pathways). Each step links only when
 * its destination is live (D9); until then the step stands as an orientation.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ds/Button";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead, Meta } from "@/components/ds/Text";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import { PublicationList } from "@/components/content/PublicationView";
import { JsonLd } from "@/components/seo/JsonLd";
import { PathRows, SectionHeading, Tile, TileGrid } from "@/components/site/Blocks";
import { byNewest, getRenderable } from "@/lib/content/loader";
import { liveRoutes } from "@/lib/ds/live";
import { READING_PATH } from "@/lib/ds/reading";
import { BRAND, EVIDENCE_CLASSIFICATIONS } from "@/lib/ds/taxonomy";
import { breadcrumbLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Start here",
  description:
    "A pathway for deeper understanding: begin with the foundations, connect the disciplines, then apply the principles.",
  path: "/start-here/",
});

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Start here", path: "/start-here/" },
];

/** "Thirteen essays", as the introduction says it. */
const COUNT = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty"];

/** The foundational essay, once it can be read. */
const FOUNDATION_SLUG = "growth-begins-with-understanding-people";

export default function StartHerePage() {
  const live = liveRoutes();
  const essays = getRenderable("perspectives").sort(byNewest);
  const path = READING_PATH.map((part) => ({
    ...part,
    essays: part.essays.flatMap((slug) => essays.find((e) => e.slug === slug) ?? []),
  }));
  const complete = path.every((part) => part.essays.length > 0);
  const foundation = essays.find((e) => e.slug === FOUNDATION_SLUG);

  return (
    <>
      <JsonLd data={breadcrumbLd(TRAIL)} />
      <Section aria-labelledby="start-title">
        <Wrap>
          <Breadcrumbs trail={TRAIL} />
          <div className="max-w-[48rem]">
            <Meta>Learn / Start here</Meta>
            <h1 id="start-title" className="ds-hero-title mt-4">
              A pathway for deeper understanding.
            </h1>
            <Lead className="mt-6">
              Begin with the foundations, connect the disciplines, then apply the principles.
            </Lead>
          </div>
        </Wrap>
      </Section>

      <Section tone="quiet" aria-labelledby="path">
        <Wrap>
          <h2 id="path" className="sr-only">
            The learning path
          </h2>
          <TileGrid>
            <li>
              <Tile
                meta="01 / Foundations"
                title="Understand people."
                href={foundation?.href}
                action={foundation ? `Read “${foundation.data.title}”` : undefined}
              >
                <p>Identify customer situations, motivations and information requirements.</p>
              </Tile>
            </li>
            <li>
              <Tile
                meta="02 / Connections"
                title="Connect the disciplines."
                href={live.has("/frameworks/") ? "/frameworks/" : undefined}
                action="Discover the frameworks"
              >
                <p>See how value, story, content, search and experience influence one another.</p>
              </Tile>
            </li>
            <li>
              <Tile
                meta="03 / Application"
                title="Build what matters."
                href={live.has("/work/") ? "/work/" : undefined}
                action="Explore selected work"
              >
                <p>Use evidence to prioritise improvements and learn from outcomes.</p>
              </Tile>
            </li>
          </TileGrid>
        </Wrap>
      </Section>

      {complete ? (
        <Section aria-labelledby="essays">
          <Wrap>
            <SectionHeading
              id="essays"
              eyebrow="The Savvy Perspective"
              title="Read the essays in this order."
              lead={`${COUNT[essays.length] ?? essays.length} essays, in four parts. Each part begins with a question. Start with the one your business is asking now.`}
            />
            <PathRows
              rows={path.map((part, i) => ({
                key: part.title,
                head: (
                  <>
                    <Meta>Part {i + 1}</Meta>
                    <h3>{part.title}</h3>
                    <p>{part.text}</p>
                  </>
                ),
                body: (
                  <ol className="m-0 grid list-none gap-6 p-0">
                    {part.essays.map((e) => (
                      <li key={e.slug} className="grid gap-1">
                        <Link href={e.href} className="ds-action-link justify-self-start">
                          {e.data.title}
                        </Link>
                        <p>{e.data.description}</p>
                      </li>
                    ))}
                  </ol>
                ),
              }))}
            />
            {live.has("/insights/") ? (
              <p className="mt-6">
                Short of time? The <Link href="/insights/">insights</Link> make one argument each, in about two minutes.
              </p>
            ) : null}
          </Wrap>
        </Section>
      ) : essays.length ? (
        <Section aria-labelledby="essays">
          <Wrap>
            <SectionHeading id="essays" eyebrow="The Savvy Perspective" title="Read the essays." />
            <PublicationList items={essays} headingLevel={3} />
          </Wrap>
        </Section>
      ) : null}

      <Section aria-labelledby="reading">
        <Wrap>
          <SectionHeading
            id="reading"
            eyebrow="How to read DamolaSavvy"
            title="Every piece says how much it can bear."
            lead="Each publication carries one evidence classification, from a guiding belief to a completed research report, so you can weigh it accordingly."
          />
          <ol className="ds-row m-0 list-none p-0">
            {EVIDENCE_CLASSIFICATIONS.map((c) => (
              <li key={c} className="ds-chip">
                {c}
              </li>
            ))}
          </ol>
          {live.has("/editorial-policy/") ? (
            <p className="mt-6">
              The <Link href="/editorial-policy/">Editorial policy</Link> explains each classification and how we correct our
              work.
            </p>
          ) : null}
        </Wrap>
      </Section>

      <Section tone="dark" aria-labelledby="next" className="ds-forest">
        <Wrap>
          <SectionHeading id="next" eyebrow="Continue" title={BRAND.mantra} />
          <div className="ds-row">
            <Button href="/about/">About Damola</Button>
            <Button href="/contact/" variant="outline">
              Contact
            </Button>
          </div>
        </Wrap>
      </Section>
    </>
  );
}
