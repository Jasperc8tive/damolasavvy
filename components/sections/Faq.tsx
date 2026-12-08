import { Section } from "@/components/ui/Section";
import { Accordion } from "@/components/ui/Accordion";
import { FAQ } from "@/content/site-content";

export function Faq() {
  const items = FAQ.map((f, i) => ({ n: `0${i + 1}`, title: f.q, body: f.a }));

  return (
    <Section id="faq" title="Questions, answered">
      <Accordion items={items} defaultOpen={null} />
    </Section>
  );
}
