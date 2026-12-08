"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectVideo } from "@/content/projects";
import { cn } from "@/lib/cn";

type Props = {
  video: ProjectVideo;
  className?: string;
  /** Attach sources on mount (above-the-fold use) instead of on approach. */
  eager?: boolean;
};

/**
 * Lazy, performance-first project video. Sources are not attached until the
 * frame nears the viewport, then playback starts only when the frame is visible.
 */
export function VideoReveal({ video, className, eager = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const shouldPlayRef = useRef(false);
  const didAttachSourcesRef = useRef(eager);
  const [canLoad, setCanLoad] = useState(eager);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const preloadObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || didAttachSourcesRef.current) return;
        didAttachSourcesRef.current = true;
        setCanLoad(true);
        preloadObserver.disconnect();
      },
      { rootMargin: "700px 0px", threshold: 0 }
    );

    const playbackObserver = new IntersectionObserver(
      ([entry]) => {
        shouldPlayRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          element.play().catch(() => {});
        } else {
          element.pause();
        }
      },
      { threshold: 0.35 }
    );

    preloadObserver.observe(element);
    playbackObserver.observe(element);

    return () => {
      preloadObserver.disconnect();
      playbackObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element || !canLoad) return;

    element.load();
    if (shouldPlayRef.current) {
      element.play().catch(() => {});
    }
  }, [canLoad]);

  return (
    <video
      ref={ref}
      className={cn("h-full w-full object-cover", className)}
      poster={canLoad ? video.poster : undefined}
      muted
      loop
      playsInline
      preload={canLoad ? "metadata" : "none"}
      tabIndex={-1}
      disablePictureInPicture
      aria-hidden
    >
      {canLoad &&
        video.sources.map((source) => (
          <source
            key={`${source.label}-webm`}
            src={source.webm}
            type="video/webm"
            media={source.media}
          />
        ))}
      {canLoad &&
        video.sources.map((source) => (
          <source
            key={`${source.label}-mp4`}
            src={source.mp4}
            type="video/mp4"
            media={source.media}
          />
        ))}
    </video>
  );
}
