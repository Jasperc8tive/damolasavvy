import { Section } from "@/components/ui/Section";
import { TESTIMONIALS } from "@/content/testimonials";

/** Client words, verbatim. Every quote is from a client in the work above. */
export function Stories() {
  return (
    <Section
      id="stories"
      title="Client stories"
      intro="Every quote below is from a client whose project appears in the work above."
    >
      <ul className="grid gap-4 md:grid-cols-2 lg:gap-6">
        {TESTIMONIALS.map((t, i) => (
          <li key={`${t.name}-${i}`} className="card flex flex-col p-7 lg:p-10">
            <figure className="flex h-full flex-col">
              <blockquote className="text-lead font-light text-ink">
                <p>&ldquo;{t.quote}&rdquo;</p>
              </blockquote>
              <figcaption className="mt-auto pt-8">
                <span className="block font-semibold">{t.name}</span>
                <span className="block text-[15px] text-muted">{t.role}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
