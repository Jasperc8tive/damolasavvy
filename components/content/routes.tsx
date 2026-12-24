/**
 * Shared route logic for perspectives and insights, so both sections follow
 * the same publication gate. Page files stay thin and call these helpers.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead, Meta } from "@/components/ds/Text";
import { JsonLd } from "@/components/seo/JsonLd";
import { byNewest, classification, getRenderable, getRenderableBySlug } from "@/lib/content/loader";
import { breadcrumbLd, collectionLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { renderOgImage } from "@/lib/seo/og";
import { SectionHeading } from "@/components/site/Blocks";
import { Breadcrumbs } from "./Breadcrumbs";
import { PublicationList, PublicationView } from "./PublicationView";

export type PubType = "perspectives" | "insights";
export type SlugParams = { params: Promise<{ slug: string }> };

const SECTION = {
  perspectives: {
    title: "Perspectives",
    description: "Essays and developed perspectives from Damola Savvy on people, brands and connected business growth.",
  },
  insights: {
    title: "Knowledge Library",
    description: "Insights and essays across the DamolaSavvy editorial series.",
  },
} as const;

export function staticParams(type: PubType) {
  return getRenderable(type).map((e) => ({ slug: e.slug }));
}

export async function itemMetadata(type: PubType, { params }: SlugParams): Promise<Metadata> {
  const { slug } = await params;
  const e = getRenderableBySlug(type, slug);
  if (!e) return {};
  const { series, territory, collection } = classification(e);
  return pageMetadata({
    title: e.data.title,
    description: e.data.description,
    path: e.href,
    type: "article",
    publishedTime: e.data.publishedAt,
    modifiedTime: e.data.updatedAt,
    authors: [e.data.author],
    section: series.title,
    tags: [territory, collection, e.data.format],
    image: null, // supplied by [slug]/opengraph-image.tsx
    noindex: !e.isPublic,
  });
}

export async function ItemPage({ type, params }: { type: PubType } & SlugParams) {
  const { slug } = await params;
  const e = getRenderableBySlug(type, slug);
  if (!e) notFound();
  return <PublicationView entry={e} />;
}

export async function itemOgImage(type: PubType, { params }: SlugParams) {
  const { slug } = await params;
  const e = getRenderableBySlug(type, slug);
  if (!e) notFound();
  return renderOgImage({ eyebrow: classification(e).series.title, title: e.data.title });
}

export function indexMetadata(type: PubType): Metadata {
  const items = getRenderable(type);
  if (!items.length) return { robots: { index: false, follow: false } };
  return pageMetadata({ ...SECTION[type], path: `/${type}/`, noindex: !items.some((e) => e.isPublic) });
}

/**
 * Archive page. Renders 404 when it has nothing to show (no empty archives).
 * The Knowledge Library holds every published piece: insights, then essays.
 */
export function IndexPage({ type }: { type: PubType }) {
  const items = getRenderable(type).sort(byNewest);
  if (!items.length) notFound();
  const essays = type === "insights" ? getRenderable("perspectives").sort(byNewest) : [];
  const { title, description } = SECTION[type];
  const trail = [
    { name: "Home", path: "/" },
    { name: title, path: `/${type}/` },
  ];
  return (
    <>
      <Section>
        <JsonLd data={[collectionLd({ path: `/${type}/`, name: title, description }), breadcrumbLd(trail)]} />
        <Wrap>
          <Breadcrumbs trail={trail} />
          <Meta>{type === "perspectives" ? "Think" : "Think · Knowledge Library"}</Meta>
          <h1 className="mt-4">{title}</h1>
          <Lead className="mt-6">{description}</Lead>
        </Wrap>
      </Section>
      {essays.length ? (
        <>
          <Section aria-labelledby="insights">
            <Wrap>
              <SectionHeading id="insights" eyebrow="A focused argument" title="Insights." />
              <PublicationList items={items} headingLevel={3} />
            </Wrap>
          </Section>
          <Section aria-labelledby="essays">
            <Wrap>
              <SectionHeading id="essays" eyebrow="A developed perspective" title="Essays." />
              <PublicationList items={essays} headingLevel={3} />
            </Wrap>
          </Section>
        </>
      ) : (
        <Section aria-label={title}>
          <Wrap>
            <PublicationList items={items} />
          </Wrap>
        </Section>
      )}
    </>
  );
}
