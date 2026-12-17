import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Polymorphic<T extends ElementType> = { as?: T; className?: string; children?: ReactNode } & Omit<
  ComponentPropsWithoutRef<T>,
  "as" | "className" | "children"
>;

/** Site-width container: max 1320px, token margins (20 / 32 / 60px). */
export function Wrap<T extends ElementType = "div">({ as, className, ...rest }: Polymorphic<T>) {
  const Tag = (as ?? "div") as ElementType;
  return <Tag className={cn("ds-wrap", className)} {...rest} />;
}

/** Reading column: max 720px, reading size 18/19/20px, line height 1.72. */
export function Reading<T extends ElementType = "div">({ as, className, ...rest }: Polymorphic<T>) {
  const Tag = (as ?? "div") as ElementType;
  return <Tag className={cn("ds-reading", className)} {...rest} />;
}

/** 12 / 8 / 4 column grid with token gutters. */
export function Grid<T extends ElementType = "div">({ as, className, ...rest }: Polymorphic<T>) {
  const Tag = (as ?? "div") as ElementType;
  return <Tag className={cn("ds-grid", className)} {...rest} />;
}

/** Equal columns that stack below 768px. */
export function Columns<T extends ElementType = "div">({
  as,
  count = 2,
  className,
  ...rest
}: Polymorphic<T> & { count?: 2 | 3 }) {
  const Tag = (as ?? "div") as ElementType;
  return <Tag className={cn(count === 3 ? "ds-thirds" : "ds-pair", className)} {...rest} />;
}

export function Stack<T extends ElementType = "div">({ as, className, ...rest }: Polymorphic<T>) {
  const Tag = (as ?? "div") as ElementType;
  return <Tag className={cn("ds-stack", className)} {...rest} />;
}

export function Row<T extends ElementType = "div">({ as, className, ...rest }: Polymorphic<T>) {
  const Tag = (as ?? "div") as ElementType;
  return <Tag className={cn("ds-row", className)} {...rest} />;
}

export function Between<T extends ElementType = "div">({ as, className, ...rest }: Polymorphic<T>) {
  const Tag = (as ?? "div") as ElementType;
  return <Tag className={cn("ds-between", className)} {...rest} />;
}

type Tone = "paper" | "quiet" | "dark";
const toneClass: Record<Tone, string | undefined> = {
  paper: undefined,
  quiet: "ds-quiet",
  dark: "ds-dark",
};

/** Page section with token vertical padding (56 / 72 / 96px) and a tone. */
export function Section({
  tone = "paper",
  className,
  children,
  ...rest
}: { tone?: Tone } & ComponentPropsWithoutRef<"section">) {
  return (
    <section className={cn("ds-section", toneClass[tone], className)} {...rest}>
      {children}
    </section>
  );
}

export function Panel({
  tone = "paper",
  className,
  ...rest
}: { tone?: Tone } & ComponentPropsWithoutRef<"div">) {
  return <div className={cn("ds-panel", toneClass[tone], className)} {...rest} />;
}

export function Rule({ className, ...rest }: ComponentPropsWithoutRef<"hr">) {
  return <hr className={cn("ds-rule", className)} {...rest} />;
}
