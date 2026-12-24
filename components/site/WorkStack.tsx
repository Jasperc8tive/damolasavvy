"use client";

/**
 * The opening figure of /work/: one thin sheet per website, stacked. Point at
 * a name, or run the pointer down the stack, and it parts at that sheet. The
 * names are ordinary links to the projects below, so the figure is never the
 * only way in and works without JavaScript.
 */
import { useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

type Item = { slug: string; title: string; sheet: ReactNode };

const PITCH = 30;
const LIFT = 92;

export function WorkStack({ items }: { items: Item[] }) {
  const [open, setOpen] = useState(0);
  const height = LIFT + (items.length - 1) * PITCH + 224;

  function follow(e: PointerEvent<SVGSVGElement>) {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    const share = (e.clientY - box.top) / box.height;
    setOpen(Math.max(0, Math.min(items.length - 1, Math.floor(share * items.length))));
  }

  return (
    <div className="ds-stack-index" onPointerLeave={() => setOpen(0)}>
      <svg
        viewBox={`-146 ${-LIFT - 2} 377 ${height}`}
        className="ds-art"
        aria-hidden="true"
        focusable="false"
        onPointerMove={follow}
      >
        {items
          .map((item, i) => (
            <g key={item.slug} transform={`translate(0 ${i * PITCH})`}>
              <g
                className="ds-sheet"
                data-open={i === open || undefined}
                style={{ "--lift": i < open ? `${-LIFT}px` : "0px", "--deal": items.length - 1 - i } as CSSProperties}
              >
                {item.sheet}
              </g>
            </g>
          ))
          .reverse()}
      </svg>
      <nav aria-label="Websites in the showcase">
        <ul>
          {items.map((item, i) => (
            <li key={item.slug}>
              <a
                href={`#work-${item.slug}`}
                data-open={i === open || undefined}
                onPointerEnter={() => setOpen(i)}
                onFocus={() => setOpen(i)}
              >
                {item.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
