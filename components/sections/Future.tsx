import { Section } from "@/components/ui/Section";
import { FUTURE_AREAS } from "@/content/site-content";

/**
 * Ambition, framed so it never competes with the offer today: websites and
 * digital experiences are the work; this is where it is heading.
 */
export function Future() {
  return (
    <Section id="next" title="Beyond websites">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <p className="text-title font-semibold">
          Websites today. Digital products and growth systems next.
        </p>
        <div>
          <p className="text-body-lg text-muted">
            My long-term focus extends beyond websites into digital products, automation systems and
            scalable technology that help businesses grow. It is where the work is going, and it is
            why the websites I build today are structured to be extended tomorrow.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2">
            {FUTURE_AREAS.map((area) => (
              <li key={area} className="chip px-3.5 py-2 text-base">
                {area}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
