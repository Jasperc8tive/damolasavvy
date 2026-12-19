import { notFound } from "next/navigation";
import { MethodologyView } from "@/components/frameworks/MethodologyView";
import { frameworkMetadata } from "@/components/frameworks/shared";
import { getRenderableBySlug } from "@/lib/content/loader";

export const metadata = frameworkMetadata("connected-growth");

export default function Page() {
  const entry = getRenderableBySlug("frameworks", "connected-growth");
  if (entry?.data.kind !== "methodology") notFound();
  return <MethodologyView entry={entry} data={entry.data} />;
}
