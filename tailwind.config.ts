import type { Config } from "tailwindcss";

/**
 * Every colour and face resolves to a token declared at :root in
 * app/globals.css — no literals here.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./content/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.25rem", md: "2rem", xl: "2.5rem" },
      screens: { "2xl": "1440px" },
    },
    extend: {
      colors: {
        canvas: "var(--color-canvas)",
        card: "var(--color-card)",
        chip: "var(--color-chip)",
        "chip-strong": "var(--color-chip-strong)",
        ink: "var(--color-ink)",
        "ink-soft": "var(--color-ink-soft)",
        muted: "var(--color-muted)",
        quiet: "var(--color-quiet)",
        ghost: "var(--color-ghost)",
        line: "var(--color-line)",
        "line-strong": "var(--color-line-strong)",
        accent: "var(--color-accent)",
        "accent-soft": "var(--color-accent-soft)",
        "on-ink": "var(--color-on-ink)",
        "on-ink-muted": "var(--color-on-ink-muted)",
        scrim: "var(--color-scrim)",
        glass: "var(--color-glass)",
        "veil-soft": "var(--color-veil-soft)",
        veil: "var(--color-veil)",
        "veil-strong": "var(--color-veil-strong)",
        success: "var(--color-success)",
        danger: "var(--color-danger)",
        /* DamolaSavvy platform tokens (Board 10.20.17): bg-ds-forest, text-ds-ink… */
        ds: {
          forest: "var(--ds-forest)",
          paper: "var(--ds-paper)",
          green: "var(--ds-green)",
          ink: "var(--ds-ink)",
          sage: "var(--ds-sage)",
          quiet: "var(--ds-quiet)",
          brass: "var(--ds-brass)",
          earth: "var(--ds-earth)",
          bg: "var(--ds-bg)",
          text: "var(--ds-text)",
          heading: "var(--ds-heading)",
          muted: "var(--ds-muted)",
          border: "var(--ds-border)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        sans: ["var(--font-body)"],
        "ds-display": ["var(--ds-display)"],
        "ds-body": ["var(--ds-body)"],
        "ds-mono": ["var(--ds-mono)"],
      },
      maxWidth: {
        "ds-site": "var(--ds-site)",
        "ds-reading": "var(--ds-reading)",
      },
      gap: {
        "ds-gutter": "var(--ds-gutter)",
      },
      padding: {
        "ds-section": "var(--ds-section)",
      },
      fontSize: {
        // One family, two voices: 600 heads with tight tracking, 300 body set large.
        hero: ["clamp(3.25rem, 9vw, 8.25rem)", { lineHeight: "0.92", letterSpacing: "-0.04em" }],
        section: ["clamp(2.5rem, 6.4vw, 5.5rem)", { lineHeight: "1", letterSpacing: "-0.03em" }],
        title: ["clamp(1.75rem, 3.1vw, 2.75rem)", { lineHeight: "1.08", letterSpacing: "-0.02em" }],
        lead: ["clamp(1.25rem, 1.9vw, 1.875rem)", { lineHeight: "1.3", letterSpacing: "-0.01em" }],
        "body-lg": ["clamp(1.0625rem, 1.25vw, 1.3125rem)", { lineHeight: "1.5", letterSpacing: "-0.005em" }],
        figure: ["clamp(2.5rem, 4.6vw, 4rem)", { lineHeight: "1", letterSpacing: "-0.03em" }],
      },
      spacing: {
        section: "clamp(6rem, 13vh, 10rem)",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        float: "var(--shadow-float)",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.16, 1, 0.3, 1)",
        quart: "cubic-bezier(0.76, 0, 0.24, 1)",
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        rise: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "word-in": {
          from: { opacity: "0", transform: "translateY(40%)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "dot-pulse": {
          "0%, 80%, 100%": { opacity: "0.25" },
          "40%": { opacity: "1" },
        },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
        rise: "rise 0.8s cubic-bezier(0.16,1,0.3,1) both",
        "word-in": "word-in 0.6s cubic-bezier(0.16,1,0.3,1) both",
        "dot-pulse": "dot-pulse 1.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
