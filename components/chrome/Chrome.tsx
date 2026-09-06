"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { MenuOverlay } from "./MenuOverlay";
import { useLenis } from "@/components/providers/SmoothScrollProvider";
import { SoundToggle } from "./SoundToggle";
import { SITE } from "@/lib/constants";
import { cn } from "@/lib/cn";

/**
 * Persistent floating UI. The right-hand controls use mix-blend-difference so
 * white chrome stays legible over both dark and light sections automatically.
 *
 * The logo mark is deliberately kept OUT of that blend layer — difference
 * blending would invert the navy and gold into something unrecognisable over
 * light panels. It is a transparent PNG, so it composites correctly on both
 * tones without any backdrop of its own.
 */
export function Chrome() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lenis = useLenis();

  /**
   * Once the page moves, put a soft scrim behind the chrome. Without it the
   * logo and CTA sit directly on top of section copy as it scrolls past — a
   * solid mark over running text reads as a collision, not as an overlay.
   */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toTop = () =>
    lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <>
      <div
        aria-hidden
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-[94] h-[76px] transition-opacity duration-500",
          scrolled ? "opacity-100" : "opacity-0"
        )}
        style={{
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          maskImage: "linear-gradient(to bottom, #000 55%, transparent)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 55%, transparent)",
        }}
      />

      {/* Logo — own layer, no blend mode. */}
      <div className="pointer-events-none fixed left-0 top-0 z-[96]">
        <div className="container py-4">
          <button
            onClick={toTop}
            aria-label={`${SITE.name} — back to top`}
            className="pointer-events-auto block transition-opacity duration-300 hover:opacity-80"
          >
            <Image
              src="/logo-mark.png"
              alt={`${SITE.name} logo`}
              width={256}
              height={256}
              priority
              sizes="44px"
              className="h-10 w-10 object-contain sm:h-11 sm:w-11"
            />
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

      {/* Bottom-left sound toggle */}
      <div className="fixed bottom-5 left-5 z-[95] mix-blend-difference">
        <div className="text-white">
          <SoundToggle />
        </div>
      </div>

      <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
