import { IndexPage, indexMetadata } from "@/components/content/routes";

export const metadata = indexMetadata("perspectives");

export default function Page() {
  return <IndexPage type="perspectives" />;
}
