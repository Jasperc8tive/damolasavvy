import { Section } from "@/components/ui/Section";
import { PILLARS } from "@/content/site-content";

/**
 * What I do, as three pillars rather than a flat list of skills, so the offer
 * reads as one joined-up capability: build, experience, growth.
 */
export function Expertise() {
  return (
    <Section
      id="expertise"
      title="Three parts of one system"
      intro="Build, experience and growth are not separate services. Each one only works because of the other two."
    >
      <ul className="grid gap-4 md:grid-cols-3 lg:gap-6">
        {PILLARS.map((pillar) => (
          <li key={pillar.n} className="card flex flex-col p-7 lg:p-10">
            <h3 className="text-title">{pillar.title}</h3>
            <p className="mt-4 text-body-lg text-muted">{pillar.body}</p>
            <ul className="mt-auto flex flex-wrap gap-2 pt-10">
              {pillar.items.map((item) => (
                <li key={item} className="chip">
                  {item}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </Section>
  );
}
