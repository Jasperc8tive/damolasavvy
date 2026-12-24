/**
 * Editorial blocks for the homepage, About and Selected Work, following the
 * layouts in Damola's website source package.
 */
import Link from "next/link";
import { Children, type ReactNode } from "react";
import { Arrow } from "@/components/site/Arrow";
import { AuthorField } from "@/components/site/Artwork";
import { PORTRAIT } from "@/lib/ds/portrait";
import { BRAND } from "@/lib/ds/taxonomy";
import { cn } from "@/lib/cn";

export { Arrow };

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

/** The quiet call to action: words on a line, with an arrow that follows. */
export function Cta({ href, to = "out", children }: { href: string; to?: "out" | "right" | "down"; children: ReactNode }) {
  return (
    <Link href={href} className="ds-cta">
      {children} <Arrow to={to} />
    </Link>
  );
}

/** Pages number their sections in code; the number is not shown (D13). */
const unnumbered = (label: string) => label.replace(/^\d{2} \/ /, "");

/** Quiet label above a heading. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  const parts = Children.toArray(children);
  const plain = parts.every((p) => typeof p === "string" || typeof p === "number");
  return <p className={cn("ds-meta", className)}>{plain ? unnumbered(parts.join("")) : children}</p>;
}

/** Links to the sections of a long page, under its opening. */
export function SectionIndex({ items, className }: { items: [id: string, label: string][]; className?: string }) {
  return (
    <nav className={cn("ds-index", className)} aria-label="On this page">
      {items.map(([id, label]) => (
        <a key={id} href={`#${id}`}>
          {unnumbered(label)}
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
