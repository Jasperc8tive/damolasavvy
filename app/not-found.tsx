import type { Metadata } from "next";
import { Section, Wrap } from "@/components/ds/Layout";
import { Meta } from "@/components/ds/Text";
import { Cta } from "@/components/site/Editorial";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

/** 404, inside the platform frame (root layout). Links only to live pages. */
export default function NotFound() {
  return (
    <Section aria-labelledby="nf-title" className="ds-page-open">
      <Wrap>
        <Meta>Error 404</Meta>
        <h1 id="nf-title">This page isn’t here.</h1>
        <div className="ds-lead">
          <p>The link may be old, or the page has not been published yet.</p>
          <div className="ds-ctas mt-6">
            <Cta href="/">Back to the homepage</Cta>
            <Cta href="/work/">See selected work</Cta>
          </div>
        </div>
      </Wrap>
    </Section>
  );
}
