import type { Metadata } from "next";
import { Button } from "@/components/ds/Button";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead, Meta } from "@/components/ds/Text";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

/** 404, inside the platform frame (root layout). Links only to live pages. */
export default function NotFound() {
  return (
    <Section aria-labelledby="nf-title">
      <Wrap>
        <div className="max-w-[44rem] py-12">
          <Meta>404 / Not found</Meta>
          <h1 id="nf-title" className="mt-4">
            This page isn’t here.
          </h1>
          <Lead className="mt-6">The link may be old, or the page has not been published yet.</Lead>
          <div className="ds-row mt-8">
            <Button href="/">Back to the homepage</Button>
            <Button href="/start-here/" variant="outline">
              Start here
            </Button>
          </div>
        </div>
      </Wrap>
    </Section>
  );
}
