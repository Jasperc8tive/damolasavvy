import type { Config } from "tailwindcss";

const COLOURS = [
  "ink",
  "ivory",
  "limestone",
  "graphite",
  "graphite-deep",
  "forest",
  "white",
  "bg",
  "text",
  "heading",
  "muted",
  "border",
  "mark",
];

/** Every value resolves to a token in styles/ds/tokens.css: no literals here. */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { ds: Object.fromEntries(COLOURS.map((name) => [name, `var(--ds-${name})`])) },
      fontFamily: {
        "ds-display": ["var(--ds-display)"],
        "ds-body": ["var(--ds-body)"],
        "ds-mono": ["var(--ds-mono)"],
      },
      gap: { "ds-gutter": "var(--ds-gutter)" },
    },
  },
  plugins: [],
};

export default config;
