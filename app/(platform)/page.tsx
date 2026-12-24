/**
 * Homepage. Client work leads (decisions D14 and D16): a silk curtain parts
 * on five client websites and closes on a client's own words. Then how we can
 * work together, the person, and the ideas and research. Services copy comes from content/advisory/, the
 * testimonial from its case study (consent: D5). Sections without approved,
 * live content are omitted, and every link goes to a live page (D9).
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ds/Button";
import { Section, Wrap } from "@/components/ds/Layout";
import { ArrowLink, Portrait } from "@/components/site/Editorial";
import { LegacyHashRedirect } from "@/components/site/LegacyHashRedirect";
import { SilkPanel } from "@/components/site/SilkPanel";
import { Theatre } from "@/components/site/Theatre";
import { getRenderable, getRenderableBySlug } from "@/lib/content/loader";
import { liveRoutes } from "@/lib/ds/live";
import { FEATURED } from "@/lib/ds/showcase";
import { BRAND } from "@/lib/ds/taxonomy";
import { pageMetadata } from "@/lib/seo/metadata";
import "@/styles/ds/home.css";

const DESCRIPTION =
  "Damola Savvy plans, designs and builds brands and websites for established businesses in luxury retail, interiors, wellness and the arts.";

export const metadata: Metadata = {
  ...pageMetadata({ title: BRAND.designation, description: DESCRIPTION, path: "/" }),
  title: { absolute: `${BRAND.name} · ${BRAND.designation}` },
};

/** Whose words the silk closes on. */
const TESTIMONIAL_FROM = "skirttique";

export default function HomePage() {
  const live = liveRoutes();
  const work = getRenderable("work");
  const films = FEATURED.flatMap((slug) => {
    const entry = work.find((e) => e.slug === slug);
    if (!entry?.data.video || !entry.data.poster) return [];
    const { title, industry, video, poster } = entry.data;
    const base = video.replace(/-desktop\.mp4$/, "");
    return [{ slug, title, href: entry.href, industry, wide: `${base}-desktop`, tall: `${base}-phone`, widePoster: poster, tallPoster: `${base}-phone.webp` }];
  });
  const spoken = work.find((e) => e.slug === TESTIMONIAL_FROM && e.data.testimonial);
  const words = spoken?.data.testimonial;
  const advisory = getRenderableBySlug("advisory", "advisory");
  const enquire = advisory ? advisory.href : "/contact/";
  const [essay] = getRenderable("perspectives").sort((a, b) =>
    (b.data.publishedAt ?? "").localeCompare(a.data.publishedAt ?? ""),
  );

  const ideas = [
    essay && { title: essay.data.title, status: essay.data.format, text: essay.data.description, href: essay.href },
    {
      title: "The Digital Disconnect Theory",
      status: "Working theory, empirical validation pending",
      text: "A proposed explanation of how important relationships within digital business strategy may become disconnected.",
      href: "/research/digital-disconnect/",
    },
    {
      title: "The Connected Growth Framework",
      status: "Proposed methodology, practical evaluation pending",
      text: "A customer-centred methodology connecting people, value, story, content, search and experience.",
      href: "/frameworks/connected-growth/",
    },
    {
      title: "Savvy Research",
      status: "Proposed study, original findings not yet established",
      text: "Investigating how Nigerian and African businesses understand customers, use digital capabilities and connect strategic decisions.",
      href: "/research/",
    },
  ].filter((idea) => idea && live.has(idea.href.startsWith("/perspectives/") ? "/perspectives/" : idea.href)) as {
    title: string;
    status: string;
    text: string;
    href: string;
  }[];

  const legacy: Record<string, string> = { "#enquiry": "/contact/", "#contact": "/contact/" };
  if (live.has("/advisory/")) legacy["#enquiry"] = "/advisory/#enquiry";
  if (live.has("/work/")) Object.assign(legacy, { "#work": "/work/", "#stories": "/work/" });

  return (
    <>
      <LegacyHashRedirect map={legacy} />

      <Theatre
        films={films}
        hero={
          <div className="ds-wrap">
            <h1 id="home-title">
              <span>
                <span>Websites for brands</span>
              </span>{" "}
              <span>
                <span>with a reputation to keep.</span>
              </span>
            </h1>
            <div className="ds-theatre-intro">
              <p>
                I’m {BRAND.author}. I plan, design and build brands and websites for established businesses, from luxury
                retail to interiors, wellness and the arts.
              </p>
              <Button href={enquire}>Discuss your business</Button>
            </div>
          </div>
        }
        words={
          spoken && words ? (
            <figure className="ds-wrap">
              <blockquote>“{words.quote}”</blockquote>
              <figcaption>
                {words.name}, {words.role}
              </figcaption>
            </figure>
          ) : null
        }
      />

      {advisory ? (
        <Section aria-labelledby="services" className="ds-home-services">
          <Wrap>
            <div className="ds-home-head">
              <h2 id="services" className="ds-title">
                {advisory.data.pathways.title}
              </h2>
              <p>{advisory.data.process.lead}</p>
            </div>
          </Wrap>
          <ul>
            {advisory.data.pathways.items.map((item) => (
              <li key={item.name}>
                <Wrap>
                  <h3>
                    <Link href={advisory.href}>{item.name.replace(/\.$/, "")}</Link>
                  </h3>
                  <p>{item.text}</p>
                </Wrap>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section aria-labelledby="author" className="ds-home-author">
        <Portrait />
        <div>
          <h2 id="author" className="ds-title">
            I’m {BRAND.author}.
          </h2>
          <p className="ds-lead">
            My work brings together customer understanding, brand storytelling, search intelligence and website
            architecture.
          </p>
          <p className="ds-signoff">{BRAND.signOff}</p>
          <ArrowLink href="/about/">More about Damola</ArrowLink>
        </div>
      </Section>

      <Section aria-labelledby="ideas" className="ds-home-thinking">
        <Wrap>
          <div className="ds-home-head">
            <h2 id="ideas" className="ds-title">
              {BRAND.philosophy}
            </h2>
            <p>The thinking behind the work, developed in the open and labelled with how far it has been tested.</p>
          </div>
          <ul className="ds-home-ideas">
            {ideas.map((idea) => (
              <li key={idea.href}>
                <h3>
                  <Link href={idea.href}>{idea.title}</Link>
                </h3>
                <p>{idea.text}</p>
                <p className="ds-meta">{idea.status}</p>
              </li>
            ))}
          </ul>
        </Wrap>
      </Section>

      <Section tone="dark" aria-labelledby="enquire" className="ds-home-close ds-silk">
        <SilkPanel />
        <Wrap>
          <h2 id="enquire" className="ds-title">
            {advisory?.data.enquiry.title ?? "Tell me about your business."}
          </h2>
          <p className="ds-lead">Share enough context to make a first discussion useful. There is no commitment.</p>
          <Button href={advisory ? `${enquire}#enquiry` : enquire}>Start an enquiry</Button>
        </Wrap>
      </Section>
    </>
  );
}
