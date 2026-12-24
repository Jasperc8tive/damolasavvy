/**
 * Savvy Advisory (Board 10.20.16, decision D11). Copy:
 * content/advisory/advisory.mdx, behind the same publication gate as
 * everything else. No prices, results, testimonials or guarantees.
 *
 * The form is built in only when email delivery is configured
 * (RESEND_API_KEY) and the Privacy notice describes it (its "Advisory
 * enquiries" section, waiting in content/pending). Until both are true the
 * page offers the email address instead.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EnquiryForm } from "@/components/advisory/EnquiryForm";
import { Suitability } from "@/components/advisory/Suitability";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import { Button } from "@/components/ds/Button";
import { Accordion } from "@/components/ds/Feedback";
import { Section, Wrap } from "@/components/ds/Layout";
import { Alert, Lead, Meta, Note } from "@/components/ds/Text";
import { JsonLd } from "@/components/seo/JsonLd";
import { SectionHeading, numberer } from "@/components/site/Blocks";
import { Arrow, Eyebrow } from "@/components/site/Editorial";
import { SITE } from "@/lib/constants";
import { getRenderableBySlug } from "@/lib/content/loader";
import { isLive } from "@/lib/ds/live";
import { PUBLICATION_STATUSES } from "@/lib/ds/taxonomy";
import { breadcrumbLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

const entryOrNone = () => getRenderableBySlug("advisory", "advisory");

export function generateMetadata(): Metadata {
  const entry = entryOrNone();
  if (!entry) return { robots: { index: false, follow: false } };
  const { title, description } = entry.data;
  return pageMetadata({ title, description, path: entry.href, noindex: !entry.isPublic });
}

export default function AdvisoryPage() {
  const entry = entryOrNone();
  if (!entry) notFound();
  const { data } = entry;
  const { hero, pathways, process: steps, fit, enquiry, questions } = data;
  const trail = [
    { name: "Home", path: "/" },
    { name: data.title, path: entry.href },
  ];
  const next = numberer();
  const privacy = getRenderableBySlug("pages", "privacy");
  const canSend = Boolean(process.env.RESEND_API_KEY && privacy?.body.includes("## Advisory enquiries"));

  return (
    <>
      {entry.isPublic ? <JsonLd data={breadcrumbLd(trail)} /> : null}
      <Section aria-labelledby="advisory-title" className="ds-ruled !pt-8">
        <Wrap>
          <Breadcrumbs trail={trail} />
          {!entry.isPublic ? (
            <Alert title="Not published" className="mb-8">
              Status: {PUBLICATION_STATUSES[data.status]}. This page is visible only on a local development server.
            </Alert>
          ) : null}
          <div className="ds-opening">
            <div>
              <Eyebrow>Savvy Advisory / Professional practice</Eyebrow>
              <h1 id="advisory-title" className="ds-hero-title mt-6">
                {hero.heading} <em>{hero.emphasis}</em>
              </h1>
              <Lead className="mt-6">{data.description}</Lead>
              <div className="ds-row mt-8">
                <Button href="#enquiry">
                  Discuss your business <Arrow to="down" />
                </Button>
                <Button href="#fit" variant="outline">
                  Explore suitability
                </Button>
              </div>
              <Note className="mt-5">{hero.note}</Note>
            </div>
            <ol className="ds-dark ds-connected">
              {hero.figure.map((name, i) => (
                <li key={name}>
                  <span className="ds-meta" aria-hidden="true">
                    0{i + 1}
                  </span>
                  <span className="ds-question">{name}</span>
                </li>
              ))}
            </ol>
          </div>
        </Wrap>
      </Section>

      <Section aria-labelledby="pathways">
        <Wrap>
          <SectionHeading id="pathways" number={next()} eyebrow="Engagement architecture" title={pathways.title} lead={pathways.lead} />
          <Steps items={pathways.items} columns="3" ordered={false} />
        </Wrap>
      </Section>

      <Section tone="dark" aria-labelledby="process">
        <Wrap>
          <SectionHeading id="process" number={next()} eyebrow="Collaboration process" title={steps.title} lead={steps.lead} />
          <Steps items={steps.items} columns="2" />
        </Wrap>
      </Section>

      <Section aria-labelledby="fit">
        <Wrap>
          <div className="grid items-start gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading id="fit" number={next()} eyebrow="Mutual suitability" title={fit.title} lead={fit.lead} className="!mb-8" />
              <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
                {fit.conditions.map((c) => (
                  <li key={c} className="ds-quiet p-4">
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <Suitability data={fit.reflection} />
          </div>
        </Wrap>
      </Section>

      <Section aria-labelledby="enquiry" className="border-t border-[var(--ds-hairline)]">
        <Wrap>
          <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div>
              <SectionHeading id="enquiry" number={next()} eyebrow="Strategic enquiry" title={enquiry.title} lead={enquiry.lead} className="!mb-6" />
              <p className="ds-alert">{enquiry.notice}</p>
              <h3 className="mt-8 !text-[26px]">{enquiry.prepareTitle}</h3>
              <p className="mt-2">{enquiry.prepare}</p>
            </div>
            {canSend ? (
              <EnquiryForm email={SITE.email} privacyHref={isLive("/privacy/") ? "/privacy/" : undefined} />
            ) : (
              <div className="ds-panel ds-stack md:!p-8">
                <h3 className="!text-[28px]">Send your enquiry by email.</h3>
                <p>
                  Include your name, your business name, what should become clearer or work better, and what you have
                  tried.
                </p>
                <p className="text-[20px]">
                  <a href={`mailto:${SITE.email}?subject=${encodeURIComponent("Savvy Advisory enquiry")}`} className="ds-action-link">
                    {SITE.email}
                  </a>
                </p>
              </div>
            )}
          </div>
        </Wrap>
      </Section>

      <Section tone="quiet" aria-labelledby="questions">
        <Wrap>
          <div className="grid items-start gap-10 lg:grid-cols-2">
            <SectionHeading id="questions" number={next()} eyebrow="Common questions" title={questions.title} className="!mb-0" />
            <div>
              {questions.items.map((q) => (
                <Accordion key={q.name} summary={q.name}>
                  <p>{q.text}</p>
                </Accordion>
              ))}
            </div>
          </div>
        </Wrap>
      </Section>
    </>
  );
}

/** Numbered when the items follow one another; pathways are alternatives. */
function Steps({
  items,
  columns,
  ordered = true,
}: {
  items: { step: string; name: string; text: string }[];
  columns: "2" | "3";
  ordered?: boolean;
}) {
  return (
    <ol className={`m-0 list-none p-0 ${columns === "3" ? "ds-thirds" : "ds-pair"}`}>
      {items.map((s, i) => (
        <li key={s.step} className="border-t border-[var(--ds-border)] pb-4 pt-5">
          <Meta>
            {ordered ? `0${i + 1} / ` : ""}
            {s.step}
          </Meta>
          <h3 className="mt-3 !text-[28px]">{s.name}</h3>
          <p className="mt-3">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
