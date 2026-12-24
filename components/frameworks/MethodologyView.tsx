/**
 * Connected Growth Framework page. Layout: Board 10.20.11. All copy comes from
 * content/frameworks/connected-growth.mdx; only interface labels live here.
 * Always labelled as a proposed methodology: no claim of efficacy (knowledge/04).
 */
import Link from "next/link";
import { Button } from "@/components/ds/Button";
import { Section, Wrap } from "@/components/ds/Layout";
import { Alert, Meta, Note } from "@/components/ds/Text";
import { ToolGlyph } from "@/components/site/Artwork";
import { SectionHeading, numberer } from "@/components/site/Blocks";
import { Arrow, ArrowLink } from "@/components/site/Editorial";
import { publicationBySlug, type Entry } from "@/lib/content/loader";
import type { Methodology } from "@/lib/content/schemas";
import { isLive } from "@/lib/ds/live";
import { Explorer } from "./Explorer";
import { Facts, FrameworkHero } from "./shared";
import { WorksheetButton, WorksheetProvider } from "./Worksheets";

const two = (n: number) => String(n).padStart(2, "0");
const THEORY_HREF = "/research/digital-disconnect/";

/** Need-to-experience pathway: one need, two responses, one action. */
function Pathway({ steps }: { steps: string[] }) {
  const [need, first, second, action] = steps;
  const join = <span aria-hidden="true" className="mx-auto block h-7 w-px bg-[var(--ds-graphite)]" />;
  return (
    <figure className="ds-panel m-0 !bg-[var(--ds-ivory)]">
      <Meta>Customer need → digital experience</Meta>
      <div className="mt-5 text-center">
        <p className="ds-dark mx-auto max-w-[17rem] p-4">{need}</p>
        {join}
        <div className="grid grid-cols-2 gap-3">
          <p className="ds-quiet p-4">{first}</p>
          <p className="ds-quiet !mt-0 p-4">{second}</p>
        </div>
        {join}
        <p className="ds-dark mx-auto max-w-[17rem] p-4">{action}</p>
      </div>
      <figcaption className="ds-note mt-5">Fig. 02: Illustrative need-to-experience pathway.</figcaption>
    </figure>
  );
}

