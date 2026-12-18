import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Mono uppercase metadata label (IDs, series, dates). */
export function Meta<T extends ElementType = "p">({
  as,
  className,
  ...rest
}: { as?: T; className?: string; children?: ReactNode } & Omit<ComponentPropsWithoutRef<T>, "as">) {
  const Tag = (as ?? "p") as ElementType;
  return <Tag className={cn("ds-meta", className)} {...rest} />;
}

export function Note({ className, ...rest }: ComponentPropsWithoutRef<"p">) {
  return <p className={cn("ds-note", className)} {...rest} />;
}

export function Lead({ className, ...rest }: ComponentPropsWithoutRef<"p">) {
  return <p className={cn("ds-lead", className)} {...rest} />;
}

export function Chip({ className, ...rest }: ComponentPropsWithoutRef<"span">) {
  return <span className={cn("ds-chip", className)} {...rest} />;
}

export function Kbd({ className, ...rest }: ComponentPropsWithoutRef<"kbd">) {
  return <kbd className={cn("ds-kbd", className)} {...rest} />;
}

/** Highlighted note. Pass `live` for messages that appear after an action. */
export function Alert({
  title,
  live = false,
  className,
  children,
  ...rest
}: { title?: string; live?: boolean } & ComponentPropsWithoutRef<"div">) {
  return (
    <div className={cn("ds-alert", className)} role={live ? "status" : undefined} {...rest}>
      {title ? <strong>{title}</strong> : null}
      {children}
    </div>
  );
}

/** Pull quote. `source` is the attribution; quote only real, approved words. */
export function Quote({
  source,
  className,
  children,
  ...rest
}: { source?: ReactNode } & ComponentPropsWithoutRef<"blockquote">) {
  return (
    <figure className="m-0">
      <blockquote className={cn("ds-quote", className)} {...rest}>
        {children}
      </blockquote>
      {source ? <figcaption className="ds-note mt-3 pl-6">{source}</figcaption> : null}
    </figure>
  );
}
