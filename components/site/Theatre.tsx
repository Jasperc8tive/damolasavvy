"use client";

/**
 * The homepage opening (decision D16): one length of kola silk. The headline
 * hangs on a silk curtain; scrolling parts it on a client's website, each next
 * website is drawn across as printed cloth, and the silk closes on a client's
 * own words. Scrolling itself is never taken over: the stage is pinned with
 * position: sticky and follows the page's real scroll position.
 *
 * Without scripting, with reduced motion, or on a very short screen, the same
 * markup is an ordinary page: a silk still, then the websites one after another.
 * Without WebGL the curtain is the still, and websites are wiped on instead.
 */
import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import Link from "next/link";
import { createSilk, type Silk } from "@/lib/silk/silk";
import { Arrow } from "@/components/site/Arrow";

export type Film = {
  slug: string;
  title: string;
  href: string;
  industry: string;
  /** Wide and tall recordings, without their extension, and a still for each. */
  wide: string;
  tall: string;
  widePoster: string;
  tallPoster: string;
};

/** Matches the pinned layout in styles/ds/home.css. */
const PINNED = "(scripting: enabled) and (prefers-reduced-motion: no-preference) and (min-height: 520px)";
/** Scroll distance for one change, in screens. Matches --step in home.css. */
const STEP = 1.15;
const PHONE = "(max-width: 767px)";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => (n < 0.5 ? 4 * n * n * n : 1 - (-2 * n + 2) ** 3 / 2);
/** Each step: the change, then a rest on the finished picture. */
const change = (n: number) => ease(clamp((n - 0.06) / 0.68));

