"use client";

/** Holds a group of website recordings and the one button that pauses them. */
import { useRef, type ReactNode } from "react";
import { PauseButton, useRecordings } from "@/components/site/Recording";

export function Exhibit({ head, children }: { head: ReactNode; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useRecordings(root);
  return (
    <div ref={root}>
      <div className="ds-wrap ds-exhibit-head">
        {head}
        <PauseButton playing={playing} onChange={setPlaying} />
      </div>
      {children}
    </div>
  );
}
