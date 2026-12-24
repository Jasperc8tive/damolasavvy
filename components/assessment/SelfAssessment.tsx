"use client";

/**
 * Digital Alignment Self-Assessment, DS-T001 (Board 10.20.12). An educational
 * reflection: 16 prompts, descriptive results and no score (lib/assessment.ts).
 *
 * Answers live in this module's memory only. They survive moving between pages
 * of the site, are cleared by a reload or "Start over", and are never stored or
 * sent. The address shows the current step (#interface-3), never an answer, so
 * the browser's Back button moves through the steps.
 */
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ds/Button";
import { Dialog } from "@/components/ds/Dialog";
import { Accordion, Progress, Status } from "@/components/ds/Feedback";
import { SelectField } from "@/components/ds/Field";
import { Section, Wrap } from "@/components/ds/Layout";
import { Alert, Chip, Lead, Meta, Note } from "@/components/ds/Text";
import { Arrow, Eyebrow } from "@/components/site/Editorial";
import { SystemPlate, TitleWithEmphasis } from "@/components/site/SystemPlate";
import { coverage, priorities, profile, uncertain, type Answer, type ProfileRow } from "@/lib/assessment";
import type { Assessment } from "@/lib/content/schemas";
import { ALIGNMENT_RESPONSES, type AlignmentResponse } from "@/lib/ds/taxonomy";

const INTRO = -2;
const CONTEXT = -1;
const CHOICES = Object.keys(ALIGNMENT_RESPONSES) as AlignmentResponse[];
/** Short labels for the results profile (Board 10.20.12). */
const SHORT: Record<AlignmentResponse, string> = {
  aligned: "Consistent",
  partial: "Partial",
  gap: "Not in place",
  unknown: "Evidence needed",
  na: "Not applicable",
};

type Session = { answers: Answer[]; context: Record<string, string>; reached: number };
const empty = (prompts: number): Session => ({ answers: Array<Answer>(prompts).fill(null), context: {}, reached: CONTEXT });
let session: Session | null = null;

const two = (n: number) => String(n).padStart(2, "0");
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Links to live pages only. `work` maps a case study's slug to its page and client. */
export type AssessmentLinks = { theory?: string; framework?: string; work: Record<string, { href: string; client: string }> };

