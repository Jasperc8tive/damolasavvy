import { IndexPage, indexMetadata } from "@/components/content/routes";

export const metadata = indexMetadata("insights");

export default function Page() {
  return <IndexPage type="insights" />;
}
