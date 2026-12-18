import { itemOgImage, staticParams, type SlugParams } from "@/components/content/routes";
import { OG_SIZE } from "@/lib/seo/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "DamolaSavvy publication cover";
export const dynamicParams = false;

export function generateStaticParams() {
  return staticParams("perspectives");
}

export default function Image(props: SlugParams) {
  return itemOgImage("perspectives", props);
}