export function SelfAssessment({ data, links }: { data: Assessment; links: AssessmentLinks }) {
  const { interfaces } = data;
  const REVIEW = interfaces.length;
  const RESULTS = REVIEW + 1;
  const PROMPTS = interfaces.length * 2;

  const id = useId();
  const [state, setState] = useState<Session>(() => empty(PROMPTS));
  const [stage, setStage] = useState(INTRO);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const top = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const restartDialog = useRef<HTMLDialogElement>(null);
  const moved = useRef(false);
  const exported = useRef(false);

  const { answers, context } = state;
  const counts = coverage(answers);

  function update(next: Session) {
    session = next;
    setState(next);
  }

  const hashFor = useCallback(
    (n: number) =>
      n === INTRO ? "" : n === CONTEXT ? "#context" : n === REVIEW ? "#review" : n === RESULTS ? "#results" : `#interface-${n + 1}`,
    [REVIEW, RESULTS],
  );

  /** The step an address asks for, limited to steps this session has reached. */
  const stageFromAddress = useCallback(() => {
    const hash = window.location.hash;
    const current = session;
    if (!current) return INTRO;
    let wanted = INTRO;
    for (let n = CONTEXT; n <= RESULTS; n++) if (hashFor(n) === hash) wanted = n;
    if (wanted === RESULTS) return current.answers.every((a) => a !== null) ? RESULTS : INTRO;
    return wanted <= current.reached ? wanted : INTRO;
  }, [RESULTS, hashFor]);

  // Restore an earlier visit in this tab, and follow the Back button.
  useEffect(() => {
    if (session) setState(session);
    const first = stageFromAddress();
    setStage(first);
    if (first === INTRO && window.location.hash) window.history.replaceState(null, "", window.location.pathname);
    const onPop = () => {
      moved.current = true;
      setError("");
      setMessage("");
      setStage(stageFromAddress());
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [stageFromAddress]);

  // Ask before a reload or closed tab throws away answers that were not exported.
  useEffect(() => {
    if (!counts.answered) return;
    const warn = (e: BeforeUnloadEvent) => {
      if (!exported.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [counts.answered]);

  // Each step is a new screen: start at its top, with its heading announced.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    top.current?.scrollIntoView({ block: "start" });
    heading.current?.focus({ preventScroll: true });
  }, [stage]);

  function go(n: number) {
    moved.current = true;
    setError("");
    setMessage("");
    if (n > state.reached && n <= REVIEW) update({ ...state, reached: n });
    else if (!session) update(state);
    setStage(n);
    window.history.pushState(null, "", `${window.location.pathname}${hashFor(n)}`);
  }

  function answer(prompt: number, value: AlignmentResponse) {
    exported.current = false;
    setError("");
    update({ ...state, answers: answers.map((a, i) => (i === prompt ? value : a)) });
  }

  function nextFromInterface() {
    const missing = [stage * 2, stage * 2 + 1].find((i) => answers[i] === null);
    if (missing !== undefined) {
      setError("Choose a response for both prompts, including unsure or not applicable if appropriate.");
      document.getElementById(`${id}-q${missing}-${CHOICES[0]}`)?.focus();
      return;
    }
    go(stage + 1);
  }

  function restart() {
    restartDialog.current?.close();
    exported.current = false;
    update(empty(PROMPTS));
    go(INTRO);
  }

  function exportSummary() {
    const rows = profile(answers);
    const lines = [
      "DAMOLASAVVY — DIGITAL ALIGNMENT SELF-ASSESSMENT",
      "Educational reflection",
      "",
      "No numerical score. Self-reported, unvalidated, not a research-grade DDI or diagnosis.",
      "",
      "CONTEXT",
      ...data.context.fields.map((f) => `${f.label}: ${context[f.id] || "Not specified"}`),
      "",
      "RESPONSES AND NEXT STEPS",
      ...rows.flatMap((r) => {
        const p = interfaces[r.index];
        const investigate = r.category === "Reported gap" || r.category === "Partial practice" || r.answers.includes("unknown");
        return [
          `${p.name} — ${r.category}`,
          ...p.prompts.flatMap((q, i) => [q.text, `  ${label(r.answers[i])}`]),
          ...(investigate
            ? [`Consider: ${p.action}`, `Connected Growth Framework resource: ${p.tools.join(" / ")}`]
            : ["Review supporting evidence and scope."]),
          "",
        ];
      }),
    ];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "DamolaSavvy_Educational_Reflection.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    exported.current = true;
    setMessage("Summary export requested. Check your browser downloads.");
  }

  const about = (
    <Dialog triggerLabel="How it works" title={data.about.title}>
      <p>{data.about.text}</p>
    </Dialog>
  );

  const title = (text: string, large = false) => (
    <h1 ref={heading} tabIndex={-1} className={large ? "ds-hero-title mt-6 outline-none" : "mt-3 !text-[length:var(--ds-h2)] outline-none"}>
      {large ? <TitleWithEmphasis>{text}</TitleWithEmphasis> : text}
    </h1>
  );

  let screen: ReactNode;
  if (stage === INTRO) {
    screen = (
      <>
        <div className="ds-opening">
          <div>
            <Eyebrow>DS / Tool 001 · Strategic reflection</Eyebrow>
            {title(data.intro.heading, true)}
            <Lead className="mt-6">{data.description}</Lead>
            <div className="ds-row mt-8">
              <Button onClick={() => go(CONTEXT)}>
                {counts.answered ? "Continue self-assessment" : "Begin self-assessment"} <Arrow to="right" />
              </Button>
              {about}
            </div>
            <Note className="mt-5">{data.intro.facts}</Note>
            <noscript>
              <p className="ds-alert mt-5">This tool needs JavaScript, because your answers never leave your browser.</p>
            </noscript>
          </div>
          <SystemPlate
            state="broken"
            callout="INVESTIGATE THE GAP"
            labels={["DDT / Field tool", "Observe / Reflect / Connect"]}
            caption="The Broken Connection: a conceptual illustration of strategic misalignment."
          />
        </div>
        <ol className="ds-cells mt-14" data-cols="3">
          {data.intro.steps.map((s, i) => (
            <li key={s.step}>
              <Meta>
                {two(i + 1)} / {s.step}
              </Meta>
              <h2 className="!text-[26px]">{s.name}</h2>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <Alert title={data.intro.noticeTitle} className="mt-8">
          {data.intro.notice}
        </Alert>
      </>
    );
  } else if (stage === CONTEXT) {
    screen = (
      <>
        <Meta>00 / Optional context</Meta>
        {title(data.context.title)}
        <Lead className="mt-4">{data.context.lead}</Lead>
        <div className="ds-pair mt-8">
          {data.context.fields.map((f) => (
            <SelectField
              key={f.id}
              id={`${id}-${f.id}`}
              label={f.label}
              options={[{ value: "", label: "Not specified" }, ...f.options.map((o) => ({ value: o, label: o }))]}
              value={context[f.id] ?? ""}
              onChange={(e) => update({ ...state, context: { ...context, [f.id]: e.target.value } })}
            />
          ))}
        </div>
        <Alert title={data.context.noticeTitle} className="mt-8">
          {data.context.notice}
        </Alert>
        <Controls>
          <Button variant="outline" onClick={() => go(INTRO)}>
            Introduction
          </Button>
          <Button onClick={() => go(0)}>Start questions</Button>
        </Controls>
      </>
    );
  } else if (stage < REVIEW) {
    const p = interfaces[stage];
    const study = p.project ? links.work[p.project] : undefined;
    screen = (
      <>
        <Meta>
          Interface {two(stage + 1)} / {two(REVIEW)} · Reflection
        </Meta>
        {title(`${p.name}.`)}
        <Lead className="mt-4">{p.intro}</Lead>
        {p.prompts.map((q, j) => {
          const prompt = stage * 2 + j;
          return (
            <fieldset key={q.text} className="ds-fieldset mt-9" aria-describedby={`${id}-hint${prompt}`}>
              <legend className="!text-[17px]">
                {j + 1}. {q.text}
              </legend>
              <p id={`${id}-hint${prompt}`} className="ds-hint !mb-3 !mt-0">
                {q.hint}
              </p>
              <div className="ds-choices">
                {CHOICES.map((c) => (
                  <label key={c} className="ds-choice" htmlFor={`${id}-q${prompt}-${c}`}>
                    <input
                      id={`${id}-q${prompt}-${c}`}
                      type="radio"
                      name={`${id}-q${prompt}`}
                      value={c}
                      checked={answers[prompt] === c}
                      onChange={() => answer(prompt, c)}
                    />
                    <span>{ALIGNMENT_RESPONSES[c]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          );
        })}
        <Accordion key={p.name} className="mt-9" summary={p.project ? "See a real project" : "Why there is no example here"}>
          <div className="grid gap-3">
            <p>{p.example}</p>
            <p>
              <strong>In your business:</strong> {p.question}
            </p>
            {p.project ? (
              <Note>
                These examples come from published case studies. They claim no results, and they are not model answers.
              </Note>
            ) : null}
            {study ? (
              <p>
                <Link href={study.href}>
                  Read the case study<span className="sr-only">: {study.client}</span>
                </Link>
              </p>
            ) : null}
          </div>
        </Accordion>
        <div role="alert">{error ? <p className="ds-error">{error}</p> : null}</div>
        <Controls>
          <Button variant="outline" onClick={() => go(stage - 1)}>
            Previous
          </Button>
          <Button onClick={nextFromInterface}>{stage === REVIEW - 1 ? "Review responses" : "Next interface"}</Button>
        </Controls>
        <Note className="mt-4">Responses can be edited before or after viewing your reflection.</Note>
      </>
    );
  } else if (stage === REVIEW) {
    screen = (
      <>
        <Meta>{two(REVIEW + 1)} / Review</Meta>
        {title(data.review.title)}
        <Lead className="mt-4">{data.review.lead}</Lead>
        <ol className="m-0 mt-8 list-none p-0">
          {interfaces.map((p, i) => (
            <li
              key={p.name}
              className="flex items-center justify-between gap-4 border-t border-[var(--ds-border)] py-4 last:border-b"
            >
              <div className="min-w-0">
                <h2 className="!text-[22px]">{p.name}</h2>
                <p className="mt-1 text-[15px]">{`${label(answers[i * 2])} · ${label(answers[i * 2 + 1])}`}</p>
              </div>
              <Button variant="ghost" onClick={() => go(i)}>
                <span>
                  Edit <span className="sr-only">{p.name}</span>
                </span>
              </Button>
            </li>
          ))}
        </ol>
        <Alert title={`${counts.answered} of ${counts.total} prompts answered.`} className="mt-8">
          {data.review.notice}
        </Alert>
        <div role="alert">{error ? <p className="ds-error">{error}</p> : null}</div>
        <Controls>
          <Button variant="outline" onClick={() => go(REVIEW - 1)}>
            Previous
          </Button>
          <Button
            onClick={() =>
              counts.unanswered ? setError("Please complete all prompts before viewing results.") : go(RESULTS)
            }
          >
            View my reflection
          </Button>
        </Controls>
      </>
    );
  }

  const working = stage !== INTRO && stage !== RESULTS;
  const progress = (
    <>
      <Meta>Your reflection journey</Meta>
      <p className="ds-question mt-2">Eight connections.</p>
      <Progress
        className="mt-4"
        label="Questions answered"
        value={counts.answered}
        max={counts.total}
        valueText={`${counts.answered} of ${counts.total} prompts answered`}
      />
      <Note className="mt-2">
        {counts.answered} of {counts.total} responses recorded
      </Note>
    </>
  );

  return (
    <div ref={top}>
      <Section aria-label="Self-assessment" className={stage === INTRO ? "!pt-0" : "!pt-4"}>
        <Wrap>
          {stage !== INTRO ? (
            <div className="ds-row mb-8 justify-end">
              {about}
              <Button variant="ghost" aria-haspopup="dialog" onClick={() => restartDialog.current?.showModal()}>
                Start over
              </Button>
            </div>
          ) : null}
          {working ? (
            <div className="grid gap-10 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-14">
              <aside aria-label="Progress" className="lg:border-r lg:border-[var(--ds-border)] lg:pr-8">
                {progress}
                <nav aria-label="Assessment steps" className="mt-5 hidden lg:block">
                  <ol className="m-0 list-none p-0">
                    {[CONTEXT, ...interfaces.map((_, i) => i), REVIEW].map((n) => {
                      const name = n === CONTEXT ? "Business context" : n === REVIEW ? "Review responses" : interfaces[n].name;
                      const done = n >= 0 && n < REVIEW && answers[n * 2] !== null && answers[n * 2 + 1] !== null;
                      return (
                        <li key={name}>
                          <button
                            type="button"
                            className="ds-step"
                            aria-current={stage === n ? "step" : undefined}
                            disabled={n > state.reached}
                            onClick={() => go(n)}
                          >
                            <span className="ds-meta">{two(n + 1)}</span>
                            <span className="flex-1">{name}</span>
                            {done ? (
                              <span>
                                <span aria-hidden="true">✓</span>
                                <span className="sr-only">answered</span>
                              </span>
                            ) : null}
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </nav>
                <Note className="mt-4">Unsure is a valid response. Avoid sharing confidential details.</Note>
              </aside>
              <div className="min-w-0 max-w-[52rem]">{screen}</div>
            </div>
          ) : stage === RESULTS ? (
            <ResultsView
              data={data}
              links={links}
              answers={answers}
              context={context}
              title={title(data.results.title, true)}
              message={message}
              onExport={exportSummary}
              onEdit={() => go(REVIEW)}
              onRestart={() => restartDialog.current?.showModal()}
            />
          ) : (
            screen
          )}
        </Wrap>
      </Section>
      <dialog
        ref={restartDialog}
        className="ds-dialog"
        aria-labelledby={`${id}-restart`}
        onClick={(e) => {
          if (e.target === restartDialog.current) restartDialog.current?.close();
        }}
      >
        <div className="ds-stack">
          <h2 id={`${id}-restart`} className="!text-[28px]">
            Start over?
          </h2>
          <p>
            This clears all responses and business context from this session. Export your results first if you want to
            retain them.
          </p>
          <div className="ds-row">
            <Button onClick={restart}>Clear and restart</Button>
            <Button variant="outline" onClick={() => restartDialog.current?.close()}>
              Cancel
            </Button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

function Controls({ children }: { children: ReactNode }) {
  return <div className="ds-between mt-9 border-t border-[var(--ds-border)] pt-6">{children}</div>;
}

const label = (a: Answer) => (a === null ? "Unanswered" : ALIGNMENT_RESPONSES[a]);

function ResultsView({
  data,
  links,
  answers,
  context,
  title,
  message,
  onExport,
  onEdit,
  onRestart,
}: {
  data: Assessment;
  links: AssessmentLinks;
  answers: Answer[];
  context: Record<string, string>;
  title: ReactNode;
  message: string;
  onExport: () => void;
  onEdit: () => void;
  onRestart: () => void;
}) {
  const { results, interfaces } = data;
  const counts = coverage(answers);
  const rows = profile(answers);
  const first = priorities(rows);
  const unsure = uncertain(rows);
  const given = data.context.fields.map((f) => context[f.id]).filter(Boolean);
  const toolsHref = links.framework ? `${links.framework}#tools` : undefined;

  return (
    <>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <Meta>Your educational reflection</Meta>
          {title}
          <Lead className="mt-6">{results.lead}</Lead>
          <div className="ds-row mt-8">
            <Button onClick={onExport}>Export summary</Button>
            <Button variant="outline" onClick={onEdit}>
              Review / edit responses
            </Button>
          </div>
          <p role="status" className="ds-note mt-3 min-h-[1.6em]">
            {message}
          </p>
          <Note>Context: {given.length ? given.join(" · ") : "Not specified"}</Note>
        </div>
        <aside aria-label="Reflection overview" className="ds-panel ds-dark">
          <Meta>Reflection overview</Meta>
          <dl className="m-0 mt-4 grid gap-4">
            <Count term="Prompts answered">{`${counts.answered} of ${counts.total}`}</Count>
            <Count term="Interfaces with reported gaps or partial practices">{`${first.length} of ${rows.length}`}</Count>
            <Count term="Applicable prompts you had evidence to answer">{`${counts.supported} of ${counts.applicable}`}</Count>
          </dl>
          <p className="mt-5 text-[14px]">
            {plural(unsure.length, "interface includes", "interfaces include")} insufficient evidence.{" "}
            {plural(counts.notApplicable, "response")} marked not applicable. Categories may overlap.
          </p>
          <Meta className="mt-5 border-t border-[var(--ds-border)] pt-4">No numerical score generated</Meta>
        </aside>
      </div>

      <Alert title={results.boundariesTitle} className="mt-10">
        {results.boundaries}
      </Alert>

      <ResultSection eyebrow="Descriptive profile" title={results.profile.title} lead={results.profile.text}>
        <ol className="m-0 list-none p-0">
          {rows.map((r) => (
            <li key={r.index} className="ds-profile-row">
              <strong>{interfaces[r.index].name}</strong>
              {r.answers.map((a, i) =>
                a === null ? (
                  <span key={i}>Q{i + 1}: Unanswered</span>
                ) : (
                  <Status key={i} status={a} className="!m-0">
                    Q{i + 1}: {SHORT[a]}
                  </Status>
                ),
              )}
              <span>
                <Chip>{r.category}</Chip>
              </span>
            </li>
          ))}
        </ol>
      </ResultSection>

      <ResultSection eyebrow="Practical reflection" title={results.priorities.title} lead={results.priorities.text}>
        {first.length ? (
          <ol className="ds-pair m-0 list-none p-0">
            {first.map((r) => (
              <li key={r.index} className="ds-panel grid content-start gap-3">
                <Meta>
                  {r.category} / {interfaces[r.index].operations.join(" / ")}
                </Meta>
                <h3 className="!text-[26px]">{interfaces[r.index].name}</h3>
                <p className="!mt-0">{interfaces[r.index].action}</p>
                {r.answers.includes("unknown") ? (
                  <p className="!mt-0">
                    <strong>Also:</strong> investigate the response marked insufficient evidence.
                  </p>
                ) : null}
                <Resource row={r} data={data} href={toolsHref} />
              </li>
            ))}
          </ol>
        ) : (
          <p>{results.priorities.none}</p>
        )}
      </ResultSection>

      <ResultSection eyebrow="Evidence to gather" title={results.uncertainty.title}>
        {unsure.length ? (
          <ol className="m-0 list-none p-0">
            {unsure.map((r) => (
              <li key={r.index} className="ds-between border-t border-[var(--ds-border)] py-4 last:border-b">
                <div className="max-w-[46rem]">
                  <h3 className="!text-[22px]">{interfaces[r.index].name}</h3>
                  <p className="mt-1">{interfaces[r.index].action}</p>
                </div>
                <Chip>Evidence needed</Chip>
              </li>
            ))}
          </ol>
        ) : (
          <p>{results.uncertainty.none}</p>
        )}
        <Note className="mt-4">{results.uncertainty.note}</Note>
      </ResultSection>

      <ResultSection eyebrow="Continue learning" title={results.next.title}>
        <ul className="ds-pair m-0 list-none p-0">
          {(
            [
              ["Digital Disconnect Theory", results.next.theory, links.theory, "Explore the theory"],
              ["Connected Growth Framework", results.next.framework, links.framework, "Explore the methodology"],
            ] as const
          ).map(([name, text, href, action]) => (
            <li key={name} className="ds-panel grid content-start gap-3">
              <h3 className="!text-[26px]">{name}</h3>
              <p className="!mt-0">{text}</p>
              {href ? (
                <p className="!mt-0">
                  <Link href={href} className="ds-action-link">
                    {action}
                  </Link>
                </p>
              ) : null}
            </li>
          ))}
        </ul>
        <div className="ds-row mt-8">
          <Button onClick={onExport}>Export summary</Button>
          <Button variant="outline" aria-haspopup="dialog" onClick={onRestart}>
            Start a new reflection
          </Button>
        </div>
      </ResultSection>
    </>
  );
}

function Count({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-5 border-t border-[var(--ds-border)] pt-3">
      <dt>{term}</dt>
      <dd className="ds-question m-0 whitespace-nowrap">{children}</dd>
    </div>
  );
}

function Resource({ row, data, href }: { row: ProfileRow; data: Assessment; href?: string }) {
  return (
    <div className="border-t border-[var(--ds-border)] pt-3">
      <p className="text-[14px] font-bold">Suggested Connected Growth Framework resource</p>
      <p className="!mt-1">{data.interfaces[row.index].tools.join(" / ")}</p>
      {href ? (
        <p className="!mt-0">
          <Link href={href} className="ds-action-link">
            Open the worksheets
            <span className="sr-only"> for {data.interfaces[row.index].name}</span>
          </Link>
        </p>
      ) : null}
    </div>
  );
}

function ResultSection({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="mt-20">
      <div className="mb-8 grid max-w-[46rem] gap-3">
        <Meta>{eyebrow}</Meta>
        <h2 id={id}>{title}</h2>
        {lead ? <p className="!mt-0">{lead}</p> : null}
      </div>
      {children}
    </section>
  );
}
