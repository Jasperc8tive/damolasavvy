import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/**
 * Editorial cover motifs (Stage 07 graphic codes), drawn as SVG from the same
 * geometry as the Board 10.20.17 catalogue covers. Colours come from tokens
 * (inline styles, because SVG presentation attributes can't read CSS vars).
 *
 * - field:    Connected Field converging on one point
 * - broken:   Broken Connection (a gap between two points)
 * - grid:     Architecture Grid
 * - layers:   Intelligence Layers (six bands, e.g. the CGF layers)
 * - loop:     Learning Loop
 * - dialogue: Dialogue Field (Conversations)
 */
export type CoverMotif = "field" | "broken" | "grid" | "layers" | "loop" | "dialogue";

const line = (colour: string, extra: CSSProperties = {}): CSSProperties => ({
  // "quiet" lines follow --ds-cover-line, which light covers darken.
  stroke: colour === "quiet" ? "var(--ds-cover-line)" : `var(--ds-${colour})`,
  fill: "none",
  ...extra,
});
const dot = (colour: string): CSSProperties => ({ fill: `var(--ds-${colour})` });

const fieldYs = Array.from({ length: 17 }, (_, i) => 10 + i * 8.75);

function FieldLines({ broken = false }: { broken?: boolean }) {
  return (
    <>
      {fieldYs.map((y) => {
        const mirror = 160 - y;
        const d = broken
          ? `M0 ${y} Q80 ${y} 140 80 M180 80 Q240 ${mirror} 320 ${mirror}`
          : `M0 ${y} C85 ${y} 110 80 160 80 S240 ${mirror} 320 ${mirror}`;
        return <path key={y} d={d} style={line("graphite", { strokeWidth: 0.8 })} />;
      })}
    </>
  );
}

function Motif({ motif }: { motif: CoverMotif }) {
  switch (motif) {
    case "field":
      return (
        <>
          <FieldLines />
          <circle cx={160} cy={80} r={28} style={line("quiet")} />
          <circle cx={160} cy={80} r={5} style={dot("mark")} />
        </>
      );
    case "broken":
      return (
        <>
          <FieldLines broken />
          <path d="M140 80H180" style={line("mark", { strokeDasharray: "3 5" })} />
          <circle cx={140} cy={80} r={5} style={dot("heading")} />
          <circle cx={180} cy={80} r={5} style={dot("heading")} />
        </>
      );
    case "grid":
      return (
        <>
          {Array.from({ length: 17 }, (_, i) => (
            <path key={`v${i}`} d={`M${i * 20} 0V160`} style={line("graphite", { opacity: 0.5 })} />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <path key={`h${i}`} d={`M0 ${i * 20}H320`} style={line("graphite", { opacity: 0.5 })} />
          ))}
          <rect x={30} y={20} width={110} height={110} style={line("quiet")} />
          <rect x={165} y={20} width={125} height={48} style={line("quiet")} />
          <rect x={165} y={90} width={125} height={40} style={line("quiet")} />
          <circle cx={152} cy={80} r={5} style={dot("mark")} />
        </>
      );
    case "layers":
      return (
        <>
          {Array.from({ length: 6 }, (_, i) => (
            <rect
              key={i}
              x={24 + i * 14}
              y={10 + i * 26}
              width={272 - i * 28}
              height={18}
              style={{
                fill: "var(--ds-graphite)",
                fillOpacity: 0.35 + i * 0.12,
                stroke: "var(--ds-graphite-deep)",
                strokeWidth: 0.6,
              }}
            />
          ))}
        </>
      );
    case "loop":
      return (
        <>
          <circle cx={160} cy={80} r={60} style={line("graphite", { strokeDasharray: "3 4" })} />
          {[
            [160, 20],
            [212, 110],
            [108, 110],
          ].map(([cx, cy]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r={20} style={line("graphite-deep")} />
              <circle cx={cx} cy={cy} r={4} style={dot("mark")} />
            </g>
          ))}
        </>
      );
    case "dialogue":
      return (
        <>
          <FieldLines />
          <circle cx={75} cy={80} r={36} style={line("quiet")} />
          <circle cx={245} cy={80} r={36} style={line("quiet")} />
          <circle cx={160} cy={80} r={5} style={dot("mark")} />
        </>
      );
  }
}

/**
 * 16:9 cover panel. Decorative by default (hidden from assistive tech); pass
 * `label` only when the image carries meaning not given in nearby text.
 */
export function Cover({
  motif = "field",
  tone = "dark",
  meta,
  label,
  className,
}: {
  motif?: CoverMotif;
  tone?: "dark" | "light";
  meta?: string;
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn("ds-cover", tone === "light" && "ds-cover--light", className)}>
      {meta ? <p className="ds-meta">{meta}</p> : <span />}
      <svg
        viewBox="0 0 320 160"
        preserveAspectRatio="xMidYMid meet"
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        focusable="false"
      >
        <Motif motif={motif} />
      </svg>
    </div>
  );
}
