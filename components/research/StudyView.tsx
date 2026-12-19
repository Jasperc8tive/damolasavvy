/**
 * The proposed Nigerian Digital Disconnect Study, SR-NDDS-001. Layout: Board
 * 10.20.09 (study, methodology and participant sections). All copy comes from
 * content/programme/nigerian-digital-disconnect-study.mdx. It claims no
 * findings, and collects nothing: recruitment is not open.
 */
import { Button } from "@/components/ds/Button";
import { Section, Wrap } from "@/components/ds/Layout";
import { Alert, Lead, Meta, Note } from "@/components/ds/Text";
import { SectionHeading, numberer } from "@/components/site/Blocks";
import { Arrow, ArrowLink, Eyebrow, SectionIndex } from "@/components/site/Editorial";
import { TitleWithEmphasis } from "@/components/site/SystemPlate";
import type { Entry } from "@/lib/content/loader";
import type { ResearchStudy } from "@/lib/content/schemas";
import { isLive } from "@/lib/ds/live";
import { DDT_INTERFACES, RESEARCH_STATUSES } from "@/lib/ds/taxonomy";
import { PageTop, RESEARCH_HREF, ResearchStatusChip, two } from "./shared";

const THEORY_HREF = "/research/digital-disconnect/";

export function StudyView({ entry, data }: { entry: Entry<"programme">; data: ResearchStudy }) {
  const { model, method, sample, standing, participation } = data;
  const next = numberer();
  const trail = [
    { name: "Home", path: "/" },
    ...(isLive(RESEARCH_HREF) ? [{ name: "Savvy Research", path: RESEARCH_HREF }] : []),
    { name: data.title, path: entry.href },
  ];

  return (
    <>
      <Section aria-labelledby="study-title" className="!pb-0 !pt-8">
        <Wrap>
          <PageTop entry={entry} trail={trail} />
          <div className="ds-opening">
            <div>
              <Eyebrow>Savvy Research / {data.id}</Eyebrow>
              <h1 id="study-title" className="ds-hero-title mt-6">
                <TitleWithEmphasis>{`${data.title}.`}</TitleWithEmphasis>
              </h1>
              <p className="mt-5">
                <ResearchStatusChip>{RESEARCH_STATUSES[data.researchStatus]}</ResearchStatusChip>
              </p>
              <Lead className="mt-6">{data.description}</Lead>
              <p className="mt-4">{data.intro}</p>
              <div className="ds-row mt-8">
                <Button href="#method">
                  See the proposed method <Arrow to="down" />
                </Button>
                <Button href="#participation" variant="outline">
                  Participant information
                </Button>
              </div>
            </div>
            <div className="ds-quiet p-6 md:p-8">
              <Meta>Full title</Meta>
              <p className="mt-2">{data.fullTitle}</p>
              <dl className="ds-review mt-5">
                {data.facts.map((f) => (
                  <div key={f.name}>
                    <dt>{f.name}</dt>
                    <dd>{f.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <SectionIndex
            className="mt-14"
            items={[
              ["model", "The model"],
              ["method", "Methodology"],
              ["sample", "Planned sample"],
              ["standing", "Scope and limits"],
              ["participation", "Participation"],
            ]}
          />
        </Wrap>
      </Section>

      <Section aria-labelledby="model" className="ds-ruled">
        <Wrap>
          <SectionHeading id="model" number={next()} eyebrow="Conceptual model / Eight interfaces" title={model.title} />
          <ol className="ds-cells" data-cols="4">
            {DDT_INTERFACES.map((name, i) => (
              <li key={name}>
                <Meta>{two(i + 1)}</Meta>
                <p className="ds-question">{name}</p>
              </li>
            ))}
          </ol>
          <Note className="mt-5">{model.note}</Note>
          {isLive(THEORY_HREF) ? (
            <p className="mt-4">
              <ArrowLink href={THEORY_HREF}>
                Explore the Digital Disconnect Theory
              </ArrowLink>
            </p>
          ) : null}
        </Wrap>
      </Section>

      <Section aria-labelledby="method">
        <Wrap>
          <SectionHeading id="method" number={next()} eyebrow="Proposed methodology" title={method.title} lead={method.lead} />
          <ol className="ds-cells" data-cols="4">
            {method.items.map((m, i) => (
              <li key={m.name}>
                <Meta>Step {two(i + 1)}</Meta>
                <h3 className="!text-[28px]">{m.name}</h3>
                <p>{m.text}</p>
              </li>
            ))}
          </ol>
        </Wrap>
      </Section>

      <Section tone="dark" aria-labelledby="sample">
        <Wrap>
          <SectionHeading id="sample" number={next()} eyebrow="Minimum Lagos Discovery Study / Planned" title={sample.title} lead={sample.lead} />
          <dl className="ds-cells" data-cols="4">
            {sample.targets.map((t) => (
              <div key={t.name}>
                <dt>{t.name}</dt>
                <dd className="ds-figure-number order-first m-0">{t.count}</dd>
              </div>
            ))}
          </dl>
          <Note className="mt-5">{sample.note}</Note>
        </Wrap>
      </Section>

      <Section aria-labelledby="standing">
        <Wrap>
          <div className="grid gap-8 lg:grid-cols-2">
            <SectionHeading id="standing" number={next()} eyebrow="Scope and limits" title={standing.title} className="!mb-0 content-start" />
            <ul className="m-0 list-none p-0">
              {standing.items.map((s) => (
                <li key={s} className="border-t border-[var(--ds-border)] py-4 last:border-b">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </Wrap>
      </Section>

      <Section tone="quiet" aria-labelledby="participation">
        <Wrap>
          <SectionHeading
            id="participation"
            number={next()}
            eyebrow="Participant information"
            title={participation.title}
            lead={participation.lead}
            className="!mb-5"
          />
          <ResearchStatusChip>{participation.closed}</ResearchStatusChip>
          <ul className="ds-thirds m-0 mt-8 list-none p-0">
            {participation.roles.map((r, i) => (
              <li key={r.step} className="ds-panel grid content-start gap-3">
                <Meta>
                  {two(i + 1)} / {r.step}
                </Meta>
                <h3 className="!text-[28px]">{r.name}</h3>
                <p className="!mt-0">{r.text}</p>
              </li>
            ))}
          </ul>
          <Alert className="mt-8 max-w-[52rem] !bg-[var(--ds-paper)]">{participation.note}</Alert>
        </Wrap>
      </Section>
    </>
  );
}
