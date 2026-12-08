import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt =
  "Damola Doyin, website developer and digital experience designer. Designed to perform.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// ImageResponse cannot read CSS variables; these mirror the :root tokens.
const CANVAS = "#FAFAF8";
const INK = "#1C1B19";
const MUTED = "#6B6862";
const CHIP = "#ECEAE5";

export default function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: CANVAS,
          padding: "72px",
          color: INK,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>Damola Doyin</div>
          <div style={{ fontSize: 26, background: CHIP, borderRadius: 8, padding: "6px 14px", color: INK }}>
            Website Developer
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 132, fontWeight: 700, lineHeight: 0.92, letterSpacing: -6 }}>
            Designed to perform.
          </div>
          <div style={{ fontSize: 36, marginTop: 32, color: MUTED, maxWidth: 900 }}>
            I build strategic digital experiences for ambitious brands ready to grow.
          </div>
        </div>

        <div style={{ fontSize: 26, color: MUTED }}>Lagos, Nigeria</div>
      </div>
    ),
    { ...size }
  );
}
