"use client";

/**
 * Live silk behind a closing section. It stirs when the visitor scrolls or
 * moves the pointer and settles within a few seconds, so it never loops.
 * The still in styles/ds/platform.css (.ds-silk) shows first and instead.
 */
import { useEffect, useRef } from "react";
import { createSilk } from "@/lib/silk/silk";

const SETTLE = 4;

export function SilkPanel() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const panel = canvas.parentElement!;
    let silk: ReturnType<typeof createSilk> = null;
    let [raf, clock, stir, last, visible] = [0, 20, 0, 0, false];
    const light: [number, number] = [0.5, 0.5];
    const aim = [0.5, 0.5];

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      stir = Math.max(0, stir - dt / SETTLE);
      clock += dt * stir;
      for (const k of [0, 1]) light[k] += (aim[k] - light[k]) * (1 - Math.exp(-dt * 2.5));
      silk!.draw({ open: 0, time: clock, light });
      canvas.dataset.live = "";
      raf = visible && stir > 0 ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      stir = 1;
      if (raf || !visible || !silk) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const point = (e: PointerEvent) => {
      const box = panel.getBoundingClientRect();
      aim[0] = (e.clientX - box.left) / box.width;
      aim[1] = 1 - (e.clientY - box.top) / box.height;
      wake();
    };
    const size = () => silk?.resize(canvas.clientWidth, canvas.clientHeight, Math.min(1, Math.sqrt(1_000_000 / (canvas.clientWidth * canvas.clientHeight))));
    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !silk) {
          silk = createSilk(canvas);
          size();
        }
        wake();
      },
      { rootMargin: "100px" },
    );
    seen.observe(panel);
    const sized = new ResizeObserver(() => {
      size();
      wake();
    });
    sized.observe(canvas);
    addEventListener("scroll", wake, { passive: true });
    panel.addEventListener("pointermove", point, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
      sized.disconnect();
      removeEventListener("scroll", wake);
      panel.removeEventListener("pointermove", point);
    };
  }, []);
  return <canvas ref={ref} className="ds-silk-live" aria-hidden="true" />;
}
