import { BRAND } from "@/lib/ds/taxonomy";
import { renderOgImage } from "@/lib/seo/og";

/** Default social image for platform pages without their own. Built once. */
export const dynamic = "force-static";

export function GET() {
  return renderOgImage({ eyebrow: BRAND.creativeDirection, title: "Websites for brands with a reputation to keep." });
}
