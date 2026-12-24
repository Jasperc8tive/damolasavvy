/**
 * Open Graph image template: the homepage's elevation as plain silhouettes on
 * ivory, standing on ink (decision D17), with a Newsreader headline. The two
 * fonts in lib/seo/fonts/ are single weights cut from the same OFL files
 * next/font serves, because ImageResponse cannot read woff2.
 *
 * ImageResponse cannot read CSS variables; colours mirror styles/ds/tokens.css.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { ELEVATION } from "@/lib/ds/elevation";
import { BRAND } from "@/lib/ds/taxonomy";

export const OG_SIZE = { width: 1200, height: 630 };

const INK = "#141414";
const IVORY = "#F5F3EE";
const LIMESTONE = "#D9D7D2";
const GRAPHITE_DEEP = "#53524E";
const FOREST = "#34463E";

const GROUND = 96;
const TALLEST = Math.max(...ELEVATION.map((s) => s.height));

const fontFile = (file: string) => path.join(process.cwd(), "lib", "seo", "fonts", file);

async function fonts() {
  const [display, body] = await Promise.all([
    fs.readFile(fontFile("newsreader-300.woff")),
    fs.readFile(fontFile("manrope-500.woff")),
  ]);
  return [
    { name: "Newsreader", data: display, weight: 400 as const, style: "normal" as const },
    { name: "Manrope", data: body, weight: 400 as const, style: "normal" as const },
  ];
}

export async function renderOgImage({ eyebrow, title }: { eyebrow: string; title: string }) {
  const size = title.length > 70 ? 60 : title.length > 40 ? 74 : 92;
  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          background: IVORY,
          color: INK,
          fontFamily: "Newsreader",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: 64,
            bottom: GROUND,
            display: "flex",
            alignItems: "flex-end",
            gap: 6,
          }}
        >
          {ELEVATION.map((s, i) => (
            <div
              key={s.slug}
              style={{
                width: 44,
                height: Math.round((s.height / TALLEST) * 470),
                background: i === ELEVATION.length - 1 ? FOREST : LIMESTONE,
              }}
            />
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: GROUND,
            padding: "0 64px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: INK,
            color: IVORY,
          }}
        >
          <div style={{ display: "flex", fontSize: 36, letterSpacing: -1 }}>DamolaSavvy.</div>
          <div style={{ display: "flex", fontFamily: "Manrope", fontSize: 22, color: LIMESTONE }}>
            {`${BRAND.author}, ${BRAND.designation}`}
          </div>
        </div>
        <div style={{ position: "absolute", left: 64, top: 56, display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", fontFamily: "Manrope", fontSize: 24, color: GRAPHITE_DEEP }}>{eyebrow}</div>
          <div style={{ display: "flex", fontSize: size, lineHeight: 1.02, letterSpacing: -2.4, maxWidth: 760 }}>{title}</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await fonts() },
  );
}
