/**
 * Standalone MDX pages from content/pages (Privacy, Terms, Editorial Policy).
 * Same publication gate as everything else: a draft page is a 404 in
 * production and shows under a "Not published" banner on the dev server.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Reading, Section, Wrap } from "@/components/ds/Layout";
import { Alert, Lead, Meta } from "@/components/ds/Text";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import { formatDate } from "@/components/content/PublicationView";
import { JsonLd } from "@/components/seo/JsonLd";
import { getRenderableBySlug } from "@/lib/content/loader";
import { renderMdx } from "@/lib/content/mdx";
import { PUBLICATION_STATUSES } from "@/lib/ds/taxonomy";
import { breadcrumbLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export function standardPageMetadata(slug: string): Metadata {
  const entry = getRenderableBySlug("pages", slug);
  if (!entry) return {};
  return pageMetadata({
    title: entry.data.title,
    description: entry.data.description,
    path: entry.href,
    noindex: !entry.isPublic,
  });
}

export async function StandardPage({ slug }: { slug: string }) {
  const entry = getRenderableBySlug("pages", slug);
  if (!entry) notFound();
  const { data } = entry;
  const content = await renderMdx(entry.body);
  const trail = [
    { name: "Home", path: "/" },
    { name: data.title, path: entry.href },
  ];
  const updated = data.updatedAt ?? data.publishedAt;

  return (
    <>
      <Section>
        {entry.isPublic ? <JsonLd data={breadcrumbLd(trail)} /> : null}
        <Wrap>
          <Breadcrumbs trail={trail} />
          {!entry.isPublic ? (
            <Alert title="Not published" className="mb-8">
              Status: {PUBLICATION_STATUSES[data.status]}. This page is visible only on a local development server.
            </Alert>
          ) : null}
          <Reading className="!mx-0">
            <Meta>{"DamolaSavvy"}</Meta>
            <h1 className="mt-4">{data.title}</h1>
            <Lead className="mt-6">{data.description}</Lead>
            {updated ? (
              <p className="ds-note mt-4">
                Last updated <time dateTime={updated}>{formatDate(updated)}</time>
              </p>
            ) : null}
          </Reading>
        </Wrap>
      </Section>
      <Section>
        <Wrap>
          <Reading className="ds-prose !mx-0">{content}</Reading>
        </Wrap>
      </Section>
    </>
  );
}
