/**
 * Open Graph image template: kola wine ground, shell type, a Bodoni Moda
 * headline and Manrope for the small lines, with the Connected Field motif.
 * The two fonts in lib/seo/fonts/ are single weights cut from the same OFL
 * files next/font serves, because ImageResponse cannot read woff2.
 *
 * ImageResponse cannot read CSS variables; colours mirror styles/ds/tokens.css.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/ds/taxonomy";

export const OG_SIZE = { width: 1200, height: 630 };

const KOLA = "#3B0E1E";
const PAPER = "#F4F0EE";
const QUIET = "#E6DAD6";
const ROSE = "#9B6C76";
const BRASS = "#B48A5A";

const fontFile = (file: string) => path.join(process.cwd(), "lib", "seo", "fonts", file);

async function fonts() {
  const [display, body] = await Promise.all([
    fs.readFile(fontFile("bodoni-moda-400.woff")),
    fs.readFile(fontFile("manrope-500.woff")),
  ]);
  return [
    { name: "Bodoni Moda", data: display, weight: 400 as const, style: "normal" as const },
    { name: "Manrope", data: body, weight: 400 as const, style: "normal" as const },
  ];
}

function FieldMotif() {
  const ys = Array.from({ length: 17 }, (_, i) => 10 + i * 8.75);
  return (
    <svg width="420" height="210" viewBox="0 0 320 160">
      {ys.map((y) => (
        <path
          key={y}
          d={`M0 ${y} C85 ${y} 110 80 160 80 S240 ${160 - y} 320 ${160 - y}`}
          stroke={ROSE}
          strokeWidth="0.8"
          fill="none"
        />
      ))}
      <circle cx="160" cy="80" r="28" stroke={QUIET} fill="none" />
      <circle cx="160" cy="80" r="5" fill={BRASS} />
    </svg>
  );
}

export async function renderOgImage({ eyebrow, title }: { eyebrow: string; title: string }) {
  const size = title.length > 70 ? 60 : title.length > 40 ? 72 : 88;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: KOLA,
          color: PAPER,
          padding: "64px 72px",
          fontFamily: "Bodoni Moda",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 40, letterSpacing: -0.6 }}>
            DamolaSavvy<span style={{ color: BRASS }}>.</span>
          </div>
          <div style={{ display: "flex", fontFamily: "Manrope", fontSize: 24, color: QUIET }}>
            {eyebrow}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 40 }}>
          <div style={{ display: "flex", fontSize: size, lineHeight: 1.1, letterSpacing: -1.4, maxWidth: 700 }}>{title}</div>
          <FieldMotif />
        </div>
        <div style={{ display: "flex", fontFamily: "Manrope", fontSize: 22, color: QUIET }}>
          {`${BRAND.author}, ${BRAND.designation}`}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await fonts() },
  );
}
