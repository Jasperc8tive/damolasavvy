import { notFound } from "next/navigation";
import { StudyView } from "@/components/research/StudyView";
import { programmeMetadata } from "@/components/research/shared";
import { getRenderableBySlug } from "@/lib/content/loader";

const SLUG = "nigerian-digital-disconnect-study";

export const metadata = programmeMetadata(SLUG);

export default function Page() {
  const entry = getRenderableBySlug("programme", SLUG);
  if (entry?.data.kind !== "study") notFound();
  return <StudyView entry={entry} data={entry.data} />;
}
