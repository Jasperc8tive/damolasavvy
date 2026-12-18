"use client";

import { useEffect } from "react";

/**
 * The old portfolio homepage used in-page anchors (/#work, /#enquiry …).
 * Fragments never reach the server, so links people saved or shared are
 * forwarded here, in the browser, to the pages that replaced those sections.
 * Only live destinations are passed in.
 */
export function LegacyHashRedirect({ map }: { map: Record<string, string> }) {
  useEffect(() => {
    const to = map[window.location.hash];
    if (to) window.location.replace(to);
  }, [map]);
  return null;
}
