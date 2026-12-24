import Link from "next/link";
import { cn } from "@/lib/cn";

/** Wordmark: "DamolaSavvy." with its full stop in the accent. */
export function Wordmark({ href = "/", className }: { href?: string | null; className?: string }) {
  const mark = (
    <>
      DamolaSavvy<b aria-hidden="true">.</b>
    </>
  );
  if (href === null) return <span className={cn("ds-logo", className)}>{mark}</span>;
  return (
    <Link href={href} className={cn("ds-logo", className)} aria-label="DamolaSavvy, home">
      {mark}
    </Link>
  );
}

/** Compact monogram: "ds." */
export function Monogram({ className }: { className?: string }) {
  return (
    <span className={cn("ds-logo", className)} role="img" aria-label="DamolaSavvy">
      ds<b aria-hidden="true">.</b>
    </span>
  );
}
