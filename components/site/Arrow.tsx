/** Small arrow after a link or button label. Decorative. */
export function Arrow({ to = "out" }: { to?: "out" | "right" | "down" }) {
  const d = { out: "M4 12L12 4M5 4h7v7", right: "M2 8h12M9 3l5 5-5 5", down: "M8 2v12M3 9l5 5 5-5" }[to];
  return (
    <svg className="ds-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
