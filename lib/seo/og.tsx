/**
 * Open Graph image template in the DamolaSavvy style: forest ground, paper
 * type, Newsreader headline, Plex Mono metadata, the Connected Field motif
 * and the brass dot. Fonts are read from the installed @fontsource packages
 * (OFL), so nothing is fetched at build time.
 *
 * ImageResponse cannot read CSS variables; colours mirror Board 17 tokens.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/ds/taxonomy";

export const OG_SIZE = { width: 1200, height: 630 };

const FOREST = "#172D24";
const PAPER = "#F1EEE5";
const QUIET = "#CDD7C9";
const SAGE = "#648C76";
const BRASS = "#B79563";

const fontFile = (pkg: string, file: string) => path.join(process.cwd(), "node_modules", "@fontsource", pkg, "files", file);

async function fonts() {
  const [serif, mono] = await Promise.all([
    fs.readFile(fontFile("newsreader", "newsreader-latin-400-normal.woff")),
    fs.readFile(fontFile("ibm-plex-mono", "ibm-plex-mono-latin-400-normal.woff")),
  ]);
  return [
    { name: "Newsreader", data: serif, weight: 400 as const, style: "normal" as const },
    { name: "Plex Mono", data: mono, weight: 400 as const, style: "normal" as const },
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
          stroke={SAGE}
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
          background: FOREST,
          color: PAPER,
          padding: "64px 72px",
          fontFamily: "Newsreader",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 40, letterSpacing: -2 }}>
            DamolaSavvy<span style={{ color: BRASS }}>.</span>
          </div>
          <div style={{ display: "flex", fontFamily: "Plex Mono", fontSize: 20, letterSpacing: 2, color: QUIET }}>
            {eyebrow.toUpperCase()}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 40 }}>
          <div style={{ display: "flex", fontSize: size, lineHeight: 1.08, letterSpacing: -2, maxWidth: 700 }}>{title}</div>
          <FieldMotif />
        </div>
        <div style={{ display: "flex", fontFamily: "Plex Mono", fontSize: 18, letterSpacing: 2, color: QUIET }}>
          {`${BRAND.author.toUpperCase()} · ${BRAND.territory.toUpperCase()}`}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await fonts() },
  );
}
