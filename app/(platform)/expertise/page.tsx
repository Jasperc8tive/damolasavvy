/**
 * Expertise (decision D18). The four capabilities are worded by the master
 * redesign directive; the projects under each come from the case studies' own
 * recorded scope; the way of working is the approved Advisory copy
 * (content/advisory/). Nothing is claimed that those sources do not say.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead } from "@/components/ds/Text";
import { JsonLd } from "@/components/seo/JsonLd";
import { Cta } from "@/components/site/Editorial";
import { getRenderable, getRenderableBySlug } from "@/lib/content/loader";
import { CAPABILITIES, projectsFor } from "@/lib/ds/capabilities";
import { byShowcase } from "@/lib/ds/showcase";
import { breadcrumbLd, servicesLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

const DESCRIPTION =
  "Website architecture, brand and strategic thinking, search and digital growth, and consumer and conversion intelligence, connected in one practice.";

export const metadata: Metadata = pageMetadata({ title: "Expertise", description: DESCRIPTION, path: "/expertise/" });

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Expertise", path: "/expertise/" },
];

export default function ExpertisePage() {
  const work = byShowcase(getRenderable("work"));
  const advisory = getRenderableBySlug("advisory", "advisory");
  const process = advisory?.data.process;

  return (
    <>
      <JsonLd data={[breadcrumbLd(TRAIL), servicesLd(CAPABILITIES)]} />
      <Section aria-labelledby="expertise-title" className="ds-page-open">
        <Wrap>
          <Breadcrumbs trail={TRAIL} />
          <h1 id="expertise-title">Where strategy meets execution.</h1>
          <Lead>Four disciplines, practised as one. Each is shown with the projects that called for it.</Lead>
        </Wrap>
      </Section>

      <Section aria-label="Capabilities" className="ds-expertise">
        <Wrap>
          {CAPABILITIES.map((c, i) => (
            <section key={c.id} id={c.id} aria-labelledby={`${c.id}-title`}>
              <span aria-hidden="true">0{i + 1}</span>
              <div>
                <h2 id={`${c.id}-title`}>{c.name}</h2>
                <p>{c.text}</p>
              </div>
              <ul aria-label={`Projects that used ${c.name}`}>
                {projectsFor(c, work).map(({ entry, terms }) => (
                  <li key={entry.slug}>
                    <Link href={entry.href}>{entry.data.title}</Link>
                    <span>{terms.join(", ")}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </Wrap>
      </Section>

      {process ? (
        <Section tone="dark" aria-labelledby="process">
          <Wrap>
            <div className="ds-split-head">
              <h2 id="process">{process.title}</h2>
              <p>{process.lead}</p>
            </div>
            <ol className="ds-columns">
              {process.items.map((p) => (
                <li key={p.step}>
                  <p className="ds-meta">{p.step}</p>
                  <h3>{p.name}</h3>
                  <p>{p.text}</p>
                </li>
              ))}
            </ol>
          </Wrap>
        </Section>
      ) : null}

      <Section aria-labelledby="conversation">
        <Wrap>
          <div className="ds-opening">
            <h2 id="conversation">Good work begins with a good conversation.</h2>
            <div className="grid gap-6">
              <p className="ds-lead">
                If you are building something meaningful and want to connect strategy, design and technology more
                effectively, I would like to hear about it.
              </p>
              <Cta href={advisory ? "/advisory/#enquiry" : "/contact/"}>Start a conversation</Cta>
            </div>
          </div>
        </Wrap>
      </Section>
    </>
  );
}
