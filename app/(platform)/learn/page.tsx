/**
 * Learn. Layout and copy: Damola's website source package (Board 10.20.05).
 * The six subjects are not links until their series have something to read.
 */
import type { Metadata } from "next";
import { Button } from "@/components/ds/Button";
import { Section, Wrap } from "@/components/ds/Layout";
import { Meta } from "@/components/ds/Text";
import { TerritoryIcon } from "@/components/site/Artwork";
import { numberer } from "@/components/site/Blocks";
import { Arrow, ArrowLink, SplitHeading } from "@/components/site/Editorial";
import { ContinueExploring, HubCard, HubOpening } from "@/components/site/Hub";
import { getRenderableBySlug } from "@/lib/content/loader";
import { pageMetadata } from "@/lib/seo/metadata";

const LEAD =
  "A structured learning environment for business owners who want to understand customers, communicate value and make more intentional digital decisions.";

export const metadata: Metadata = pageMetadata({ title: "Learn", description: LEAD, path: "/learn/" });

const SUBJECTS = [
  ["People", "Customer motivations and behaviour."],
  ["Value", "Meaningful product and service outcomes."],
  ["Story", "Brand meaning and credible promises."],
  ["Content", "Communication with a defined purpose."],
  ["Search", "Customer language and discovery."],
  ["Experience", "Digital architecture and decision support."],
];

export default function LearnPage() {
  const theory = getRenderableBySlug("frameworks", "digital-disconnect");
  const method = getRenderableBySlug("frameworks", "connected-growth");
  const next = numberer();
  const path = [
    {
      meta: "01 / Foundations",
      title: "Understand people.",
      text: "Identify customer situations, motivations and information requirements.",
      href: "/start-here/",
      action: "Start here",
    },
    {
      meta: "02 / Connections",
      title: "Connect the disciplines.",
      text: "See how value, story, content, search and experience influence one another.",
      href: method?.href,
      action: "Explore the framework",
    },
    {
      meta: "03 / Application",
      title: "Build what matters.",
      text: "Use evidence to prioritise improvements and learn from outcomes.",
      href: "/apply/",
      action: "Put it into practice",
    },
  ];

  return (
    <>
      <HubOpening id="learn" title="Understand the" emphasis="connections." lead={LEAD}>
        <Button href="/start-here/">
          Start the learning path <Arrow />
        </Button>
        {method ? (
          <Button href={method.href} variant="outline">
            Explore the framework
          </Button>
        ) : null}
      </HubOpening>

      <Section aria-labelledby="path" className="ds-ruled">
        <Wrap>
          <SplitHeading
            id="path"
            eyebrow={`${next()} / Start here`}
            title="A pathway for deeper understanding."
            lead="Begin with the foundations, connect the disciplines, then apply the principles."
          />
          <ol className="ds-thirds m-0 list-none p-0">
            {path.map((s) => (
              <li key={s.title} className="ds-path-step">
                <Meta>{s.meta}</Meta>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                {s.href ? (
                  <ArrowLink href={s.href} about={s.title}>
                    {s.action}
                  </ArrowLink>
                ) : null}
              </li>
            ))}
          </ol>
        </Wrap>
      </Section>

      {theory && method ? (
        <Section aria-labelledby="frameworks" className="ds-ruled">
          <Wrap>
            <SplitHeading
              id="frameworks"
              eyebrow={`${next()} / Frameworks`}
              title="Two connected intellectual instruments."
              lead="A working explanation and a proposed methodology, both awaiting empirical evaluation."
            />
            <ul className="ds-pair m-0 list-none p-0">
              <li>
                <HubCard
                  motif="gap"
                  meta="Working theory"
                  title={`${theory.data.title}.`}
                  href={theory.href}
                  action="Explore the model"
                >
                  Investigate eight possible interfaces where business knowledge and digital decisions may become
                  misaligned.
                </HubCard>
              </li>
              <li>
                <HubCard
                  motif="layers"
                  meta="Proposed methodology"
                  title={`${method.data.title}.`}
                  href={method.href}
                  action="Explore the methodology"
                >
                  Connect people, value, story, content, search and experience through measurement and learning.
                </HubCard>
              </li>
            </ul>
          </Wrap>
        </Section>
      ) : null}

      <Section aria-labelledby="subjects" className="ds-ruled">
        <Wrap>
          <SplitHeading
            id="subjects"
            eyebrow={`${next()} / Knowledge territories`}
            title="Six subjects. One connected philosophy."
            lead="Explore the relationships between six responsibilities that often operate separately."
          />
          <ol className="ds-territories">
            {SUBJECTS.map(([name, text], i) => (
              <li key={name}>
                <Meta>0{i + 1}</Meta>
                <TerritoryIcon name={name} />
                <h3>{name}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          {method ? (
            <p className="mt-6">
              <ArrowLink href={`${method.href}#layers`}>See how the six connect</ArrowLink>
            </p>
          ) : null}
        </Wrap>
      </Section>

      <ContinueExploring
        eyebrow={`${next()} / Continue exploring`}
        title="Put understanding to work."
        lead="Use what you learn, or return to the questions behind it."
        items={[
          ["apply", "Find tools and strategic demonstrations."],
          ["think", "Explore the questions behind the methods."],
        ]}
      />
    </>
  );
}
