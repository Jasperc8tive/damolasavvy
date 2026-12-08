import { Section } from "@/components/ui/Section";
import { Accordion } from "@/components/ui/Accordion";
import { SERVICE_CATEGORIES } from "@/content/site-content";

export function Services() {
  return (
    <Section
      id="services"
      title="What I do for clients"
      intro="Strategy, experience, development and growth. One accountable partner, end to end."
    >
      <Accordion items={SERVICE_CATEGORIES} defaultOpen={0} />
    </Section>
  );
}
