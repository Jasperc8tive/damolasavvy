"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Sparkle } from "lucide-react";
import { AudioPill } from "./AudioPill";
import { useLenis } from "@/components/providers/SmoothScrollProvider";
import { SITE } from "@/lib/constants";
import { cn } from "@/lib/cn";

// The assistant and the menu are split out of the first download: their code
// (and the assistant's answer text) loads on first hover, focus or open.
const loadAsk = () => import("./AskDamola");
const loadMenu = () => import("./MenuOverlay");
const AskDamola = dynamic(() => loadAsk().then((m) => m.AskDamola), { ssr: false });
const MenuOverlay = dynamic(() => loadMenu().then((m) => m.MenuOverlay), { ssr: false });

/**
 * Fixed header: name and role on the left, the assistant and the menu on the
 * right. No blend modes: once the page scrolls, the bar takes the canvas
 * colour behind a light blur so it stays legible over any section.
 */
export function Chrome() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Mount each panel the first time it is wanted, then keep it for exit animations.
  const [askMounted, setAskMounted] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const openAsk = () => {
    setAskMounted(true);
    setAskOpen(true);
  };
  const openMenu = () => {
    setMenuMounted(true);
    setMenuOpen(true);
  };
  const lenis = useLenis();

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
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[95] transition-[background-color,box-shadow] duration-300",
          scrolled ? "bg-glass shadow-[0_1px_0_var(--color-line)] backdrop-blur-md" : "bg-transparent"
        )}
      >
        <div className="container flex items-center justify-between gap-4 py-3 sm:py-4">
          <button
            type="button"
            onClick={toTop}
            aria-label={`${SITE.name}, back to top`}
            className="group flex min-w-0 cursor-pointer items-center gap-3 rounded-xl text-left"
          >
            <Image
              src="/logo-mark.png"
              alt=""
              width={256}
              height={256}
              priority
              sizes="40px"
              className="h-9 w-9 shrink-0 object-contain sm:h-10 sm:w-10"
            />
            <span className="truncate text-lg font-semibold tracking-tight sm:text-2xl">{SITE.name}</span>
            <span className="chip hidden md:inline-flex">{SITE.roles[0]}</span>
          </button>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={openAsk}
              onPointerEnter={loadAsk}
              onFocus={loadAsk}
              aria-haspopup="dialog"
              aria-label="Ask Damola"
              className="btn-ink min-h-[44px] px-4 sm:min-h-[52px] sm:px-6"
            >
              <span>
                Ask <span className="hidden sm:inline">Damola</span>
              </span>
              <Sparkle aria-hidden className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={openMenu}
              onPointerEnter={loadMenu}
              onFocus={loadMenu}
              aria-label="Open menu"
              aria-haspopup="dialog"
              className="btn-line h-11 w-11 min-h-0 bg-card px-0 sm:h-[52px] sm:w-[52px]"
            >
              <span aria-hidden className="flex flex-col gap-[5px]">
                <span className="h-[1.5px] w-5 bg-current" />
                <span className="h-[1.5px] w-5 bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className="fixed bottom-4 right-4 z-[94] sm:bottom-6 sm:right-6">
        <AudioPill />
      </div>

      {askMounted && <AskDamola open={askOpen} onClose={() => setAskOpen(false)} />}
      {menuMounted && (
        <MenuOverlay
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          onAsk={() => {
            setMenuOpen(false);
            openAsk();
          }}
        />
      )}
    </>
  );
}
