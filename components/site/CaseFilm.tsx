"use client";

/** The client's website across the full width of a project page. */
import { useRef } from "react";
import { PauseButton, Recording, useRecordings, type RecordingData } from "@/components/site/Recording";

export function CaseFilm({ title, trim, ...recording }: RecordingData & { title: string; trim?: string }) {
  const root = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useRecordings(root);
  return (
    <figure ref={root} className="ds-case-film ds-dark" data-tall={recording.tallPoster ? "" : undefined}>
      <div className="ds-frame" data-trim={trim}>
        <Recording {...recording} title={title} eager />
      </div>
      <figcaption>
        <span>Recorded from the {title} website</span>
        <PauseButton one playing={playing} onChange={setPlaying} />
      </figcaption>
    </figure>
  );
}
