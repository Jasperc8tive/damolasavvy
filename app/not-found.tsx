import type { Metadata } from "next";
import Link from "next/link";
// The root layout no longer imports styles (see app/layout.tsx), so the 404
// brings the portfolio's own until the platform 404 replaces it in Phase 3.
import "./globals.css";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

/**
 * 404. The DS mark as a line figure: the S floats out of its slot in the D,
 * which is what a missing page is. Bring the pointer over the D and it
 * settles home. Built with the hairline skill; source in design/hairline/.
 */
export default function NotFound() {
  return (
    <section className="flex min-h-[100svh] items-center pb-16 pt-28">
      <div className="container grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <h1 className="font-display text-hero">This page isn’t here.</h1>
          <p className="mt-6 max-w-[34ch] text-lead font-light text-ink-soft">
            The link may be old, or the page has moved.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className="btn-ink">
              Back to the homepage
            </Link>
            <Link href="/#work" className="btn-line">
              See the work
            </Link>
          </div>
        </div>
        <iframe
          src="/hairline/ds.html"
          title="The DS mark as a line drawing. The S floats out of its slot in the D and settles home when the pointer comes over it."
          loading="lazy"
          className="aspect-[5/4] w-full rounded-[28px] border-0 bg-canvas lg:rounded-[40px]"
        />
      </div>
    </section>
  );
}
