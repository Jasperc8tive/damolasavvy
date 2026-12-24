/**
 * The signature drawing (decision D17): client homepages standing side by side
 * at one scale, like the elevation of a street. Each opens its case study.
 * They are drawn in grey and take their own colours when pointed at.
 */
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Entry } from "@/lib/content/loader";
import { ELEVATION, ELEVATION_WIDTH, elevationImage } from "@/lib/ds/elevation";

export function Elevation({ work }: { work: Entry<"work">[] }) {
  const sites = ELEVATION.flatMap((site) => {
    const entry = work.find((e) => e.slug === site.slug);
    const image = elevationImage(site.slug);
    return entry && image ? [{ ...site, entry, image }] : [];
  });
  if (!sites.length) return null;
  return (
    <ul className="ds-elev" aria-label="Client websites, each shown as its full homepage">
      {sites.map(({ slug, height, small, entry, image }, i) => (
        <li
          key={slug}
          data-small={small ? "" : undefined}
          style={{ "--tall": height / ELEVATION_WIDTH, "--i": sites.length - 1 - i } as CSSProperties}
        >
          <Link href={entry.href}>
            <span className="ds-elev-face">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...image} sizes="(min-width: 1440px) 154px, (min-width: 768px) 11vw, 15vw" alt="" decoding="async" fetchPriority="low" />
            </span>
            <span className="ds-elev-name">{entry.data.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
