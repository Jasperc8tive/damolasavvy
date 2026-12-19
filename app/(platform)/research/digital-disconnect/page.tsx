import { notFound } from "next/navigation";
import { TheoryView } from "@/components/frameworks/TheoryView";
import { frameworkMetadata } from "@/components/frameworks/shared";
import { getRenderableBySlug } from "@/lib/content/loader";

export const metadata = frameworkMetadata("digital-disconnect");

export default function Page() {
  const entry = getRenderableBySlug("frameworks", "digital-disconnect");
  if (entry?.data.kind !== "theory") notFound();
  return <TheoryView entry={entry} data={entry.data} />;
}
