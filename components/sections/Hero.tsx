"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { BlurText } from "@/components/ui/BlurText";
import { VideoReveal } from "@/components/ui/VideoReveal";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { SITE, HERO_MEDIA } from "@/lib/constants";
import { PROJECTS } from "@/content/projects";

const FEATURED = PROJECTS[0]; // RJ4: live, and the strongest recording.

export function Hero() {
  const reduced = useReducedMotion();
  const rise = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { delay, duration: 0.8, ease: [0.16, 1, 0.3, 1] as const },
        };

  return (
    <section className="relative pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36">
      <div className="container grid items-end gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14">
        <div>
          <h1 className="font-display text-hero">
            <span className="sr-only">{SITE.name}, {SITE.roles[0].toLowerCase()}. </span>
            <BlurText as="span" type="words" immediate stagger={0.08} delay={0.1} className="block">
              Designed to perform.
            </BlurText>
          </h1>

          <motion.p
            {...rise(0.35)}
            className="mt-6 max-w-[30ch] text-lead font-light text-ink-soft sm:mt-8"
          >
            {SITE.tagline}
          </motion.p>

          <motion.div {...rise(0.5)} className="mt-8 flex flex-wrap gap-3 sm:mt-10">
            <a href="#enquiry" className="btn-ink">
              Start a project
            </a>
            <a href="#work" className="btn-line">
              View my work
            </a>
          </motion.div>
        </div>

        <motion.figure {...rise(0.25)} className="relative">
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
              <VideoReveal video={FEATURED.video} eager />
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
        </motion.figure>
      </div>
    </section>
  );
}
