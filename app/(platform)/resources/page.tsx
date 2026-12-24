/** Resources: worksheets with guidance. A 404 until one is public (D9). */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import { Card } from "@/components/ds/Card";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead, Meta } from "@/components/ds/Text";
import { JsonLd } from "@/components/seo/JsonLd";
import { getRenderable } from "@/lib/content/loader";
import { breadcrumbLd, collectionLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

const TITLE = "Resources";
const DESCRIPTION = "Worksheets with guidance and worked examples, to help you investigate your business before choosing a solution.";
const TRAIL = [
  { name: "Home", path: "/" },
  { name: TITLE, path: "/resources/" },
];

export function generateMetadata(): Metadata {
  const items = getRenderable("resources");
  if (!items.length) return { robots: { index: false, follow: false } };
  return pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/resources/", noindex: !items.some((e) => e.isPublic) });
}

export default function ResourcesPage() {
  const items = getRenderable("resources");
  if (!items.length) notFound();
  return (
    <>
      <Section>
        <JsonLd data={[collectionLd({ path: "/resources/", name: TITLE, description: DESCRIPTION }), breadcrumbLd(TRAIL)]} />
        <Wrap>
          <Breadcrumbs trail={TRAIL} />
          <Meta>Apply</Meta>
          <h1 className="mt-4">{TITLE}</h1>
          <Lead className="mt-6">{DESCRIPTION}</Lead>
        </Wrap>
      </Section>
      <Section aria-label="Worksheets">
        <Wrap>
          <ul className="ds-thirds m-0 list-none p-0">
            {items.map((e) => (
              <li key={e.slug}>
                <Card
                  kind="editorial"
                  id={e.data.kind}
                  title={e.data.title}
                  excerpt={e.data.description}
                  href={e.href}
                  evidence={e.data.evidence}
                  status={e.isPublic ? "published" : e.data.status === "published" ? "approved" : e.data.status}
                  headingLevel={2}
                />
              </li>
            ))}
          </ul>
        </Wrap>
      </Section>
    </>
  );
}
