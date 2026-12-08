import { ScrollFill } from "@/components/ui/ScrollFill";

/** The craft thesis, set as one large statement. */
export function StatementCraft() {
  return (
    <section className="py-section">
      <div className="container">
        <ScrollFill as="p" className="max-w-[22ch] text-section">
          Great websites don’t just look beautiful. They create experiences, build trust and drive growth.
        </ScrollFill>
      </div>
    </section>
  );
}
