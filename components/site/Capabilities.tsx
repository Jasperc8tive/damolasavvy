/** The four capabilities as a ruled list that opens in place (native details). */
import Link from "next/link";
import type { Entry } from "@/lib/content/loader";
import { CAPABILITIES, projectsFor } from "@/lib/ds/capabilities";

export function Capabilities({ work }: { work: Entry<"work">[] }) {
  return (
    <div className="ds-capabilities">
      {CAPABILITIES.map((c, i) => (
        <details key={c.id} name="capability" open={i === 0}>
          <summary>
            <span aria-hidden="true">0{i + 1}</span>
            <h3>{c.name}</h3>
            <i aria-hidden="true" />
          </summary>
          <div>
            <p>{c.text}</p>
            <p className="ds-capabilities-seen">
              Seen in{" "}
              {projectsFor(c, work)
                .slice(0, 3)
                .map(({ entry }, n) => (
                  <span key={entry.slug}>
                    {n ? ", " : ""}
                    <Link href={entry.href}>{entry.data.title}</Link>
                  </span>
                ))}
            </p>
          </div>
        </details>
      ))}
    </div>
  );
}
