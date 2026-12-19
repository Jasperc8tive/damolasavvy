/**
 * Contact: honest channels only. Email and LinkedIn are the channels already
 * public on the current site. The enquiry form is on the Savvy Advisory page,
 * linked here when that page is live. Opening line from Board 10.20.06
 * ("Continue the conversation"); Advisory line from Board 10.20.16.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Section, Wrap } from "@/components/ds/Layout";
import { Lead, Meta, Note } from "@/components/ds/Text";
import { Breadcrumbs } from "@/components/content/PublicationView";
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
      <Section aria-labelledby="contact-title">
        <Wrap>
          <Breadcrumbs trail={TRAIL} />
          <div className="max-w-[48rem]">
            <Meta>Continue the conversation</Meta>
            <h1 id="contact-title" className="mt-4">
              Contact.
            </h1>
            <Lead className="mt-6">
              Explore my thinking, discuss a research question or consider a more connected approach to your
              business’s digital strategy.
            </Lead>
          </div>

          <dl className="ds-pair mt-12 max-w-[48rem]">
            <div className="ds-panel grid gap-2">
              <dt className="ds-meta">Email</dt>
              <dd className="m-0 text-[20px]">
                <a href={`mailto:${SITE.email}`} className="ds-action-link">{SITE.email}</a>
              </dd>
              <dd className="ds-note m-0">For questions, research conversations and project enquiries.</dd>
            </div>
            <div className="ds-panel grid gap-2">
              <dt className="ds-meta">LinkedIn</dt>
              <dd className="m-0 text-[20px]">
                <a href={SITE.linkedin} rel="noopener noreferrer" className="ds-action-link">
                  {BRAND.fullName}
                  <span className="sr-only"> on LinkedIn (opens LinkedIn)</span>
                </a>
              </dd>
              <dd className="ds-note m-0">Professional updates and messages.</dd>
            </div>
          </dl>

          {live.has("/advisory/") ? (
            <section aria-labelledby="contact-advisory" className="ds-panel mt-5 grid max-w-[48rem] gap-2">
              <h2 id="contact-advisory" className="!text-[26px]">
                Savvy Advisory
              </h2>
              <p>Strategic collaboration for businesses that want to understand their customers, clarify their value and connect their digital decisions.</p>
              <p>
                <Link href="/advisory/" className="ds-action-link">
                  Discuss your business
                </Link>
              </p>
            </section>
          ) : null}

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
