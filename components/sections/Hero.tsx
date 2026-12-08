"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { VideoReveal } from "@/components/ui/VideoReveal";
import { SITE, HERO_MEDIA } from "@/lib/constants";
import { PROJECTS } from "@/content/projects";

const FEATURED = PROJECTS[0]; // RJ4: live, and the strongest recording.

const HEADLINE = "Designed to perform.";

/**
 * The entrance is pure CSS so it plays on first paint, before any JavaScript
 * has arrived. A JS-driven entrance (opacity 0 in the server HTML) left the
 * hero blank on slow connections until the bundle loaded. `motion-safe` keeps
 * everything static under reduced motion.
 */
const rise = (delay: number) => ({
  className: "motion-safe:animate-rise",
  style: { animationDelay: `${delay}s` } as CSSProperties,
});

export function Hero() {
  return (
    <section className="relative pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36">
      <div className="container grid items-end gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14">
        <div>
          <h1 className="font-display text-hero">
            <span className="sr-only">{SITE.name}, {SITE.roles[0].toLowerCase()}. </span>
            <span className="block">
              {HEADLINE.split(" ").map((word, i) => (
                <span key={word} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                  <span
                    className="inline-block motion-safe:animate-word-in"
                    style={{ animationDelay: `${0.1 + i * 0.08}s` }}
                  >
                    {word}
                  </span>
                  {i < HEADLINE.split(" ").length - 1 && " "}
                </span>
              ))}
            </span>
          </h1>

          <p
            style={rise(0.35).style}
            className={`mt-6 max-w-[30ch] text-lead font-light text-ink-soft sm:mt-8 ${rise(0.35).className}`}
          >
            {SITE.tagline}
          </p>

          <div style={rise(0.5).style} className={`mt-8 flex flex-wrap gap-3 sm:mt-10 ${rise(0.5).className}`}>
            <a href="#enquiry" className="btn-ink">
              Start a project
            </a>
            <a href="#work" className="btn-line">
              View my work
            </a>
          </div>
        </div>

        <figure style={rise(0.25).style} className={`relative ${rise(0.25).className}`}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-chip shadow-card lg:aspect-[5/4] lg:rounded-[40px]">
            {HERO_MEDIA?.type === "image" ? (
              <Image
                src={HERO_MEDIA.src}
                alt={HERO_MEDIA.alt}
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            ) : HERO_MEDIA?.type === "video" ? (
              <video
                src={HERO_MEDIA.src}
                poster={HERO_MEDIA.poster ?? FEATURED.video.poster}
                aria-label={HERO_MEDIA.alt}
                autoPlay
                muted
                loop
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <VideoReveal video={FEATURED.video} load="idle" />
            )}
          </div>
          {!HERO_MEDIA && (
            <figcaption className="mt-3 flex items-center justify-between gap-4 text-sm text-muted">
              <span>
                Now live: <span className="text-ink">{FEATURED.name}</span>, {FEATURED.industry.toLowerCase()}
              </span>
              {FEATURED.url && (
                <a
                  href={FEATURED.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline shrink-0 text-ink"
                >
                  Visit the site
                </a>
              )}
            </figcaption>
          )}
        </figure>
      </div>
    </section>
  );
}
