import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead, Meta } from "@/components/ds/Text";
import { Breadcrumbs } from "@/components/content/PublicationView";
import { CaseStudyList } from "@/components/content/CaseStudyView";
import { JsonLd } from "@/components/seo/JsonLd";
import { getRenderable } from "@/lib/content/loader";
import { breadcrumbLd, collectionLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

const TITLE = "Selected work";
/** Board 10.20.02, section 06. */
const DESCRIPTION =
  "Selected projects across industries, framed around customer understanding, communication and digital experiences.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/work/" });

export default function WorkIndex() {
  const items = getRenderable("work");
  if (!items.length) notFound();
  const trail = [
    { name: "Home", path: "/" },
    { name: TITLE, path: "/work/" },
  ];
  return (
    <Section>
      <JsonLd data={[collectionLd({ path: "/work/", name: TITLE, description: DESCRIPTION }), breadcrumbLd(trail)]} />
      <Wrap>
        <Breadcrumbs trail={trail} />
        <Meta>Apply / Thinking translated into practice</Meta>
        <h1 className="mt-4">{TITLE}</h1>
        <Lead className="mb-12 mt-6">{DESCRIPTION}</Lead>
        <CaseStudyList items={items} />
      </Wrap>
    </Section>
  );
}
