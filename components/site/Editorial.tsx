/**
 * Editorial blocks for the homepage, About and Selected Work, following the
 * layouts in Damola's website source package.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { AuthorField, WorkPlate } from "@/components/site/Artwork";
import { PORTRAIT } from "@/lib/ds/portrait";
import { BRAND } from "@/lib/ds/taxonomy";
import type { Entry } from "@/lib/content/loader";
import { cn } from "@/lib/cn";

/** Small arrow after a link or button label. Decorative. */
export function Arrow({ to = "out" }: { to?: "out" | "right" | "down" }) {
  const d = { out: "M4 12L12 4M5 4h7v7", right: "M2 8h12M9 3l5 5-5 5", down: "M8 2v12M3 9l5 5 5-5" }[to];
  return (
    <svg className="ds-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** Bold text link with an arrow. `about` completes the label for screen readers. */
export function ArrowLink({ href, about, children }: { href: string; about?: string; children: ReactNode }) {
  return (
    <Link href={href} className="ds-arrow-link">
      <span>
        {children}
        {about ? <span className="sr-only">: {about}</span> : null}
      </span>
      <Arrow />
    </Link>
  );
}

/** Label with the short brass rule before it. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("ds-meta ds-eyebrow", className)}>{children}</p>;
}

/** Links to the sections of a long page, under its opening. */
export function SectionIndex({ items, className }: { items: [id: string, label: string][]; className?: string }) {
  return (
    <nav className={cn("ds-index", className)} aria-label="On this page">
      {items.map(([id, label]) => (
        <a key={id} href={`#${id}`}>
          {label}
        </a>
      ))}
    </nav>
  );
}

/** Section heading on the left, its introduction on the right. */
export function SplitHeading({
  id,
  eyebrow,
  title,
  lead,
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
}) {
  return (
    <div className="ds-split-head">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 id={id} className="ds-title">
          {title}
        </h2>
      </div>
      {lead ? <p>{lead}</p> : null}
    </div>
  );
}

/**
 * The author's portrait. Until Damola supplies an approved photograph
 * (lib/ds/portrait.ts) it is a signature plate, never a generated face.
 */
export function Portrait({ priority = false }: { priority?: boolean }) {
  return (
    <figure className="ds-portrait">
      {PORTRAIT ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={PORTRAIT.src}
          width={PORTRAIT.width}
          height={PORTRAIT.height}
          alt={`Portrait of ${BRAND.fullName}`}
          loading={priority ? "eager" : "lazy"}
        />
      ) : (
        <div className="ds-portrait-plate">
          <AuthorField />
          <p>{BRAND.author}.</p>
        </div>
      )}
      <figcaption className="ds-meta">
        <span>{BRAND.fullName}</span>
        <span>Lagos, Nigeria</span>
      </figcaption>
    </figure>
  );
}

/** One case study: its drawing, sector, name and role. */
export function ProjectCard({ entry, index, scope = false }: { entry: Entry<"work">; index: number; scope?: boolean }) {
  const { data } = entry;
  return (
    <article className="ds-project">
      <div className="ds-project-art">
        <WorkPlate slug={entry.slug} />
      </div>
      <p className="ds-meta">
        {String(index + 1).padStart(2, "0")} / {data.industry}
      </p>
      <h3>{data.title}</h3>
      {!entry.isPublic ? <p className="ds-note">Not published</p> : null}
      <p>{scope ? data.role : data.description}</p>
      {scope ? (
        <ul className="ds-row m-0 list-none p-0" aria-label="Scope">
          {data.scope.slice(0, 2).map((s) => (
            <li key={s} className="ds-chip">
              {s}
            </li>
          ))}
        </ul>
      ) : null}
      <ArrowLink href={entry.href} about={data.title}>
        Explore project
      </ArrowLink>
    </article>
  );
}
