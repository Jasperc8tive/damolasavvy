"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectVideo } from "@/content/projects";
import { cn } from "@/lib/cn";

type Props = {
  video: ProjectVideo;
  className?: string;
  /**
   * When to attach the sources.
   * - "near" (default): as the frame approaches the viewport.
   * - "idle": above-the-fold use. The poster paints at once; the video
   *   attaches only after the page has loaded and the main thread is idle,
   *   so it never competes with the HTML, CSS, fonts and JS.
   * - "now": on mount, for frames opened by the visitor (the case dialog).
   */
  load?: "near" | "idle" | "now";
  /**
   * "card" frames are about half the viewport wide on desktop, so they take
   * the 1120px file there instead of the 1600px one (roughly 40% fewer bytes).
   */
  size?: "full" | "card";
};

/** Run `fn` once the page has finished loading and the browser is idle. */
function afterLoadIdle(fn: () => void) {
  let idleId: number | undefined;
  let timeoutId: number | undefined;
  const schedule = () => {
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(fn, { timeout: 2500 });
    } else {
      timeoutId = setTimeout(fn, 600) as unknown as number;
    }
  };
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
  return () => {
    window.removeEventListener("load", schedule);
    if (idleId !== undefined) window.cancelIdleCallback(idleId);
    if (timeoutId !== undefined) clearTimeout(timeoutId);
  };
}

/**
 * Lazy, performance-first project video. Sources are not attached until the
 * frame nears the viewport (or the page is idle), then playback starts only
 * while the frame is visible.
 */
export function VideoReveal({ video, className, load = "near", size = "full" }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const shouldPlayRef = useRef(false);
  const didAttachSourcesRef = useRef(load === "now");
  const [canLoad, setCanLoad] = useState(load === "now");

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const cleanups: Array<() => void> = [];

    const attach = () => {
      if (didAttachSourcesRef.current) return;
      didAttachSourcesRef.current = true;
      setCanLoad(true);
    };

    if (load === "idle") {
      cleanups.push(afterLoadIdle(attach));
    } else if (load === "near") {
      const preloadObserver = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          attach();
          preloadObserver.disconnect();
        },
        { rootMargin: "300px 0px", threshold: 0 }
      );
      preloadObserver.observe(element);
      cleanups.push(() => preloadObserver.disconnect());
    }

    const playbackObserver = new IntersectionObserver(
      ([entry]) => {
        shouldPlayRef.current = entry.isIntersecting;
        if (!didAttachSourcesRef.current) return;
        if (entry.isIntersecting) element.play().catch(() => {});
        else element.pause();
      },
      { threshold: 0.35 }
    );
    playbackObserver.observe(element);
    cleanups.push(() => playbackObserver.disconnect());

    return () => cleanups.forEach((c) => c());
  }, [load]);

  useEffect(() => {
    const element = ref.current;
    if (!element || !canLoad) return;

    element.load();
    if (shouldPlayRef.current) {
      element.play().catch(() => {});
    }
  }, [canLoad]);

  const sources = video.sources.map((source) => {
    if (size !== "card" || source.label !== "desktop") return source;
    const tablet = video.sources.find((s) => s.label === "tablet");
    return tablet ? { ...source, webm: tablet.webm, mp4: tablet.mp4 } : source;
  });

  return (
    <video
      ref={ref}
      className={cn("h-full w-full object-cover", className)}
      poster={canLoad || load !== "near" ? video.poster : undefined}
      muted
      loop
      playsInline
      preload={canLoad ? "metadata" : "none"}
      tabIndex={-1}
      disablePictureInPicture
      aria-hidden
    >
      {canLoad &&
        sources.map((source) => (
          <source
            key={`${source.label}-webm`}
            src={source.webm}
            type="video/webm"
            media={source.media}
          />
        ))}
      {canLoad &&
        sources.map((source) => (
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
