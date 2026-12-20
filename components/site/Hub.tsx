/**
 * Shared parts of the Think, Learn and Apply pages (Damola's website source
 * package, Board 10.20.05). Pages pass a link only for destinations that
 * exist (lib/ds/live.ts, decision D9).
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { Meta } from "@/components/ds/Text";
import { Section, Wrap } from "@/components/ds/Layout";
import { Breadcrumbs } from "@/components/content/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { HubDrawing, type HubMotif } from "@/components/site/Artwork";
import { Arrow, ArrowLink, Eyebrow, SplitHeading } from "@/components/site/Editorial";
import { PRIMARY_NAV, type NavGroup } from "@/lib/ds/navigation";
import { BRAND } from "@/lib/ds/taxonomy";
import { breadcrumbLd, collectionLd } from "@/lib/seo/jsonld";

type HubId = NavGroup["id"];

const MOTIFS: Record<HubId, HubMotif> = { think: "field", learn: "layers", apply: "plan" };

/** Pathway tabs, breadcrumb, title and drawn plate. */
export function HubOpening({
  id,
  title,
  emphasis,
  lead,
  children,
}: {
  id: HubId;
  title: string;
  emphasis: string;
  lead: string;
  /** Buttons. */
  children: ReactNode;
}) {
  const at = PRIMARY_NAV.findIndex((g) => g.id === id);
  const { label, href } = PRIMARY_NAV[at];
  const trail = [
    { name: "Home", path: "/" },
    { name: label, path: href },
  ];
  const number = `0${at + 1}`;
  return (
    <Section aria-labelledby="hub-title" className="ds-ruled !pt-0">
      <JsonLd data={[collectionLd({ path: href, name: label, description: lead }), breadcrumbLd(trail)]} />
      <Wrap>
        <div className="ds-hub-tabs">
          <nav aria-label="Pathways">
            {PRIMARY_NAV.map((g) => (
              <Link key={g.id} href={g.href} aria-current={g.id === id ? "page" : undefined}>
                {g.label}
              </Link>
            ))}
          </nav>
          <p>{BRAND.creativeDirection}</p>
        </div>
        <Breadcrumbs trail={trail} />
        <div className="ds-opening">
          <div>
            <Eyebrow>
              {number} / {BRAND.territory}
            </Eyebrow>
            <h1 id="hub-title" className="ds-hero-title mt-6">
              {title} <em>{emphasis}</em>
            </h1>
            <p className="ds-lead mt-6 max-w-[38rem]">{lead}</p>
            <div className="ds-row mt-8">{children}</div>
          </div>
          <div className="ds-plate" aria-hidden="true">
            <div className="ds-plate-art">
              <div className="ds-plate-labels">
                <p className="ds-meta">{BRAND.creativeDirection}</p>
              </div>
              <HubDrawing motif={MOTIFS[id]} />
              <div className="ds-plate-foot ds-hub-foot">
                <p>{label}.</p>
                <p className="ds-meta">{number} / 03</p>
              </div>
            </div>
          </div>
        </div>
      </Wrap>
    </Section>
  );
}

/** A card with its drawing on top. `wide` sets the drawing beside the words. */
export function HubCard({
  motif,
  art,
  meta,
  title,
  children,
  href,
  action,
  wide = false,
}: {
  motif: HubMotif;
  /** Used in place of the drawing, for a piece with its own cover. */
  art?: ReactNode;
  meta: string;
  title: string;
  children: ReactNode;
  href: string;
  action: string;
  wide?: boolean;
}) {
  return (
    <article className="ds-hub-card" data-wide={wide || undefined}>
      {art ?? <HubDrawing motif={motif} />}
      <div>
        <Meta>{meta}</Meta>
        <h3>{title}</h3>
        <p>{children}</p>
        <ArrowLink href={href} about={title}>
          {action}
        </ArrowLink>
      </div>
    </article>
  );
}

/** The other two pathways, at the foot of each page. */
export function ContinueExploring({
  eyebrow,
  title,
  lead,
  items,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  items: [id: HubId, text: string][];
}) {
  return (
    <Section aria-labelledby="continue">
      <Wrap>
        <SplitHeading id="continue" eyebrow={eyebrow} title={title} lead={lead} />
        <ul className="ds-pair m-0 list-none p-0">
          {items.map(([id, text], i) => {
            const group = PRIMARY_NAV.find((g) => g.id === id)!;
            return (
              <li key={id} className={i === 0 ? "ds-pathway ds-quiet" : "ds-pathway"}>
                <Meta>0{i + 1} / Pathway</Meta>
                <h3>
                  <Link href={group.href}>{group.label}.</Link>
                </h3>
                <p>{text}</p>
                <Arrow />
              </li>
            );
          })}
        </ul>
      </Wrap>
    </Section>
  );
}