export function Theatre({ films, hero, words }: { films: Film[]; hero: ReactNode; words?: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState<boolean | null>(null);
  const play = useRef(true);
  const spoken = !!words;
  const acts = films.length + (spoken ? 1 : 0);

  useEffect(() => {
    const section = root.current!;
    const cloth = canvas.current!;
    const pinned = matchMedia(PINNED);
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    let stop = () => {};

    function start() {
      stop();
      if (!pinned.matches) {
        setPlaying(null);
        return;
      }
      play.current = !saveData;
      setPlaying(play.current);

      const frames = [...section.querySelectorAll<HTMLElement>(".ds-act")];
      const screens = frames.map((f) => f.querySelector<HTMLElement>(".ds-film")!);
      const videos = screens.map((s) => s.querySelector("video")!);
      const stills = screens.map((s) => s.querySelector("img")!);
      const silk: Silk | null = createSilk(cloth);
      section.toggleAttribute("data-silk", !!silk);

      let [width, height] = [0, 0];
      const measure = () => {
        [width, height] = [cloth.clientWidth, cloth.clientHeight];
        // Soft folds hide the lower resolution; a printed website does not, so it stays near 1.
        silk?.resize(width, height, Math.min(1, Math.sqrt(1_500_000 / (width * height))));
      };
      measure();

      const travel = () => clamp(-section.getBoundingClientRect().top / (section.offsetHeight - innerHeight)) * acts;
      let shown = travel();
      let clock = 0;
      let last = performance.now();
      let raf = 0;
      let visible = true;
      let stage = "";
      const onStage = new Set<number>();
      const light: [number, number] = [0.5, 0.5];
      const aim: [number, number] = [0.5, 0.5];

      const setStage = (next: string, base: number, caption: number) => {
        const key = `${next}/${base}/${caption}`;
        if (key === stage) return;
        stage = key;
        section.dataset.scene = next;
        frames.forEach((f, i) => {
          f.toggleAttribute("data-shown", i === base);
          f.toggleAttribute("data-named", i === caption);
        });
      };

      const tick = (now: number) => {
        raf = 0;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const target = travel();
        // The cloth has weight: it follows the page a moment behind.
        shown += (target - shown) * (1 - Math.exp(-dt * 7));
        if (Math.abs(target - shown) < 0.0005) shown = target;
        if (play.current) clock += dt;
        for (const k of [0, 1]) light[k] += (aim[k] - light[k]) * (1 - Math.exp(-dt * 2.5));

        const step = Math.min(acts - 1, Math.floor(shown));
        const t = change(shown - step);
        const opening = step === 0;
        const closing = spoken && step === films.length;
        const next = opening || closing ? -1 : step;
        const base = opening ? 0 : closing ? films.length - 1 : t >= 1 ? step : step - 1;
        const caption = opening ? (t > 0.72 ? 0 : -1) : closing ? (t < 0.2 ? base : -1) : t > 0.5 ? step : step - 1;
        const scene = opening && t < 0.72 ? "opening" : closing && t > 0.8 ? "words" : "films";
        setStage(scene, base, caption);
        section.style.setProperty("--open", (opening ? t : closing ? 1 - t : 1).toFixed(4));
        section.style.setProperty("--leave", (opening ? t : 1).toFixed(4));
        section.style.setProperty("--through", clamp((shown - 0.6) / (films.length - 0.6)).toFixed(4));

        const drawing = next >= 0 && t > 0 && t < 1;
        section.toggleAttribute("data-past", section.getBoundingClientRect().bottom < 90);
        videos.forEach((v, i) => {
          const near = i === base || (drawing && i === next);
          if (near && play.current && (i > 0 || shown > 0.02)) {
            if (v.paused) {
              // A website always comes on stage from its own beginning.
              if (!onStage.has(i) && v.currentTime) v.currentTime = 0;
              v.play().catch(() => {});
            }
            onStage.add(i);
          } else {
            if (!v.paused) v.pause();
            if (!near) onStage.delete(i);
          }
          if (!silk) screens[i].style.clipPath = drawing && i === next ? `inset(0 0 0 ${100 - t * 100}%)` : "";
          if (!silk) frames[i].toggleAttribute("data-over", drawing && i === next);
        });

        let cloths = false;
        if (silk) {
          if ((opening && t < 1) || (closing && t > 0)) {
            silk.draw({ open: opening ? t : 1 - t, time: clock, light });
            cloths = true;
          } else if (drawing) {
            const film = videos[next].readyState >= 2 && videos[next].videoWidth ? videos[next] : stills[next];
            const s = screens[next];
            silk.draw({ drawn: t, film, time: clock, light, box: { x: 0, y: s.offsetTop, width, height: s.offsetHeight } });
            cloths = true;
          }
        }
        cloth.style.visibility = cloths ? "visible" : "hidden";

        const settled = shown === target && !drawing && (!play.current || !cloths);
        if (visible && !settled) raf = requestAnimationFrame(tick);
      };
      const wake = () => {
        if (raf || !visible) return;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      };
      const point = (e: PointerEvent) => {
        aim[0] = e.clientX / innerWidth;
        aim[1] = 1 - e.clientY / innerHeight;
      };
      const seen = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake();
        else videos.forEach((v) => v.pause());
        if (!visible) section.toggleAttribute("data-past", entry.boundingClientRect.top < 0);
      });
      seen.observe(section);
      const sized = new ResizeObserver(() => {
        measure();
        wake();
      });
      sized.observe(cloth);
      addEventListener("scroll", wake, { passive: true });
      section.addEventListener("pointermove", point, { passive: true });
      section.addEventListener("ds-play", wake);
      wake();

      stop = () => {
        cancelAnimationFrame(raf);
        seen.disconnect();
        sized.disconnect();
        removeEventListener("scroll", wake);
        section.removeEventListener("pointermove", point);
        section.removeEventListener("ds-play", wake);
        videos.forEach((v) => v.pause());
        delete section.dataset.scene;
        section.removeAttribute("data-silk");
      };
    }

    start();
    pinned.addEventListener("change", start);
    return () => {
      pinned.removeEventListener("change", start);
      stop();
    };
  }, [acts, films.length, spoken]);

  /** A link reached by keyboard brings its website on stage. */
  function onFocus(e: FocusEvent, act: number) {
    const section = root.current!;
    if (!section.dataset.scene || !(e.target as HTMLElement).matches(":focus-visible")) return;
    const travel = section.offsetHeight - innerHeight;
    scrollTo({ top: section.offsetTop + (travel * (act + (act < 0 ? 1 : 0.9))) / acts, behavior: "instant" });
  }

  return (
    <section ref={root} className="ds-theatre ds-dark" style={{ "--acts": acts, "--step": STEP } as object} aria-labelledby="home-title">
      <div className="ds-theatre-pin">
        <div className="ds-theatre-still" aria-hidden="true" />
        <canvas ref={canvas} className="ds-theatre-cloth" aria-hidden="true" />
        <div className="ds-theatre-hero" onFocus={(e) => onFocus(e, -1)}>
          {hero}
        </div>
        {films.map((film, i) => (
          <article key={film.slug} className="ds-act" data-shown={i === 0 ? "" : undefined} onFocus={(e) => onFocus(e, i)}>
            <div className="ds-film">
              <picture>
                <source media={PHONE} srcSet={film.tallPoster} width={780} height={1120} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={film.widePoster} width={1600} height={742} alt={`The ${film.title} website`} loading={i ? "lazy" : "eager"} />
              </picture>
              <video
                muted
                loop
                playsInline
                preload="none"
                aria-hidden="true"
                tabIndex={-1}
                disablePictureInPicture
                onPlaying={(e) => e.currentTarget.setAttribute("data-playing", "")}
              >
                {(["webm", "mp4"] as const).flatMap((ext) => [
                  <source key={`tall${ext}`} src={`${film.tall}.${ext}`} type={`video/${ext}`} media={PHONE} />,
                  <source key={ext} src={`${film.wide}.${ext}`} type={`video/${ext}`} />,
                ])}
              </video>
            </div>
            <div className="ds-act-name">
              <h2>
                <Link href={film.href}>
                  <span>{film.title}</span>
                </Link>
              </h2>
              <p>{film.industry}</p>
              <span className="ds-act-view" aria-hidden="true">
                View project <Arrow />
              </span>
            </div>
          </article>
        ))}
        {words ? <div className="ds-theatre-words">{words}</div> : null}
        <div className="ds-theatre-thread" aria-hidden="true" />
        {playing === null ? null : (
          <button
            type="button"
            className="ds-theatre-pause"
            onClick={() => {
              play.current = !playing;
              setPlaying(play.current);
              root.current!.dispatchEvent(new Event("ds-play"));
            }}
          >
            {playing ? "Pause motion" : "Play motion"}
          </button>
        )}
      </div>
    </section>
  );
}
