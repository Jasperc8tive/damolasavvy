/**
 * Digital Alignment Self-Assessment (Board 10.20.12, decision D10). Copy:
 * content/tools/digital-alignment-self-assessment.mdx, behind the same
 * publication gate as everything else.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SelfAssessment } from "@/components/assessment/SelfAssessment";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import { Wrap } from "@/components/ds/Layout";
import { Alert } from "@/components/ds/Text";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPublic, getRenderableBySlug } from "@/lib/content/loader";
import { isLive } from "@/lib/ds/live";
import { PUBLICATION_STATUSES } from "@/lib/ds/taxonomy";
import { breadcrumbLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

const SLUG = "digital-alignment-self-assessment";
const liveLink = (href: string) => (isLive(href) ? href : undefined);

export function generateMetadata(): Metadata {
  const entry = getRenderableBySlug("tools", SLUG);
  if (!entry) return { robots: { index: false, follow: false } };
  const { title, description } = entry.data;
  return pageMetadata({ title, description, path: entry.href, noindex: !entry.isPublic });
}

export default function Page() {
  const entry = getRenderableBySlug("tools", SLUG);
  if (!entry) notFound();
  const { data } = entry;
  const trail = [
    { name: "Home", path: "/" },
    { name: data.title, path: entry.href },
  ];
  return (
    <>
      {entry.isPublic ? <JsonLd data={breadcrumbLd(trail)} /> : null}
      <Wrap className="pt-12 md:pt-16">
        <Breadcrumbs trail={trail} />
        {!entry.isPublic ? (
          <Alert title="Not published" className="mb-8">
            Status: {PUBLICATION_STATUSES[data.status]}. This page is visible only on a local development server.
          </Alert>
        ) : null}
      </Wrap>
      <SelfAssessment
        data={data}
        links={{
          theory: liveLink("/research/digital-disconnect/"),
          framework: liveLink("/frameworks/connected-growth/"),
          work: Object.fromEntries(getPublic("work").map((e) => [e.slug, { href: e.href, client: e.data.client }])),
        }}
      />
    </>
  );
}
