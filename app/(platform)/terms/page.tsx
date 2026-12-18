import { StandardPage, standardPageMetadata } from "@/components/content/StandardPage";

export const metadata = standardPageMetadata("terms");

export default function Page() {
  return <StandardPage slug="terms" />;
}
