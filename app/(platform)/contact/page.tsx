/**
 * Contact: honest channels only. Email and LinkedIn are the channels already
 * public on the current site. The enquiry form is on the Savvy Advisory page,
 * linked here when that page is live. Opening line from Board 10.20.06
 * ("Continue the conversation"); Advisory line from Board 10.20.16.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead, Note } from "@/components/ds/Text";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { liveRoutes } from "@/lib/ds/live";
import { BRAND } from "@/lib/ds/taxonomy";
import { SITE } from "@/lib/constants";
import { breadcrumbLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: `How to contact ${BRAND.author} about ${BRAND.name}, a research question or your business’s digital strategy.`,
  path: "/contact/",
});

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Contact", path: "/contact/" },
];

export default function ContactPage() {
  const live = liveRoutes();
  return (
    <>
      <JsonLd data={breadcrumbLd(TRAIL)} />
      <Section aria-labelledby="contact-title" className="ds-page-open">
        <Wrap>
          <Breadcrumbs trail={TRAIL} />
          <h1 id="contact-title">Continue the conversation.</h1>
          <Lead>
            Explore my thinking, discuss a research question or consider a more connected approach to your business’s
            digital strategy.
          </Lead>
        </Wrap>
      </Section>

      <Section aria-label="Ways to reach Damola" className="ds-contact">
        <Wrap>
          <dl>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </dd>
              <dd className="ds-note">For questions, research conversations and project enquiries.</dd>
            </div>
            <div>
              <dt>LinkedIn</dt>
              <dd>
                <a href={SITE.linkedin} rel="noopener noreferrer">
                  {BRAND.fullName}
                  <span className="sr-only"> on LinkedIn (opens LinkedIn)</span>
                </a>
              </dd>
              <dd className="ds-note">Professional updates and messages.</dd>
            </div>
            {live.has("/advisory/") ? (
              <div>
                <dt>Savvy Advisory</dt>
                <dd>
                  <Link href="/advisory/#enquiry">Tell me about your business</Link>
                </dd>
                <dd className="ds-note">
                  Strategic collaboration for businesses that want to understand their customers, clarify their value and
                  connect their digital decisions.
                </dd>
              </div>
            ) : null}
          </dl>
          <Note className="mt-8 max-w-[48rem]">
            Please don’t send sensitive personal or financial information by email.
            {live.has("/privacy/") ? (
              <>
                {" "}
                The <Link href="/privacy/">Privacy notice</Link> explains how messages are handled.
              </>
            ) : null}
          </Note>
        </Wrap>
      </Section>
    </>
  );
}
