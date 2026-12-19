/** Shared parts of the Savvy Research pages (Board 10.20.09). */
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/content/PublicationView";
import { Alert, Chip } from "@/components/ds/Text";
import { JsonLd } from "@/components/seo/JsonLd";
import { getRenderableBySlug, type Entry } from "@/lib/content/loader";
import { PUBLICATION_STATUSES } from "@/lib/ds/taxonomy";
import { breadcrumbLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export const RESEARCH_HREF = "/research/";
export const STUDY_HREF = "/research/nigerian-digital-disconnect-study/";
export const two = (n: number) => String(n).padStart(2, "0");

export function programmeMetadata(slug: string): Metadata {
  const entry = getRenderableBySlug("programme", slug);
  if (!entry) return { robots: { index: false, follow: false } };
  const { title, description } = entry.data;
  return pageMetadata({ title, description, path: entry.href, noindex: !entry.isPublic });
}

/** Breadcrumb, its structured data and the "Not published" notice. */
export function PageTop({ entry, trail }: { entry: Entry<"programme">; trail: { name: string; path: string }[] }) {
  return (
    <>
      {entry.isPublic ? <JsonLd data={breadcrumbLd(trail)} /> : null}
      <Breadcrumbs trail={trail} />
      {!entry.isPublic ? (
        <Alert title="Not published" className="mb-8">
          Status: {PUBLICATION_STATUSES[entry.data.status]}. This page is visible only on a local development server.
        </Alert>
      ) : null}
    </>
  );
}

/** Research status in words, with the brass marker used on the board. */
export function ResearchStatusChip({ children }: { children: React.ReactNode }) {
  return (
    <Chip className="items-center gap-2">
      <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-[var(--ds-brass)]" />
      {children}
    </Chip>
  );
}
