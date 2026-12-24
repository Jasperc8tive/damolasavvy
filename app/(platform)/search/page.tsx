/** Site search. Design: Damola's website source package. Public content only. */
import type { Metadata } from "next";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead } from "@/components/ds/Text";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import { Eyebrow } from "@/components/site/Editorial";
import { SiteSearch } from "@/components/site/SiteSearch";
import { buildPageIndex } from "@/lib/content/search-index";
import { pageMetadata } from "@/lib/seo/metadata";

const LEAD = "Search every page on DamolaSavvy: frameworks, research, practical tools and selected work.";

/* Search engines should send people to the pages themselves, not to this list. */
export const metadata: Metadata = pageMetadata({ title: "Search", description: LEAD, path: "/search/", noindex: true });

export default function SearchPage() {
  return (
    <>
      <Section aria-labelledby="search-title" className="!pb-16 !pt-8">
        <Wrap>
          <Breadcrumbs
            trail={[
              { name: "Home", path: "/" },
              { name: "Search", path: "/search/" },
            ]}
          />
          <Eyebrow>Think / Discovery</Eyebrow>
          <h1 id="search-title" className="ds-hero-title mt-6">
            Explore <em>the thinking.</em>
          </h1>
          <Lead className="mt-6">{LEAD}</Lead>
        </Wrap>
      </Section>
      <Section aria-label="Everything on the website" className="!pt-16">
        <Wrap>
          <SiteSearch pages={buildPageIndex()} />
        </Wrap>
      </Section>
    </>
  );
}
