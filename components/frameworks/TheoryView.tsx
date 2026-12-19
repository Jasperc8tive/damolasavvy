/**
 * Digital Disconnect Theory page. Layout: Board 10.20.10. All copy comes from
 * content/frameworks/digital-disconnect.mdx; only interface labels live here.
 * The theory is always labelled as developing, and the Digital Disconnect
 * Index is described, never offered as a score (knowledge/03).
 */
import { Button } from "@/components/ds/Button";
import { Accordion } from "@/components/ds/Feedback";
import { Section, Wrap } from "@/components/ds/Layout";
import { Tabs } from "@/components/ds/Tabs";
import { Alert, Chip, Meta, Note } from "@/components/ds/Text";
import { ScenarioDrawing } from "@/components/site/Artwork";
import { SectionHeading, numberer } from "@/components/site/Blocks";
import { Arrow, ArrowLink } from "@/components/site/Editorial";
import type { Entry } from "@/lib/content/loader";
import type { Theory } from "@/lib/content/schemas";
import { isLive } from "@/lib/ds/live";
import { Explorer } from "./Explorer";
import { BreakGlyph, Facts, FrameworkHero } from "./shared";

const two = (n: number) => String(n).padStart(2, "0");
const FRAMEWORK_HREF = "/frameworks/connected-growth/";
const STUDY_HREF = "/research/nigerian-digital-disconnect-study/";
const ASSESSMENT_HREF = "/tools/digital-alignment-self-assessment/";

