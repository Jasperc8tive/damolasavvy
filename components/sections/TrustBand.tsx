import { Section } from "@/components/ui/Section";
import { Counter } from "@/components/ui/Counter";
import { METRICS, WHY_CLIENTS } from "@/content/site-content";

export function TrustBand() {
  return (
    <Section id="why" title="Why clients work with me">
      {/* Verified figures only: see content/site-content.ts */}
      <dl className="grid grid-cols-2 gap-x-6 gap-y-10 border-y border-line py-10 lg:grid-cols-4">
        {METRICS.map((m) => (
          <div key={m.label} className="flex flex-col-reverse">
            <dt className="mt-2 text-body-lg text-muted">{m.label}</dt>
            <dd>
              <Counter
                value={m.value}
                suffix={m.suffix}
                className="block text-section font-semibold tabular-nums"
              />
            </dd>
          </div>
        ))}
      </dl>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:gap-6">
        {WHY_CLIENTS.map((w) => (
          <li key={w.title} className="card p-7 lg:p-10">
            <h3 className="text-title">{w.title}</h3>
            <p className="mt-3 max-w-[46ch] text-body-lg text-muted">{w.body}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
