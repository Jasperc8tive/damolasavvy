"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";

const TRACK = "/audio/ambient.mp3";
const TARGET_VOLUME = 0.55;
const FADE_MS = 800;

const TRACK_LABEL = "Nostalgia by Aiyo";

/**
 * Floating audio pill. Plays a looping ambient track with a smooth fade in and
 * out. Off by default; only starts on a user gesture, per browser autoplay
 * rules. Collapses to the play button on small screens.
 */
export function AudioPill({ className }: { className?: string }) {
  const [on, setOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<number | null>(null);

  const ensureAudio = () => {
    if (audioRef.current) return audioRef.current;
    const audio = new Audio(TRACK);
    audio.loop = true;
    audio.preload = "none";
    audio.volume = 0;
    audioRef.current = audio;
    return audio;
  };

  /** Smoothly ramp volume, then pause once silent. */
  const fadeTo = (target: number, onDone?: () => void) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fadeRef.current) cancelAnimationFrame(fadeRef.current);

    const start = audio.volume;
    const startedAt = performance.now();
    const step = (now: number) => {
      const t = Math.min((now - startedAt) / FADE_MS, 1);
      audio.volume = start + (target - start) * t;
      if (t < 1) {
        fadeRef.current = requestAnimationFrame(step);
      } else {
        fadeRef.current = null;
        onDone?.();
      }
    };
    fadeRef.current = requestAnimationFrame(step);
  };

  const toggle = async () => {
    const audio = ensureAudio();
    const next = !on;
    setOn(next);

    if (next) {
      try {
        await audio.play(); // user gesture satisfies autoplay policy
        fadeTo(TARGET_VOLUME);
      } catch {
        setOn(false); // playback was blocked
      }
    } else {
      fadeTo(0, () => audio.pause());
    }
  };

  useEffect(() => {
    return () => {
      if (fadeRef.current) cancelAnimationFrame(fadeRef.current);
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  return (
    <div
      className={cn(
        "on-ink flex items-center gap-3 rounded-2xl bg-ink p-1.5 pr-1.5 text-on-ink shadow-float sm:pr-5",
        className
      )}
    >
      <button
        type="button"
        onClick={toggle}
        aria-pressed={on ? "true" : "false"}
        aria-label={on ? `Pause ${TRACK_LABEL}` : `Play ${TRACK_LABEL}`}
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-veil transition-colors duration-200 hover:bg-veil-strong"
      >
        {on ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
      </button>
      <span className="hidden text-sm sm:inline" aria-live="polite">
        {on ? "Playing" : "Paused"}
      </span>
      <span aria-hidden className="hidden h-5 w-px bg-veil-strong sm:block" />
      <span className="hidden items-center gap-2 text-sm text-on-ink-muted sm:flex">
        <span aria-hidden className="flex h-3 items-end gap-[2px]">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn(
                "w-[2px] origin-bottom bg-current transition-transform duration-300",
                on ? "animate-pulse" : ""
              )}
              style={{ height: "12px", transform: on ? `scaleY(${[0.5, 0.8, 1][i]})` : "scaleY(0.3)" }}
            />
          ))}
        </span>
        {TRACK_LABEL}
      </span>
    </div>
  );
}
