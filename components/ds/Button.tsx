import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "outline" | "ghost";

const variantClass: Record<ButtonVariant, string | undefined> = {
  primary: undefined,
  outline: "ds-btn--outline",
  ghost: "ds-btn--ghost",
};

type ButtonAsButton = { href?: undefined; variant?: ButtonVariant } & ComponentProps<"button">;
type ButtonAsLink = { href: string; variant?: ButtonVariant; external?: boolean } & Omit<
  ComponentProps<"a">,
  "href"
>;

/**
 * Board 17 button. Renders a <button> by default, or a link when `href` is
 * given (internal routes use next/link). Minimum height is the 44px token.
 */
export function Button(props: ButtonAsButton | ButtonAsLink) {
  if (props.href !== undefined) {
    const { href, variant = "primary", external, className, ...rest } = props;
    const classes = cn("ds-btn", variantClass[variant], className);
    if (external || /^https?:\/\//.test(href)) {
      return <a href={href} className={classes} rel="noopener noreferrer" {...rest} />;
    }
    return <Link href={href} className={classes} {...rest} />;
  }
  const { variant = "primary", className, type = "button", ...rest } = props;
  return <button type={type} className={cn("ds-btn", variantClass[variant], className)} {...rest} />;
}
