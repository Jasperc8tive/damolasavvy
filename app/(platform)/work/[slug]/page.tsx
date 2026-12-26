import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudyView } from "@/components/content/CaseStudyView";
import type { SlugParams } from "@/components/content/routes";
import { getRenderable, getRenderableBySlug } from "@/lib/content/loader";
import { pageMetadata } from "@/lib/seo/metadata";
import "@/styles/ds/case.css";

/** Only renderable case studies are built; every other slug is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getRenderable("work").map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: SlugParams): Promise<Metadata> {
  const entry = getRenderableBySlug("work", (await params).slug);
  if (!entry) return {};
  return pageMetadata({
    title: `${entry.data.title}: selected work`,
    description: entry.data.description,
    path: entry.href,
    noindex: !entry.isPublic,
  });
}

export default async function Page({ params }: SlugParams) {
  const entry = getRenderableBySlug("work", (await params).slug);
  if (!entry) notFound();
  return <CaseStudyView entry={entry} />;
}
