/**
 * Savvy Research overview. Layout: Board 10.20.09. All copy comes from
 * content/programme/overview.mdx; only interface labels live here. Planned
 * work is always labelled as planned, and nothing links to a page that is not
 * live (D9). The board's search and filters wait for a real archive.
 */
import { Button } from "@/components/ds/Button";
import { Accordion } from "@/components/ds/Feedback";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead, Meta, Note } from "@/components/ds/Text";
import { FieldBand } from "@/components/site/Artwork";
import { SectionHeading, numberer } from "@/components/site/Blocks";
import { Arrow, ArrowLink, Eyebrow, SectionIndex } from "@/components/site/Editorial";
import { SystemPlate, TitleWithEmphasis } from "@/components/site/SystemPlate";
import { getRenderableBySlug, type Entry } from "@/lib/content/loader";
import type { ResearchOverview } from "@/lib/content/schemas";
import { isLive } from "@/lib/ds/live";
import { DDT_INTERFACES, RESEARCH_STATUSES } from "@/lib/ds/taxonomy";
import { PageTop, RESEARCH_HREF, ResearchStatusChip, STUDY_HREF, two } from "./shared";

export function OverviewView({ entry, data }: { entry: Entry<"programme">; data: ResearchOverview }) {
  const { roadmap, report, library, transparency } = data;
  const next = numberer();
  const study = getRenderableBySlug("programme", "nigerian-digital-disconnect-study")?.data;
  const linkFor = (href: string) => (isLive(href.split("#")[0]) ? href.replace(/^\/research\/#/, "#") : undefined);

  return (
    <>
      <Section aria-labelledby="research-title" className="ds-ruled !pt-8">
        <Wrap>
          <PageTop
            entry={entry}
            trail={[
              { name: "Home", path: "/" },
              { name: data.title, path: RESEARCH_HREF },
            ]}
          />
          <p className="ds-masthead">
            <TitleWithEmphasis>{`${data.title}.`}</TitleWithEmphasis>
          </p>
          <SectionIndex
            className="mb-14"
            items={[
              ...(study ? ([["study", "Flagship study"]] as [string, string][]) : []),
              ["programme", "Programme"],
              ["report", "Flagship report"],
              ["library", "Research library"],
              ["transparency", "Transparency"],
            ]}
          />
          <div className="ds-opening">
            <div>
              <Eyebrow>Connected Business Thinking</Eyebrow>
              <h1 id="research-title" className="ds-hero-title mt-6">
                {data.heading} <em>{data.emphasis}</em>
              </h1>
              <Lead className="mt-6">{data.description}</Lead>
              <div className="ds-row mt-8">
                {study ? (
                  <Button href={STUDY_HREF}>
                    Explore the flagship study <Arrow />
                  </Button>
                ) : null}
                <Button href="#transparency" variant="outline">
                  Our research standards
                </Button>
              </div>
              <Note className="mt-5">{data.note}</Note>
            </div>
            <SystemPlate
              state="open"
              labels={["SR / Fig. 01", "Observe / Listen / Investigate"]}
              caption="Conceptual illustration of research connections. Not a visualisation of collected data."
            />
          </div>
        </Wrap>
      </Section>

      {study?.kind === "study" ? (
        <Section aria-labelledby="study">
          <Wrap>
            <div className="grid gap-12 lg:grid-cols-2">
              <div>
                <SectionHeading id="study" number={next()} eyebrow={`Flagship research / ${study.id}`} title={`${study.title}.`} className="!mb-5" />
                <ResearchStatusChip>{RESEARCH_STATUSES[study.researchStatus]}</ResearchStatusChip>
                <p className="mt-6">{study.fullTitle}</p>
                <p className="mt-4">
                  {study.description} {study.intro}
                </p>
                <dl className="ds-fact-grid mt-8">
                  {study.facts.map((f) => (
                    <div key={f.name}>
                      <dt className="ds-meta">{f.name}</dt>
                      <dd>{f.text}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-6">
                  <ArrowLink href={STUDY_HREF}>
                    Explore the proposed study
                  </ArrowLink>
                </p>
              </div>
              <div className="ds-quiet self-start p-6 md:p-8">
                <Meta>Conceptual model / Eight interfaces</Meta>
                <h3 className="mb-5 mt-3">{study.model.title}</h3>
                <ol className="ds-interfaces">
                  {DDT_INTERFACES.map((name, n) => (
                    <li key={name}>
                      <span className="ds-meta">{two(n + 1)}</span>
                      {name}
                    </li>
                  ))}
                </ol>
                <Note className="mt-5">{study.model.note}</Note>
              </div>
            </div>
          </Wrap>
        </Section>
      ) : null}

      <Section tone="dark" aria-labelledby="programme">
        <Wrap>
          <SectionHeading id="programme" number={next()} eyebrow="Research programme" title={roadmap.title} lead={roadmap.lead} />
          <ol className="ds-cells" data-cols="4">
            {roadmap.items.map((r, i) => (
              <li key={r.step}>
                <Meta>Phase {two(i + 1)} / Proposed</Meta>
                <p className="ds-figure-number !text-[var(--ds-brass)]">{r.step}</p>
                <h3 className="!text-[28px]">{r.name}</h3>
                <p>{r.text}</p>
              </li>
            ))}
          </ol>
          <Note className="mt-5">{roadmap.note}</Note>
        </Wrap>
      </Section>

      <Section aria-labelledby="report">
        <Wrap>
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <figure className="m-0 max-w-[420px]">
              <div className="ds-dark ds-report-cover">
                <Meta>Savvy Research / Flagship report</Meta>
                <p className="ds-report-title">{report.title}</p>
                <p>{report.cover}</p>
                <FieldBand />
                <Meta>Proposed edition · Cover concept</Meta>
              </div>
              <figcaption className="ds-note mt-3">Proposed cover design. No report published.</figcaption>
            </figure>
            <div>
              <SectionHeading id="report" number={next()} eyebrow="Proposed annual flagship report" title={report.title} className="!mb-5" />
              <ResearchStatusChip>{report.edition} · Proposed</ResearchStatusChip>
              <div className="ds-stack mt-6 max-w-[44rem]">
                {report.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <Accordion summary={report.structureTitle} className="mt-6">
                <p>{report.structure}</p>
              </Accordion>
            </div>
          </div>
        </Wrap>
      </Section>

      <Section aria-labelledby="library" className="border-t border-[var(--ds-hairline)]">
        <Wrap>
          <SectionHeading id="library" number={next()} eyebrow="Research library" title={library.title} lead={library.lead} />
          <ul className="m-0 list-none p-0">
            {library.items.map((item) => {
              const href = linkFor(item.href);
              return (
                <li key={item.code} className="ds-library-row">
                  <div className="ds-dark ds-thumb">
                    <FieldBand />
                    <Meta>{item.code}</Meta>
                  </div>
                  <div>
                    <Meta>
                      {item.format} / {item.status}
                    </Meta>
                    <h3 className="mt-2 !text-[26px]">{item.name}</h3>
                    <p className="mt-2">{item.text}</p>
                  </div>
                  {href ? (
                    <ArrowLink href={href} about={item.name}>View outline</ArrowLink>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </Wrap>
      </Section>

      <Section tone="quiet" aria-labelledby="transparency">
        <Wrap>
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading id="transparency" number={next()} eyebrow="Research transparency" title={transparency.title} className="!mb-6" />
              <div className="ds-stack max-w-[44rem]">
                {transparency.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              {isLive("/editorial-policy/") ? (
                <p className="mt-6">
                  <ArrowLink href="/editorial-policy/">
                    Read the Editorial Policy
                  </ArrowLink>
                </p>
              ) : null}
            </div>
            <div>
              {transparency.items.map((t, i) => (
                <Accordion key={t.name} summary={t.name} defaultOpen={i === 0}>
                  <p>{t.text}</p>
                </Accordion>
              ))}
            </div>
          </div>
        </Wrap>
      </Section>
    </>
  );
}
