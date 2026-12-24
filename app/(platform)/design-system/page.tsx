import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button } from "@/components/ds/Button";
import { Card } from "@/components/ds/Card";
import { Cover, type CoverMotif } from "@/components/ds/Cover";
import { Dialog } from "@/components/ds/Dialog";
import { Accordion, Progress, Status } from "@/components/ds/Feedback";
import { Columns, Grid, Panel, Reading, Section, Stack, Wrap } from "@/components/ds/Layout";
import { Monogram, Wordmark } from "@/components/ds/Logo";
import { Tabs } from "@/components/ds/Tabs";
import { Alert, Chip, Kbd, Lead, Meta, Note, Quote } from "@/components/ds/Text";
import { PRIMARY_NAV } from "@/lib/ds/navigation";
import { pageMetadata } from "@/lib/seo/metadata";
import {
  ALIGNMENT_RESPONSES,
  BRAND,
  CGF_LAYERS,
  EVIDENCE_CLASSIFICATIONS,
  type AlignmentResponse,
} from "@/lib/ds/taxonomy";
import { FormDemo, ResponseDemo } from "./FormDemo";

/**
 * Component catalogue: Board 10.20.17 implemented as typed React components.
 * A working reference for development and review. Never available in
 * production, never indexed. Placeholder text is labelled as such; real
 * strings come from the consolidated brand specification.
 */
export const metadata: Metadata = pageMetadata({
  title: "Design system",
  description: "The DamolaSavvy design tokens and components (Board 10.20.17). Development reference only.",
  path: "/design-system/",
  noindex: true,
});

const COLOURS = [
  { token: "kola", name: "Kola Wine", hex: "#3B0E1E", role: "Primary brand / action", note: "14.63:1 on paper" },
  { token: "paper", name: "Shell", hex: "#F4F0EE", role: "Primary surface", note: "Surface" },
  { token: "wine", name: "Deep Wine", hex: "#5C1B31", role: "Secondary heading / action", note: "9.28:1 on blush" },
  { token: "ink", name: "Graphite Ink", hex: "#251A1D", role: "Body text", note: "14.91:1 on paper" },
  { token: "rose", name: "Rosewood", hex: "#9B6C76", role: "Rules / graphics", note: "3.86:1 on paper: not for small text" },
  { token: "quiet", name: "Blush", hex: "#E6DAD6", role: "Secondary surface", note: "12.12:1 as text on kola" },
  { token: "deep", name: "Fold", hex: "#14040A", role: "Header and the shadows of the silk", note: "17.64:1 under paper" },
  { token: "brass", name: "Antique Brass", hex: "#B48A5A", role: "Editorial accent", note: "2.76:1 on paper: accent only" },
  { token: "earth", name: "Human Earth", hex: "#B4653F", role: "Gap / interruption accent", note: "3.81:1 on paper: accent only" },
];

const MOTIFS: { motif: CoverMotif; name: string }[] = [
  { motif: "field", name: "Connected Field" },
  { motif: "broken", name: "Broken Connection" },
  { motif: "grid", name: "Architecture Grid" },
  { motif: "layers", name: "Intelligence Layers" },
  { motif: "loop", name: "Learning Loop" },
  { motif: "dialogue", name: "Dialogue Field" },
];

function Heading({ id, eyebrow, children }: { id: string; eyebrow: string; children: React.ReactNode }) {
  return (
    <div className="mb-8 grid gap-2">
      <Meta>{eyebrow}</Meta>
      <h2 id={id}>{children}</h2>
    </div>
  );
}

