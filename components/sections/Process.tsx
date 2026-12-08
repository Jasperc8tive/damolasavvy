import { Section } from "@/components/ui/Section";
import { PROCESS_PHASES } from "@/content/site-content";

/**
 * Eight stages, grouped into four readable phases. The point of the section is
 * to show there is a system: nothing starts with design.
 */
export function Process() {
  return (
    <Section
      id="process"
      title="Understand, plan, create, improve"
      intro="I don’t start by designing. Every project runs through the same four phases, so decisions are made in the right order, and for a reason you can see."
    >
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {PROCESS_PHASES.map((phase) => (
          <li key={phase.n} className="card flex flex-col p-7">
            <h3 className="text-title">{phase.phase}</h3>
            <p className="mt-3 text-body-lg text-muted">{phase.body}</p>
            <div className="mt-auto pt-8">
            <ul className="space-y-4 border-t border-line pt-6">
              {phase.stages.map((stage) => (
                <li key={stage.title}>
                  <span className="block font-medium">{stage.title}</span>
                  <span className="mt-1 block text-[15px] leading-relaxed text-muted">{stage.body}</span>
                </li>
              ))}
            </ul>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
