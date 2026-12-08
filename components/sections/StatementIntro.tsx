import { ScrollFill } from "@/components/ui/ScrollFill";

/** The brand thesis: a website is a destination, an experience moves people. */
export function StatementIntro() {
  return (
    <section className="py-section">
      <div className="container">
        <ScrollFill as="h2" className="max-w-[18ch] text-section">
          Most businesses have websites. Very few have digital experiences.
        </ScrollFill>
        <div className="mt-12 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-16 lg:mt-16">
          <p className="max-w-[34ch] text-lead font-light text-muted">
            A website is simply a destination. A digital experience guides people, builds trust,
            and moves them toward action.
          </p>
          <p className="text-title font-semibold md:text-right">I build the difference</p>
        </div>
      </div>
    </section>
  );
}
