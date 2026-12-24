/**
 * A worksheet with its guidance and worked example. The editable sheet itself
 * lives on the Connected Growth Framework page, which this links to.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import type { SlugParams } from "@/components/content/routes";
import { Button } from "@/components/ds/Button";
import { Reading, Section, Wrap } from "@/components/ds/Layout";
import { Alert, Lead, Meta } from "@/components/ds/Text";
import { JsonLd } from "@/components/seo/JsonLd";
import { getRenderable, getRenderableBySlug } from "@/lib/content/loader";
import { renderMdx } from "@/lib/content/mdx";
import { PUBLICATION_STATUSES } from "@/lib/ds/taxonomy";
import { breadcrumbLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return getRenderable("resources").map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: SlugParams): Promise<Metadata> {
  const entry = getRenderableBySlug("resources", (await params).slug);
  if (!entry) return {};
  return pageMetadata({
    title: entry.data.title,
    description: entry.data.description,
    path: entry.href,
    noindex: !entry.isPublic,
  });
}

export default async function ResourcePage({ params }: SlugParams) {
  const entry = getRenderableBySlug("resources", (await params).slug);
  if (!entry) notFound();
  const { data } = entry;
  const content = await renderMdx(entry.body);
  const method = getRenderableBySlug("frameworks", "connected-growth");
  const companions = data.related.flatMap((slug) => getRenderableBySlug("perspectives", slug) ?? []);
  const trail = [
    { name: "Home", path: "/" },
    { name: "Resources", path: "/resources/" },
    { name: data.title, path: entry.href },
  ];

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
            <Meta>{data.kind}</Meta>
            <h1 className="mt-4">{data.title}</h1>
            <Lead className="mt-6">{data.description}</Lead>
            <div className="ds-prose mt-6">
              <ul>
                {data.stage ? (
                  <li>
                    <strong>Framework stage:</strong> {data.stage}
                  </li>
                ) : null}
                {data.time ? (
                  <li>
                    <strong>Time:</strong> {data.time}
                  </li>
                ) : null}
                {data.basis ? (
                  <li>
                    <strong>Evidence:</strong> {data.basis}
                  </li>
                ) : null}
                {companions.map((e) => (
                  <li key={e.slug}>
                    <strong>Companion essay:</strong> <Link href={e.href}>{e.data.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
            {method ? (
              <div className="ds-row mt-6">
                <Button href={`${method.href}#tools`}>Fill in the editable sheet</Button>
              </div>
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
