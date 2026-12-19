/**
 * Frameworks index. No board covers this page, so its copy is the homepage
 * section "Intellectual frameworks" (Board 10.20.02) plus each framework's own
 * description and label. 404 until a framework is public.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead, Meta } from "@/components/ds/Text";
import { Breadcrumbs } from "@/components/content/PublicationView";
import { FRAMEWORKS_TITLE } from "@/components/frameworks/shared";
import { JsonLd } from "@/components/seo/JsonLd";
import { Tile, TileGrid } from "@/components/site/Blocks";
import { getRenderable } from "@/lib/content/loader";
import { breadcrumbLd, collectionLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

const DESCRIPTION =
  "Developing ways to investigate strategic misalignment and translate customer understanding into business decisions.";
const PATH = "/frameworks/";
const TRAIL = [
  { name: "Home", path: "/" },
  { name: FRAMEWORKS_TITLE, path: PATH },
];

export function generateMetadata(): Metadata {
  const items = getRenderable("frameworks");
  if (!items.length) return { robots: { index: false, follow: false } };
  return pageMetadata({
    title: FRAMEWORKS_TITLE,
    description: DESCRIPTION,
    path: PATH,
    noindex: !items.some((e) => e.isPublic),
  });
}

export default function FrameworksIndex() {
  // The theory explains and the methodology responds: that order, not by date.
  const items = getRenderable("frameworks").sort((a, b) => b.data.kind.localeCompare(a.data.kind));
  if (!items.length) notFound();
  return (
    <Section aria-labelledby="frameworks-title">
      <JsonLd
        data={[collectionLd({ path: PATH, name: FRAMEWORKS_TITLE, description: DESCRIPTION }), breadcrumbLd(TRAIL)]}
      />
      <Wrap>
        <Breadcrumbs trail={TRAIL} />
        <Meta>Learn / Intellectual frameworks</Meta>
        <h1 id="frameworks-title" className="mt-4">
          Make the connections visible.
        </h1>
        <Lead className="mb-12 mt-6">{DESCRIPTION}</Lead>
        <TileGrid count={2}>
          {items.map((e, i) => (
            <li key={e.slug}>
              <Tile
                meta={`0${i + 1} / ${e.data.kind === "theory" ? "Working theory" : "Proposed methodology"}`}
                title={`${e.data.title}.`}
                headingLevel={2}
                status={e.data.label}
                href={e.href}
                action={e.data.kind === "theory" ? "Explore the model" : "Explore the methodology"}
              >
                <p>{e.data.description}</p>
              </Tile>
            </li>
          ))}
        </TileGrid>
      </Wrap>
    </Section>
  );
}
