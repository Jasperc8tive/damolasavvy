/** A drawn opening with its labels and caption, and the title style beside it. */
import { SystemField } from "@/components/site/Artwork";

export function SystemPlate({
  state,
  callout,
  labels,
  caption,
}: {
  state: "open" | "broken" | "restored";
  callout?: string;
  labels: [left: string, right: string];
  caption: string;
}) {
  return (
    <figure className="ds-plate">
      <div className="ds-plate-art">
        <div className="ds-plate-labels" aria-hidden="true">
          <p className="ds-meta">{labels[0]}</p>
          <p className="ds-meta max-[479px]:hidden">{labels[1]}</p>
        </div>
        <SystemField state={state} callout={callout} />
      </div>
      <figcaption className="ds-note">{caption}</figcaption>
    </figure>
  );
}

/** Sets the last word of a title in italics, as the boards do. The words do not change. */
export function TitleWithEmphasis({ children }: { children: string }) {
  const at = children.lastIndexOf(" ") + 1;
  return (
    <>
      {children.slice(0, at)}
      <em>{children.slice(at)}</em>
    </>
  );
}
