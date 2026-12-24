/**
 * Apply. Layout and copy: Damola's website source package (Board 10.20.05).
 * Selected work shows approved case studies only.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ds/Button";
import { Section, Wrap } from "@/components/ds/Layout";
import { Meta, Note } from "@/components/ds/Text";
import { WorkPlate } from "@/components/site/Artwork";
import { PathRows, numberer } from "@/components/site/Blocks";
import { Arrow, ArrowLink, SplitHeading } from "@/components/site/Editorial";
import { ContinueExploring, HubCard, HubOpening } from "@/components/site/Hub";
import { getRenderable, getRenderableBySlug, publicationBySlug } from "@/lib/content/loader";
import { liveRoutes } from "@/lib/ds/live";
import { NOTICING, toolHref } from "@/lib/ds/reading";
import { byShowcase, trimmed } from "@/lib/ds/showcase";
import { pageMetadata } from "@/lib/seo/metadata";

const LEAD =
  "Translate customer understanding into practical business decisions. Explore educational tools, strategic demonstrations and opportunities for professional collaboration.";

export const metadata: Metadata = pageMetadata({ title: "Apply", description: LEAD, path: "/apply/" });

export default function ApplyPage() {
  const live = liveRoutes();
  const [tool] = getRenderable("tools");
  const method = getRenderableBySlug("frameworks", "connected-growth");
  const work = byShowcase(getRenderable("work")).slice(0, 3);
  const guide = (slug: string) => getRenderableBySlug("resources", slug)?.href;
  const noticing = NOTICING.flatMap(({ saying, tool: name, essay }) => {
    const href = toolHref(name, live);
    const read = publicationBySlug(essay);
    return href && read ? [{ saying, name, href, read }] : [];
  });
  const next = numberer();

  return (
    <>
      <HubOpening id="apply" title="Build with" emphasis="intention." lead={LEAD}>
        {tool && method ? (
          <Button href="#tools">
            Explore practical tools <Arrow to="down" />
          </Button>
        ) : null}
        {work.length ? (
          <Button href="/work/" variant="outline">
            View selected work
          </Button>
        ) : null}
      </HubOpening>

      {noticing.length ? (
        <Section aria-labelledby="noticing" className="ds-ruled">
          <Wrap>
            <SplitHeading
              id="noticing"
              eyebrow={`${next()} / Where to begin`}
              title="Begin with what you are noticing."
              lead="You do not need every tool. Find the sentence closest to your situation and start there."
            />
            <PathRows
              rows={noticing.map(({ saying, name, href, read }) => ({
                key: saying,
                head: <h3 className="!text-[24px]">“{saying}”</h3>,
                body: (
                  <>
                    <p>
                      Start with: <Link href={href}>{name}</Link>
                    </p>
                    <p>
                      Then read: <Link href={read.href}>{read.data.title}</Link>
                    </p>
                  </>
                ),
              }))}
            />
            <Note className="mt-4">
              These are places to begin an investigation. The cause may be something else, such as price, supply or demand.
            </Note>
          </Wrap>
        </Section>
      ) : null}

      {tool && method ? (
        <Section aria-labelledby="tools" className="ds-ruled">
          <Wrap>
            <SplitHeading
              id="tools"
              eyebrow={`${next()} / Practical resources`}
              title="Start with a better question."
              lead="Educational resources to help you investigate your business before choosing a solution."
            />
            <ul className="ds-thirds m-0 list-none p-0">
              <li>
                <HubCard
                  motif="gap"
                  meta="Self-assessment"
                  title={tool.data.title}
                  href={tool.href}
                  action="Open the self-assessment"
                >
                  Reflect on the connections between eight strategic business interfaces.
                </HubCard>
              </li>
              <li>
                <HubCard
                  motif="overlap"
                  meta="Worksheet"
                  title="Customer Intelligence Canvas"
                  href={guide("customer-intelligence-canvas") ?? `${method.href}#tools`}
                  action={guide("customer-intelligence-canvas") ? "Open the worksheet" : "Go to the worksheets"}
                >
                  Organise what you know, what you assume and what you still need to investigate.
                </HubCard>
              </li>
              <li>
                <HubCard
                  motif="loop"
                  meta="Worksheet"
                  title="Customer Question–Content Matrix"
                  href={guide("customer-question-content-matrix") ?? `${method.href}#tools`}
                  action={guide("customer-question-content-matrix") ? "Open the worksheet" : "Go to the worksheets"}
                >
                  Connect recurring customer questions to useful content and website information.
                </HubCard>
              </li>
            </ul>
          </Wrap>
        </Section>
      ) : null}

      {work.length ? (
        <Section aria-labelledby="work" className="ds-ruled">
          <Wrap>
            <SplitHeading
              id="work"
              eyebrow={`${next()} / Selected work`}
              title="Professional thinking in context."
              lead="Selected projects across industries, framed around customer understanding, communication and digital experiences."
            />
            <ul className="ds-rows">
              {work.map((e) => (
                <li key={e.slug}>
                  {e.data.poster ? (
                    <span className="ds-frame" data-trim={trimmed(e.slug)}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={e.data.poster} width={1600} height={742} alt="" loading="lazy" />
                    </span>
                  ) : (
                    <WorkPlate slug={e.slug} />
                  )}
                  <div>
                    <Meta>{e.data.industry}</Meta>
                    <h3>{e.data.title}</h3>
                    <p>{e.data.role}</p>
                    <ArrowLink href={e.href} about={e.data.title}>
                      Explore project
                    </ArrowLink>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-6">
              <ArrowLink href="/work/">View all selected work</ArrowLink>
            </p>
          </Wrap>
        </Section>
      ) : null}

      {live.has("/advisory/") ? (
        <Section aria-labelledby="advisory" className="ds-ruled">
          <Wrap>
            <SplitHeading
              id="advisory"
              eyebrow={`${next()} / Strategic Advisory`}
              title="Let’s investigate what your business needs."
              lead="Begin with the commercial challenge, not a predetermined digital solution."
            />
            <article className="ds-band ds-dark">
              <Meta>Customer intelligence / Connected growth</Meta>
              <h3>Make the next decision a more informed one.</h3>
              <p>
                Customer research, positioning, search strategy, content and website architecture, connected where
                appropriate.
              </p>
              <ArrowLink href="/advisory/">Explore Savvy Advisory</ArrowLink>
            </article>
          </Wrap>
        </Section>
      ) : null}

      <ContinueExploring
        eyebrow={`${next()} / Continue exploring`}
        title="Keep learning as you build."
        lead="Practical application should lead to further investigation."
        items={[
          ["learn", "Return to the structured methodology."],
          ["think", "Explore new perspectives and research."],
        ]}
      />
    </>
  );
}