export function MethodologyView({ entry, data }: { entry: Entry<"frameworks">; data: Methodology }) {
  const next = numberer();
  const essay = publicationBySlug("introducing-the-connected-growth-framework");
  const { idea, layers, operations, tools, application, learning, system } = data;
  /** The last operation, Evolve, uses the learning register. */
  const register = operations.items[operations.items.length - 1].tool;

  return (
    <WorksheetProvider tools={tools.items}>
      <FrameworkHero
        entry={entry}
        state="restored"
        callout="RESTORED CONNECTION"
        labels={["CGF / System 01", "Understand / Connect / Build"]}
        sections={[
          ["layers", "Six layers"],
          ["operations", "Operations"],
          ["tools", "Tools"],
          ["application", "Application"],
          ["learning", "Learning"],
        ]}
        caption="Fig. 01: The Reconstructed Connection. Conceptual illustration."
      >
        <Button href="#layers">
          Explore the methodology <Arrow to="down" />
        </Button>
        <Button href="#application" variant="outline">
          See an application
        </Button>
      </FrameworkHero>

      <Section aria-labelledby="idea" className="ds-ruled">
        <Wrap>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div>
              <SectionHeading
                id="idea"
                number={next()}
                eyebrow="The central idea"
                title={idea.title}
                lead={idea.lead}
                className="!mb-6"
              />
              <div className="ds-stack max-w-[44rem]">
                {idea.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
            <ol className="m-0 list-none self-center p-0">
              {idea.principles.map((p, i) => (
                <li key={p.name} className="border-t border-[var(--ds-border)] py-5">
                  <h3 className="!text-[22px]">
                    {two(i + 1)} / {p.name}
                  </h3>
                  <p className="mt-2">{p.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </Wrap>
      </Section>

      <Section aria-labelledby="layers">
        <Wrap>
          <SectionHeading
            id="layers"
            number={next()}
            eyebrow="Six connected layers"
            title={layers.title}
            lead={layers.lead}
          />
          <Explorer
            layout="strip"
            items={layers.items.map((l, i) => ({
              name: l.name,
              code: `L${two(i + 1)}`,
              summary: l.summary,
              panel: (
                <>
                  <div className="grid content-start gap-3">
                    <p className="ds-explorer-title" aria-hidden="true">
                      {l.name}.
                    </p>
                    <p>{l.responsibility}</p>
                  </div>
                  <div className="grid content-start justify-items-start gap-3">
                    <Meta>Guiding question</Meta>
                    <p className="ds-question">{l.question}</p>
                    <WorksheetButton tool={l.tool}>{l.tool}</WorksheetButton>
                  </div>
                </>
              ),
            }))}
          />
          <div className="ds-between mt-6 border-y border-[var(--ds-border)] py-4">
            <Meta>{layers.loop.label}</Meta>
            <p className="font-bold">{layers.loop.steps}</p>
            <p>{layers.loop.text}</p>
          </div>
        </Wrap>
      </Section>

      <Section tone="dark" aria-labelledby="operations">
        <Wrap>
          <SectionHeading
            id="operations"
            number={next()}
            eyebrow="Eight strategic operations"
            title={operations.title}
            lead={operations.lead}
          />
          <Explorer
            layout="split"
            items={operations.items.map((o, i) => ({
              name: o.name,
              code: two(i),
              panel: (
                <>
                  <Meta>
                    Operation {two(i)} / {o.summary}
                  </Meta>
                  <p className="ds-explorer-title" aria-hidden="true">
                    {o.name}.
                  </p>
                  <p className="text-[18px]">{o.text}</p>
                  <Facts
                    items={[
                      ["Expected working output", o.output],
                      ["In a real project", o.example],
                    ]}
                  />
                  <p>
                    <WorksheetButton tool={o.tool} variant="primary">
                      {o.tool}
                    </WorksheetButton>
                  </p>
                </>
              ),
            }))}
          />
          <Note className="mt-4">{operations.note}</Note>
        </Wrap>
      </Section>

      <Section aria-labelledby="tools">
        <Wrap>
          <SectionHeading
            id="tools"
            number={next()}
            eyebrow="Practical strategic tools"
            title={tools.title}
            lead={tools.lead}
          />
          <ol className="ds-cells" data-cols="3">
            {tools.items.map((t, i) => (
              <li key={t.name} className="!content-between">
                <div className="grid gap-3">
                  <Meta>
                    CGF-T{two(i + 1)} / {t.operation}
                  </Meta>
                  <ToolGlyph index={i} />
                  <h3 className="!text-[26px]">{t.name}</h3>
                  <ul className="m-0 grid list-none gap-1 p-0">
                    {t.fields.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
                <p className="mt-3">
                  <WorksheetButton tool={t.name}>
                    <span>
                      Open worksheet <span className="sr-only">{t.name}</span>
                    </span>
                  </WorksheetButton>
                </p>
              </li>
            ))}
          </ol>
          <Alert className="mt-6">{tools.caution}</Alert>
        </Wrap>
      </Section>

      <Section tone="quiet" aria-labelledby="application">
        <Wrap>
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading
                id="application"
                number={next()}
                eyebrow="In a real project"
                title={application.title}
                className="!mb-6"
              />
              <p className="mb-8 max-w-[44rem]">{application.body}</p>
              <Pathway steps={application.pathway} />
              {essay ? (
                <p className="mt-6">
                  Read the full example in <Link href={essay.href}>{essay.data.title}</Link>.
                </p>
              ) : null}
            </div>
            <ol className="m-0 list-none p-0">
              {operations.items.map((o, i) => (
                <li
                  key={o.name}
                  className="grid grid-cols-[44px_minmax(0,1fr)] border-t border-[var(--ds-border)] py-4"
                >
                  <Meta className="pt-1">{two(i)}</Meta>
                  <div>
                    <p className="font-bold">{o.name}</p>
                    <p className="mt-1">{o.example}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Wrap>
      </Section>

      <Section aria-labelledby="learning" className="ds-ruled">
        <Wrap>
          <SectionHeading
            id="learning"
            number={next()}
            eyebrow="Measurement and adaptation"
            title={learning.title}
            lead={learning.lead}
          />
          <ol className="ds-cells" data-cols="3">
            {learning.items.map((l, i) => (
              <li key={l.step}>
                <Meta>
                  {two(i + 1)} / {l.step}
                </Meta>
                <h3 className="!text-[26px]">{l.name}</h3>
                <p>{l.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6">
            <WorksheetButton tool={register} variant="primary">
              Open the learning register
            </WorksheetButton>
          </p>
        </Wrap>
      </Section>

      <Section aria-labelledby="system">
        <Wrap>
          <SectionHeading
            id="system"
            number={next()}
            eyebrow="Connected intellectual ecosystem"
            title={system.title}
            lead={system.lead}
          />
          <ol className="ds-cells" data-cols="5">
            {system.items.map((s, i) => (
              <li key={s.step} className={s.step === "Intervene" ? "ds-dark" : "ds-quiet"}>
                <Meta>{two(i + 1)}</Meta>
                <h3 className="!text-[26px]">{s.step}.</h3>
                <p>
                  <strong>{s.name}.</strong> {s.text}
                </p>
                {s.step === "Explain" && isLive(THEORY_HREF) ? (
                  <p>
                    <ArrowLink href={THEORY_HREF}>Explore the theory</ArrowLink>
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
          <div className="ds-alert mt-8">
            <Meta>Research and intellectual integrity</Meta>
            <p className="mt-3 max-w-[60rem]">{system.integrity}</p>
          </div>
        </Wrap>
      </Section>
    </WorksheetProvider>
  );
}
