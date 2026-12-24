import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Section, Wrap } from "@/components/ds/Layout";
import { Chip, Lead, Meta } from "@/components/ds/Text";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import { PublicationList } from "@/components/content/PublicationView";
import { JsonLd } from "@/components/seo/JsonLd";
import { renderableSeries } from "@/lib/content/loader";
import { isLive } from "@/lib/ds/live";
import { breadcrumbLd, collectionLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ slug: string }> };

/**
 * Series archive. Built only for series with at least one renderable item;
 * every other series slug is a 404 ("no empty public archive" rule).
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return renderableSeries().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = renderableSeries().find((x) => x.slug === slug);
  if (!s) return {};
  return pageMetadata({
    title: s.title,
    description: s.description,
    path: s.href,
    noindex: !s.items.some((e) => e.isPublic),
  });
}

export default async function SeriesPage({ params }: Props) {
  const { slug } = await params;
  const s = renderableSeries().find((x) => x.slug === slug);
  if (!s) notFound();
  const trail = [
    { name: "Home", path: "/" },
    isLive("/insights/") ? { name: "Knowledge Library", path: "/insights/" } : { name: "Perspectives", path: "/perspectives/" },
    { name: s.title, path: s.href },
  ];
  return (
    <Section>
      <JsonLd data={[collectionLd({ path: s.href, name: s.title, description: s.description }), breadcrumbLd(trail)]} />
      <Wrap>
        <Breadcrumbs trail={trail} />
        <Meta>{s.id} · Series</Meta>
        <h1 className="mt-4">{s.title}</h1>
        <Lead className="mt-6">{s.description}</Lead>
        <div className="ds-row mb-12 mt-6">
          <Chip>Territory: {s.territory}</Chip>
          <Chip>Collection: {s.collection}</Chip>
        </div>
        <PublicationList items={s.items} />
      </Wrap>
    </Section>
  );
}
