import { notFound } from "next/navigation";
import { OverviewView } from "@/components/research/OverviewView";
import { programmeMetadata } from "@/components/research/shared";
import { getRenderableBySlug } from "@/lib/content/loader";

export const metadata = programmeMetadata("overview");

export default function Page() {
  const entry = getRenderableBySlug("programme", "overview");
  if (entry?.data.kind !== "overview") notFound();
  return <OverviewView entry={entry} data={entry.data} />;
}
