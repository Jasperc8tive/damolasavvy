import { ItemPage, itemMetadata, staticParams, type SlugParams } from "@/components/content/routes";

/** Only renderable items are built; every other slug is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return staticParams("insights");
}

export function generateMetadata(props: SlugParams) {
  return itemMetadata("insights", props);
}

export default function Page({ params }: SlugParams) {
  return <ItemPage type="insights" params={params} />;
}