export default function DesignSystemPage() {
  if (process.env.VERCEL_ENV === "production") notFound();

  return (
    <>
      <Section aria-labelledby="ds-title">
        <Wrap>
          <Grid>
            <div className="col-span-full lg:col-span-7">
              <Meta>Board 10.20.17 · Component catalogue · Not available in production</Meta>
              <h1 id="ds-title" className="mt-4">
                Design system
              </h1>
              <Lead className="mt-6">
                The DamolaSavvy tokens and components, implemented for this website. Use this page to review
                components in context. Text marked as an example is placeholder copy, not published content.
              </Lead>
            </div>
            <div className="col-span-full lg:col-span-5">
              <Cover motif="field" meta={BRAND.creativeDirection} />
            </div>
          </Grid>
        </Wrap>
      </Section>

      <Section tone="quiet" aria-labelledby="foundations">
        <Wrap>
          <Heading id="foundations" eyebrow="01 · Foundations">
            Colour
          </Heading>
          <ul className="grid list-none grid-cols-2 gap-ds-gutter p-0 md:grid-cols-4">
            {COLOURS.map((c) => (
              <li key={c.token} className="ds-swatch">
                <div style={{ background: `var(--ds-${c.token})` }} />
                <div>
                  <p className="font-bold">{c.name}</p>
                  <p className="ds-meta !text-ds-wine">
                    {c.hex}
                    <span className="block normal-case">--ds-{c.token}</span>
                  </p>
                  <p className="ds-note !text-ds-ink">{c.role}</p>
                  <p className="ds-note !text-ds-ink">{c.note}</p>
                </div>
              </li>
            ))}
          </ul>
          <figure className="m-0 mt-12">
            <div className="ds-silk aspect-[16/6]" />
            <figcaption className="ds-note mt-3 !text-ds-ink">
              Kola silk (decision D16): page openings, the menu, page changes and closing screens. Text straight on it
              is Shell, 5.35:1 at the brightest fold.
            </figcaption>
          </figure>
        </Wrap>
      </Section>

      <Section aria-labelledby="type">
        <Wrap>
          <Heading id="type" eyebrow="02 · Typography">
            Bodoni Moda, Manrope
          </Heading>
          <Stack className="gap-8">
            <div>
              <Meta>Display · Bodoni Moda · clamp(48px, 7vw, 112px)</Meta>
              <p className="mt-2 font-ds-display text-[length:var(--ds-display-size)] leading-[1.02] tracking-[-0.02em] text-ds-heading">
                {BRAND.philosophy}
              </p>
            </div>
            <div className="grid gap-4">
              <Meta>Headings · H1 / H2 / H3</Meta>
              <p className="font-ds-display text-[length:var(--ds-h1)] leading-[1.1] tracking-[-0.015em] text-ds-heading">
                {BRAND.territory}
              </p>
              <p className="font-ds-display text-[length:var(--ds-h2)] leading-[1.1] tracking-[-0.015em] text-ds-heading">
                {BRAND.creativeDirection}
              </p>
              <p className="font-ds-display text-[length:var(--ds-h3)] leading-[1.1] tracking-[-0.015em] text-ds-heading">
                {BRAND.mantra}
              </p>
            </div>
            <Columns>
              <div>
                <Meta>UI and body · Manrope 16px / 1.6</Meta>
                <p className="mt-2">
                  Labels, navigation, forms and supporting copy use Manrope at the 16px UI size. Metadata uses Manrope at
                  13px, in sentence case.
                </p>
                <p className="ds-meta mt-4">DS-SP-001 · Essay · Working concept</p>
              </div>
              <div>
                <Meta>Reading column · 720px max · 18 / 19 / 20px · line height 1.72</Meta>
                <Reading className="!mx-0 mt-2">
                  <p>
                    People before product; understanding before strategy; demographics describe while psychographics
                    help explain; investigate what customers are buying rather than only what the business sells.
                  </p>
                  <Note className="mt-3">Sample: principles from Stage 01 (consolidated specification).</Note>
                </Reading>
              </div>
            </Columns>
          </Stack>
        </Wrap>
      </Section>

      <Section tone="quiet" aria-labelledby="grid">
        <Wrap>
          <Heading id="grid" eyebrow="03 · Layout">
            Responsive grid
          </Heading>
          <p className="mb-6 max-w-[60ch]">
            12 columns from 1024px, 8 from 640px, 4 below 640px. Margins 60 / 32 / 20px, gutters 24 / 24 / 16px,
            section padding 96 / 72 / 56px, maximum content width 1320px. Components stack below 768px.
          </p>
          <Grid data-testid="grid-demo" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="flex h-16 items-end border border-ds-border bg-ds-paper p-2">
                <span className="ds-meta">{i + 1}</span>
              </div>
            ))}
          </Grid>
        </Wrap>
      </Section>

      <Section aria-labelledby="buttons">
        <Wrap>
          <Heading id="buttons" eyebrow="04 · Actions">
            Buttons and links
          </Heading>
          <Columns>
            <Panel>
              <Meta className="mb-4">On paper</Meta>
              <div className="ds-row">
                <Button href="/perspectives">Explore my perspectives</Button>
                <Button href="/frameworks" variant="outline">
                  Discover the frameworks
                </Button>
                <Button variant="ghost">Ghost action</Button>
                <Button disabled>Unavailable</Button>
              </div>
            </Panel>
            <Panel tone="dark">
              <Meta className="mb-4">On kola</Meta>
              <div className="ds-row">
                <Button href="/perspectives">Explore my perspectives</Button>
                <Button href="/frameworks" variant="outline">
                  Discover the frameworks
                </Button>
                <Button variant="ghost">Ghost action</Button>
              </div>
            </Panel>
          </Columns>
          <Note className="mt-4">
            Calls to action are the Stage 05 primary and secondary actions. Their destination pages are built in later
            phases.
          </Note>
        </Wrap>
      </Section>

      <Section tone="quiet" aria-labelledby="forms">
        <Wrap>
          <Heading id="forms" eyebrow="05 · Forms">
            Fields, validation and choices
          </Heading>
          <Columns>
            <FormDemo />
            <ResponseDemo />
          </Columns>
        </Wrap>
      </Section>

      <Section aria-labelledby="disclosure">
        <Wrap>
          <Heading id="disclosure" eyebrow="06 · Disclosure">
            Tabs, accordion and dialog
          </Heading>
          <Stack className="gap-12">
            <Tabs
              label="Pathways"
              items={PRIMARY_NAV.map((group) => ({
                id: group.id,
                label: group.label,
                content: (
                  <ul className="m-0 grid list-none gap-1 p-0">
                    {group.links.map((link) => (
                      <li key={link.href}>{link.label}</li>
                    ))}
                  </ul>
                ),
              }))}
            />
            <div className="max-w-[720px]">
              <Accordion summary="The six layers of the Connected Growth Framework">
                <p>{CGF_LAYERS.join(" → ")}, with a continuous Measure · Learn · Adapt loop.</p>
              </Accordion>
              <Accordion summary="Evidence classifications">
                <p>{EVIDENCE_CLASSIFICATIONS.join(" · ")}</p>
              </Accordion>
            </div>
            <div>
              <Dialog triggerLabel="Open example dialog" title="Example dialog">
                <p>
                  Focus moves into the dialog when it opens. <Kbd>Esc</Kbd> or the close button closes it, and focus
                  returns to the button that opened it.
                </p>
              </Dialog>
            </div>
          </Stack>
        </Wrap>
      </Section>

      <Section tone="quiet" aria-labelledby="cards">
        <Wrap>
          <Heading id="cards" eyebrow="07 · Publications">
            Cards
          </Heading>
          <Columns count={3}>
            <Card
              kind="editorial"
              id="DS-SP-000"
              title="Example perspective title"
              excerpt="Placeholder excerpt for layout review. Not published content."
              series="The Savvy Perspective"
              format="Essay"
              evidence="Working concept"
              status="draft"
              cover={{ motif: "field" }}
            />
            <Card
              kind="research"
              id="SR-NDDS-001"
              title="Strategic Digital Alignment and Business Performance"
              excerpt="Proposed study of the Digital Disconnect among Nigerian small and medium enterprises. No data has been collected."
              series="Savvy Research"
              format="Study"
              evidence="Working concept"
              researchStatus="proposed"
              cover={{ motif: "broken", tone: "light" }}
            />
            <Card
              kind="case"
              id="CASE-000"
              title="Example case study"
              excerpt="Placeholder showing documented role and scope only (decision D4)."
              series="Selected Work"
              format="Case study"
              role="Website development"
              status="review"
              cover={{ motif: "grid" }}
            />
          </Columns>
        </Wrap>
      </Section>

      <Section aria-labelledby="covers">
        <Wrap>
          <Heading id="covers" eyebrow="08 · Graphic language">
            Cover motifs
          </Heading>
          <ul className="m-0 grid list-none grid-cols-1 gap-ds-gutter p-0 sm:grid-cols-2 lg:grid-cols-3">
            {MOTIFS.map((m, i) => (
              <li key={m.motif}>
                <Cover motif={m.motif} tone={i % 2 ? "light" : "dark"} meta={m.name} />
              </li>
            ))}
          </ul>
        </Wrap>
      </Section>

      <Section tone="quiet" aria-labelledby="editorial">
        <Wrap>
          <Heading id="editorial" eyebrow="09 · Editorial elements">
            Quotes, notes, status and progress
          </Heading>
          <Columns>
            <Stack className="gap-8">
              <Quote source="DamolaSavvy mantra">{BRAND.mantra}</Quote>
              <Alert title="Evidence note">
                Working concept. This idea is part of a developing framework and has not been tested in research.
              </Alert>
              <div className="ds-row">
                {EVIDENCE_CLASSIFICATIONS.slice(0, 4).map((e) => (
                  <Chip key={e}>{e}</Chip>
                ))}
              </div>
            </Stack>
            <Stack className="gap-6">
              <div className="grid gap-2">
                <Meta>Progress (example)</Meta>
                <Progress value={4} max={16} label="Self-assessment progress" valueText="4 of 16 prompts answered" />
                <Note>4 of 16 prompts answered</Note>
              </div>
              <div className="grid gap-2">
                <Meta>Alignment responses</Meta>
                {(Object.keys(ALIGNMENT_RESPONSES) as AlignmentResponse[]).map((key) => (
                  <Status key={key} status={key} />
                ))}
                <Note>Each status has a text label. Unknown and N/A are never counted as gaps.</Note>
              </div>
              <p>
                Keyboard: <Kbd>Tab</Kbd> moves between controls, <Kbd>Esc</Kbd> closes menus and dialogs.
              </p>
            </Stack>
          </Columns>
        </Wrap>
      </Section>

      <Section tone="dark" aria-labelledby="dark">
        <Wrap>
          <Grid>
            <div className="col-span-full lg:col-span-7">
              <Meta>10 · Dark surface</Meta>
              <h2 id="dark" className="mt-2">
                {BRAND.territory}
              </h2>
              <p className="mt-4 max-w-[52ch]">
                On kola, text uses shell and blush; brass is reserved for accents such as the wordmark dot.
              </p>
              <div className="ds-row mt-6">
                <Button href="/start-here">Start here</Button>
                <Button href="/about" variant="outline">
                  About
                </Button>
              </div>
            </div>
            <div className="col-span-full flex items-end gap-6 lg:col-span-5">
              <Wordmark href={null} />
              <Monogram />
            </div>
          </Grid>
        </Wrap>
      </Section>
    </>
  );
}
