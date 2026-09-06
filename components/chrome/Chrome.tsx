"use client";

import { useState } from "react";
import Image from "next/image";
import { MenuOverlay } from "./MenuOverlay";
import { useLenis } from "@/components/providers/SmoothScrollProvider";
import { SoundToggle } from "./SoundToggle";
import { SITE } from "@/lib/constants";

/**
 * Persistent floating UI. The right-hand controls use mix-blend-difference so
 * white chrome stays legible over both dark and light sections automatically.
 *
 * The logo mark is deliberately kept OUT of that blend layer — difference
 * blending would invert the navy and gold into something unrecognisable over
 * light panels. It sits on its own dark chip instead, so it stays readable and
 * never collides with section copy scrolling underneath it.
 */
export function Chrome() {
  const [menuOpen, setMenuOpen] = useState(false);
  const lenis = useLenis();

  const toTop = () =>
    lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <>
      {/* Logo — own layer, no blend mode. */}
      <div className="pointer-events-none fixed left-0 top-0 z-[96]">
        <div className="container py-4">
          <button
            onClick={toTop}
            aria-label={`${SITE.name} — back to top`}
            className="pointer-events-auto block transition-opacity duration-300 hover:opacity-80"
          >
            <span className="flex items-center justify-center rounded-xl border border-white/10 bg-ink/80 p-1.5 backdrop-blur-md">
              <Image
                src="/logo-mark.png"
                alt={`${SITE.name} logo`}
                width={256}
                height={256}
                priority
                sizes="44px"
                className="h-8 w-8 object-contain sm:h-9 sm:w-9"
              />
            </span>
          </button>
        </div>
      </div>

      {/* Top-bar controls */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[95] mix-blend-difference">
        <div className="container flex items-center justify-end py-5">
          <div className="pointer-events-auto flex items-center gap-2 text-white">
            <a
              href="#enquiry"
              className="pill border-white bg-white text-ink hover:bg-transparent hover:text-white"
            >
              Start a Project
            </a>
            <button
              onClick={() => setMenuOpen(true)}
              className="pill gap-2 border-white/40 text-white hover:bg-white/10"
              aria-label="Open menu"
            >
              Menu
              <span className="flex flex-col gap-[3px]">
                <span className="h-px w-3.5 bg-current" />
                <span className="h-px w-3.5 bg-current" />
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom-left sound toggle. No blend mode: difference blending inverted
          mid-element whenever the control straddled a dark/light section edge,
          which read as a broken blob. It carries its own dark chip instead. */}
      <div className="fixed bottom-5 left-5 z-[95]">
        <SoundToggle />
      </div>

      <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