export function TheoryView({ entry, data }: { entry: Entry<"frameworks">; data: Theory }) {
  const next = numberer();
  const { proposition, model, mechanisms, applications, index, integrity, system } = data;
  const systemLinks: Record<string, { href: string; action: string } | undefined> = {
    Explain: { href: "#model", action: "Revisit the model" },
    Diagnose: { href: "#index", action: "Explore measurement" },
    Intervene: isLive(FRAMEWORK_HREF) ? { href: FRAMEWORK_HREF, action: "Explore the framework" } : undefined,
  };

  return (
    <>
      <FrameworkHero
        entry={entry}
        state="broken"
        callout="MISALIGNMENT"
        labels={["DDT / Fig. 01", "Connection / Interruption"]}
        sections={[
          ["model", "The model"],
          ["mechanisms", "Mechanisms"],
          ["applications", "Applications"],
          ["index", "The index"],
          ["boundaries", "Boundaries"],
        ]}
        caption="Fig. 01: The Broken Connection. Conceptual illustration, not research data."
      >
        <Button href="#model">
          Explore the model <Arrow to="down" />
        </Button>
        <Button href="#boundaries" variant="outline">
          Read the boundaries
        </Button>
      </FrameworkHero>

      <Section aria-labelledby="proposition" className="ds-ruled">
        <Wrap>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div>
              <SectionHeading
                id="proposition"
                number={next()}
                eyebrow="The central proposition"
                title={proposition.title}
                lead={proposition.lead}
                className="!mb-6"
              />
              <div className="ds-stack max-w-[44rem]">
                {proposition.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
            <div className="ds-quiet self-start p-6 md:p-8">
              <Meta>Theoretical distinctions</Meta>
              <h3 className="mb-5 mt-3">{proposition.distinctionsTitle}</h3>
              <dl className="m-0">
                {proposition.distinctions.map((d) => (
                  <div key={d.name} className="border-t border-[var(--ds-border)] pb-2 pt-4 [&+&]:mt-4">
                    <dt className="font-bold">{d.name}</dt>
                    <dd className="m-0 mt-1">{d.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Wrap>
      </Section>

      <Section aria-labelledby="model">
        <Wrap>
          <SectionHeading
            id="model"
            number={next()}
            eyebrow="Domain architecture"
            title={model.title}
            lead={model.lead}
          />
          <ol className="ds-cells" data-cols="7" aria-label="The seven domains">
            {model.domains.map((d, i) => (
              <li key={d.name}>
                <Meta>D{two(i + 1)}</Meta>
                <h3 className="!text-[22px]">{d.name}</h3>
                <p className="text-[15px]">{d.text}</p>
              </li>
            ))}
          </ol>
          <Meta className="mb-4 mt-12">Eight interfaces / Select one to investigate</Meta>
          <Explorer
            layout="split"
            dark
            items={model.interfaces.map((f, i) => ({
              name: f.name,
              code: two(i + 1),
              panel: (
                <>
                  <Meta>Interface {two(i + 1)} / Working concept</Meta>
                  <p className="ds-explorer-title" aria-hidden="true">
                    {f.name}
                  </p>
                  <BreakGlyph />
                  <p className="ds-question">{f.question}</p>
                  <Facts
                    items={[
                      ["Possible signal", f.signal],
                      ["Evidence to investigate", f.evidence],
                      ["Hypothetical example", f.example],
                    ]}
                  />
                </>
              ),
            }))}
          />
          <Note className="mt-4">{model.note}</Note>
        </Wrap>
      </Section>

      <Section tone="dark" aria-labelledby="mechanisms">
        <Wrap>
          <SectionHeading
            id="mechanisms"
            number={next()}
            eyebrow="Proposed mechanisms"
            title={mechanisms.title}
            lead={mechanisms.lead}
          />
          <ol className="ds-cells" data-cols="5">
            {mechanisms.items.map((m, i) => (
              <li key={m.name}>
                <Meta>M{two(i + 1)}</Meta>
                <BreakGlyph offset={[7, 14, 20, 30, 40][i]} />
                <h3 className="!text-[24px]">{m.name}.</h3>
                <p>{m.text}</p>
              </li>
            ))}
          </ol>
          <Note className="mt-4">{mechanisms.note}</Note>
        </Wrap>
      </Section>

      <Section aria-labelledby="applications" className="ds-ruled">
        <Wrap>
          <SectionHeading
            id="applications"
            number={next()}
            eyebrow="Illustrative application"
            title={applications.title}
            lead={applications.lead}
          />
          <Tabs
            label="Hypothetical business situations"
            items={applications.scenarios.map((s, i) => ({
              id: `scenario-${i + 1}`,
              label: s.sector,
              content: (
                <div className="ds-panel ds-quiet grid items-start gap-8 md:!p-8 lg:grid-cols-2 lg:gap-12">
                  <ScenarioDrawing />
                  <div className="grid content-start gap-4">
                    <Meta>
                      Scenario {two(i + 1)} / {s.sector}
                    </Meta>
                    <h3>{s.title}.</h3>
                    <p>
                      <Chip>{s.interface}</Chip>
                    </p>
                    <Facts
                      items={[
                        ["Potential disconnect", s.disconnect],
                        ["Possible investigation", s.investigation],
                      ]}
                    />
                  </div>
                </div>
              ),
            }))}
          />
        </Wrap>
      </Section>

      <Section aria-labelledby="index" className="ds-ruled">
        <Wrap>
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading
                id="index"
                number={next()}
                eyebrow="Measurement architecture"
                title={index.title}
                lead={index.lead}
                className="!mb-6"
              />
              <div className="ds-stack max-w-[44rem]">
                {index.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                <p className="font-bold">{index.caution}</p>
                {isLive(ASSESSMENT_HREF) ? (
                  <p>
                    <ArrowLink href={ASSESSMENT_HREF}>Open the educational self-assessment</ArrowLink>
                  </p>
                ) : null}
                <Accordion summary={index.notesTitle}>
                  <p>{index.notes}</p>
                </Accordion>
              </div>
            </div>
            <div className="ds-quiet self-start p-6 md:p-8">
              <Meta>Instrument structure / 8 × 4</Meta>
              <h3 className="mb-5 mt-3">{index.structureTitle}</h3>
              <div aria-hidden="true" className="ds-meta grid grid-cols-4 gap-y-3 text-center">
                {model.interfaces.flatMap((f, i) =>
                  [1, 2, 3, 4].map((n) => <span key={`${f.name}-${n}`}>{`I${i + 1}.${n}`}</span>),
                )}
              </div>
              <div className="ds-panel ds-dark mt-6">
                <p className="ds-question">{index.formula}</p>
                <p className="mt-2 text-[14px]">{index.formulaNote}</p>
              </div>
              <Note className="mt-4">{index.structureNote}</Note>
            </div>
          </div>
        </Wrap>
      </Section>

      <Section aria-labelledby="boundaries">
        <Wrap>
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading
                id="boundaries"
                number={next()}
                eyebrow="Intellectual integrity"
                title={integrity.title}
                lead={integrity.lead}
                className="!mb-6"
              />
              <div className="ds-stack max-w-[44rem]">
                <p>{integrity.body}</p>
                <Alert>{integrity.caution}</Alert>
              </div>
            </div>
            <div>
              {integrity.questions.map((q, i) => (
                <Accordion key={q.name} summary={q.name} defaultOpen={i === 0}>
                  <p>{q.text}</p>
                </Accordion>
              ))}
            </div>
          </div>
        </Wrap>
      </Section>

      <Section aria-labelledby="system" className="border-t border-[var(--ds-hairline)]">
        <Wrap>
          <SectionHeading
            id="system"
            number={next()}
            eyebrow="Connected intellectual system"
            title={system.title}
            lead={system.lead}
          />
          <ol className="ds-cells" data-cols="3">
            {system.items.map((s, i) => {
              const link = systemLinks[s.step];
              return (
                <li key={s.name}>
                  <Meta>
                    {two(i + 1)} / {s.step}
                  </Meta>
                  <h3 className="!text-[26px]">{s.name}.</h3>
                  <p>{s.text}</p>
                  {link ? (
                    <p>
                      <ArrowLink href={link.href}>{link.action}</ArrowLink>
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>
          <div className="ds-alert mt-8">
            <Meta>Savvy Research / Proposed study</Meta>
            <p className="mt-3 max-w-[60rem]">{system.research}</p>
            {isLive(STUDY_HREF) ? (
              <p className="mt-4">
                <ArrowLink href={STUDY_HREF}>Explore the proposed study</ArrowLink>
              </p>
            ) : null}
          </div>
        </Wrap>
      </Section>
    </>
  );
}
