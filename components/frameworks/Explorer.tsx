"use client";

import { useId, useState, type ReactNode } from "react";

export type ExplorerItem = {
  name: string;
  /** Position label, e.g. "01" or "L01". */
  code: string;
  /** Short line under the name ("strip" layout). */
  summary?: string;
  panel: ReactNode;
};

/**
 * Explorer for the ordered parts of a framework (Boards 10.20.10 and 11). It
 * is one ordered list, always in the canonical order, with exactly one item
 * open. Small screens open the panel under its button; wider screens place it
 * beside ("split") or below ("strip") the buttons. Without JavaScript every
 * panel is shown.
 */
export function Explorer({
  items,
  layout,
  dark = false,
}: {
  items: ExplorerItem[];
  layout: "split" | "strip";
  /** Dark panel on a light section. */
  dark?: boolean;
}) {
  const base = useId();
  const [open, setOpen] = useState(0);

  return (
    <>
      <noscript>
        <style>{`.ds-explorer{display:block!important}.ds-explorer-panel[hidden]{display:grid!important}`}</style>
      </noscript>
      <ol className="ds-explorer" data-layout={layout}>
        {items.map((item, i) => (
          <li key={item.name}>
            <h3>
              <button
                type="button"
                id={`${base}-button-${i}`}
                className="ds-explorer-btn"
                aria-expanded={open === i}
                aria-controls={`${base}-panel-${i}`}
                onClick={() => setOpen(i)}
              >
                <span className="ds-meta">{item.code}</span>
                <span className="ds-explorer-label flex-1">
                  {item.name}
                  {item.summary ? <small>{item.summary}</small> : null}
                </span>
                <span aria-hidden="true" className="ds-explorer-arrow">
                  ↗
                </span>
              </button>
            </h3>
            <div
              id={`${base}-panel-${i}`}
              role="region"
              aria-labelledby={`${base}-button-${i}`}
              className={dark ? "ds-explorer-panel ds-dark" : "ds-explorer-panel"}
              hidden={open !== i}
            >
              {item.panel}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
