"use client";

/**
 * A website recording over its still, and the hook that plays recordings only
 * while they are on screen. Used by the homepage and the /work/ showcase.
 * Recordings start paused for visitors who ask for reduced motion or data.
 */
import { useEffect, useState, type RefObject } from "react";
import { TALL, type VideoSource } from "@/lib/ds/recording";

export type RecordingData = { sources: VideoSource[]; poster?: string; tallPoster?: string; size?: readonly [width: number, height: number] };

export function Recording({ sources, poster, tallPoster, size = [1600, 742], title, eager = false }: RecordingData & { title: string; eager?: boolean }) {
  return (
    <>
      {poster ? (
        <picture>
          {tallPoster ? <source media={TALL} srcSet={tallPoster} width={780} height={1120} /> : null}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={poster}
            width={size[0]}
            height={size[1]}
            alt={`The ${title} website`}
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : undefined}
          />
        </picture>
      ) : null}
      <video
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        disablePictureInPicture
        onPlaying={(e) => e.currentTarget.setAttribute("data-playing", "")}
      >
        {sources.map((s) => (
          <source key={`${s.src}${s.media ?? ""}`} {...s} />
        ))}
      </video>
    </>
  );
}

/** `playing` is null until the browser has said what the visitor prefers. */
export function useRecordings(root: RefObject<HTMLElement | null>) {
  const [playing, setPlaying] = useState<boolean | null>(null);

  useEffect(() => {
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    setPlaying(!saveData && !matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    const videos = [...(root.current?.querySelectorAll("video") ?? [])];
    if (!playing) {
      videos.forEach((v) => v.pause());
      return;
    }
    const start = (video: HTMLVideoElement) => void video.play().catch(() => {});
    const waiting = new Map<HTMLVideoElement, AbortController>();
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          const video = target as HTMLVideoElement;
          waiting.get(video)?.abort();
          if (!isIntersecting) return video.pause();
          // The still comes first; on a slow connection the recording would hold it up.
          const still = video.parentElement?.querySelector("img");
          if (!still || still.complete) return start(video);
          const wait = new AbortController();
          waiting.set(video, wait);
          for (const done of ["load", "error"]) still.addEventListener(done, () => start(video), { once: true, signal: wait.signal });
        }),
      { threshold: 0.4 },
    );
    videos.forEach((v) => seen.observe(v));
    return () => {
      seen.disconnect();
      waiting.forEach((w) => w.abort());
    };
  }, [playing, root]);

  return [playing, setPlaying] as const;
}

/** One control for every recording in view (WCAG 2.2.2). */
export function PauseButton({ playing, onChange, one }: { playing: boolean | null; onChange: (next: boolean) => void; one?: boolean }) {
  if (playing === null) return null;
  return (
    <button type="button" className="ds-btn ds-btn--ghost" onClick={() => onChange(!playing)}>
      {playing ? "Pause" : "Play"} {one ? "recording" : "recordings"}
    </button>
  );
}
