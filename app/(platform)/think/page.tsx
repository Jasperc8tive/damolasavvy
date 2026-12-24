/**
 * Think. Layout and copy: Damola's website source package (Board 10.20.05).
 * The package's planned publications are left out until they exist (D9), so
 * the opening mentions perspectives only once an essay is public.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ds/Button";
import { Cover } from "@/components/ds/Cover";
import { Section, Wrap } from "@/components/ds/Layout";
import { Meta } from "@/components/ds/Text";
import { PathRows, numberer } from "@/components/site/Blocks";
import { Arrow, ArrowLink, SplitHeading } from "@/components/site/Editorial";
import { ContinueExploring, HubCard, HubOpening } from "@/components/site/Hub";
import { byNewest, getRenderable, getRenderableBySlug, publicationBySlug } from "@/lib/content/loader";
import { liveRoutes } from "@/lib/ds/live";
import { OPEN_QUESTIONS } from "@/lib/ds/reading";
import { RESEARCH_STATUSES } from "@/lib/ds/taxonomy";
import { pageMetadata } from "@/lib/seo/metadata";

const lead = (essays: boolean) =>
  `Explore ${essays ? "original perspectives, questions" : "questions"} and developing research about people, brands and the thinking behind business growth.`;

export function generateMetadata(): Metadata {
  return pageMetadata({ title: "Think", description: lead(getRenderable("perspectives").length > 0), path: "/think/" });
}

export default function ThinkPage() {
  const live = liveRoutes();
  const [featured, ...more] = getRenderable("perspectives").sort(byNewest);
  const theory = getRenderableBySlug("frameworks", "digital-disconnect");
  const study = getRenderableBySlug("programme", "nigerian-digital-disconnect-study");
  const research = live.has("/research/");
  const questions = OPEN_QUESTIONS.flatMap(({ question, piece }) => {
    const entry = publicationBySlug(piece);
    return entry ? [{ question, entry }] : [];
  });
  const next = numberer();

  return (
    <>
      <HubOpening id="think" title="Ideas worth" emphasis="thinking about." lead={lead(Boolean(featured))}>
        {featured ? (
          <Button href="/perspectives/">
            Explore perspectives <Arrow />
          </Button>
        ) : theory ? (
          <Button href={theory.href}>
            Explore the theory <Arrow />
          </Button>
        ) : null}
        {research ? (
          <Button href="/research/" variant="outline">
            Discover research
          </Button>
        ) : null}
      </HubOpening>

      {featured ? (
        <Section aria-labelledby="featured" className="ds-ruled">
          <Wrap>
            <SplitHeading
              id="featured"
              eyebrow={`${next()} / The Savvy Perspective`}
              title="The featured perspective."
              lead="A starting point for reconsidering how business decisions are made."
            />
            <HubCard
              wide
              motif="field"
              art={featured.data.cover ? <Cover motif={featured.data.cover} /> : undefined}
              meta={`${featured.data.format} / ${featured.data.evidence}`}
              title={featured.data.title}
              href={featured.href}
              action="Read the perspective"
            >
              {featured.data.description}
            </HubCard>
          </Wrap>
        </Section>
      ) : null}

      {theory ? (
        <Section aria-labelledby="explore" className="ds-ruled">
          <Wrap>
            <SplitHeading id="explore" eyebrow={`${next()} / Editorial discovery`} title="Explore the thinking." />
            {more.length ? (
              <ul className="ds-thirds m-0 mb-6 list-none p-0">
                {more.slice(0, 3).map((e) => (
                  <li key={e.slug}>
                    <HubCard
                      motif="overlap"
                      meta={`${e.data.format} / ${e.data.evidence}`}
                      title={e.data.title}
                      href={e.href}
                      action="Read the perspective"
                    >
                      {e.data.description}
                    </HubCard>
                  </li>
                ))}
              </ul>
            ) : null}
            <HubCard
              wide
              motif="gap"
              meta="Integration / Working concept"
              title="The Digital Disconnect"
              href={theory.href}
              action="Explore the theory"
            >
              Investigating possible gaps between customer understanding and digital execution.
            </HubCard>
          </Wrap>
        </Section>
      ) : null}

      {questions.length ? (
        <Section aria-labelledby="questions" className="ds-ruled">
          <Wrap>
            <SplitHeading
              id="questions"
              eyebrow={`${next()} / Open questions`}
              title="Questions I have not answered yet."
              lead="Good thinking should show where it runs out. These are the questions I am still working on, and the piece where each one begins."
            />
            <PathRows
              rows={questions.map(({ question, entry }) => ({
                key: entry.slug,
                head: <h3 className="!text-[24px]">{question}</h3>,
                body: (
                  <p>
                    Begins in: <Link href={entry.href}>{entry.data.title}</Link>
                  </p>
                ),
              }))}
            />
            <p className="mb-4 mt-6">
              If you have evidence on any of these, from research or from your own business, I would like to hear about it.
            </p>
            <ArrowLink href="/contact/">Contact</ArrowLink>
          </Wrap>
        </Section>
      ) : null}

      {study && study.data.kind === "study" ? (
        <Section aria-labelledby="research" className="ds-ruled">
          <Wrap>
            <SplitHeading
              id="research"
              eyebrow={`${next()} / Savvy Research`}
              title="Understanding business from within."
              lead="A Nigerian-first research initiative, with an ambition to contribute useful evidence to African business."
            />
            <article className="ds-band ds-dark">
              <Meta>
                {study.data.id} / {RESEARCH_STATUSES[study.data.researchStatus]}
              </Meta>
              <h3>{study.data.title}.</h3>
              <p>
                Exploring whether strategic alignment contributes explanatory value beyond individual digital
                capabilities.
              </p>
              <ArrowLink href={study.href} about={study.data.title}>
                Read about the study
              </ArrowLink>
            </article>
          </Wrap>
        </Section>
      ) : null}

      <ContinueExploring
        eyebrow={`${next()} / Continue exploring`}
        title="Turn curiosity into understanding."
        lead="Choose the next pathway that matches your purpose."
        items={[
          ["learn", "Explore principles and structured methods."],
          ["apply", "Translate understanding into practical decisions."],
        ]}
      />
    </>
  );
}
