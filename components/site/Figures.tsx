/**
 * Figures for the three parts of the intellectual platform. Names, order and
 * wording follow content/frameworks/ and lib/ds/taxonomy.ts; nothing is added.
 * The interfaces are a real list, so they need no text alternative. The two
 * drawings are images with a written description.
 */
import { BRAND } from "@/lib/ds/taxonomy";

/** Two responsibilities, and the place where the line between them may break. */
export function InterfacesFigure({ interfaces }: { interfaces: string[] }) {
  return (
    <ul className="ds-gaps">
      {interfaces.map((name) => {
        const [from, to] = name.split("–");
        return (
          <li key={name}>
            <span>{from}</span>
            <i aria-hidden="true" />
            <span className="sr-only"> to </span>
            <span>{to}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** Six sheets, the first at the base, and the loop that returns to it. */
export function LayersFigure({ layers }: { layers: string[] }) {
  const y = (i: number) => 420 - i * 68;
  return (
    <svg
      viewBox="0 0 600 520"
      className="ds-figure"
      role="img"
      aria-label={`Six layers, each resting on the one below: ${layers.join(", ")}. A dashed line leads from the last back to the first.`}
    >
      {layers.map((name, i) => (
        <g key={name}>
          <path d={`M190 ${y(i) - 46}L350 ${y(i)} 190 ${y(i) + 46} 30 ${y(i)}Z`} className="sheet" data-base={i === 0 || undefined} />
          <path d={`M350 ${y(i)}H404`} className="rule" />
          <text x={414} y={y(i) + 8}>
            {name}
          </text>
        </g>
      ))}
      <path d={`M30 ${y(5)}H12V${y(0)}H30`} className="loop" />
      <circle cx={190} cy={y(0)} r={5} className="point on-base" />
    </svg>
  );
}

/** One understanding of the customer, carried into five decisions. */
export function ThinkingFigure() {
  const decisions = ["Value", "Brand", "Content", "Search", "Experience"];
  const y = (i: number) => 60 + i * 88;
  return (
    <svg
      viewBox="0 0 600 470"
      className="ds-figure"
      role="img"
      aria-label={`${BRAND.territory}: customer knowledge leads to decisions about ${decisions.join(", ").toLowerCase()}.`}
    >
      {decisions.map((name, i) => (
        <g key={name}>
          <path d={`M96 236C250 236 230 ${y(i)} 396 ${y(i)}`} className="rule" />
          <circle cx={400} cy={y(i)} r={3.5} className="point" />
          <text x={418} y={y(i) + 8}>
            {name}
          </text>
        </g>
      ))}
      <circle cx={96} cy={236} r={46} className="sheet" />
      <circle cx={96} cy={236} r={5} className="point" />
      <text x={96} y={320} textAnchor="middle">
        Customer
      </text>
      <text x={96} y={348} textAnchor="middle">
        knowledge
      </text>
    </svg>
  );
}
