import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/ds/taxonomy";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND.name,
    short_name: BRAND.name,
    description: `${BRAND.philosophy} The knowledge platform of ${BRAND.author}.`,
    start_url: "/",
    display: "standalone",
    background_color: "#F1EEE5",
    theme_color: "#F1EEE5",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
