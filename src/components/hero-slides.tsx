"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";

export type Slide = { src: string; place: string; position?: string };

const INTERVAL = 6500;

/**
 * Background slideshow: photos crossfade with a slow zoom ("Ken Burns").
 * Pauses on hover/focus and when the visitor prefers reduced motion; the
 * pause button and dots keep it accessible.
 */
export function HeroSlides({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useSyncExternalStore(subscribeMotion, () => motionQuery().matches, () => false);

  useEffect(() => {
    if (paused || reduced || slides.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), INTERVAL);
    return () => clearInterval(id);
  }, [paused, reduced, slides.length]);

  return (
    <>
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden>
        {slides.map((s, i) => (
          <div
            key={s.src}
            className={`absolute inset-0 transition-opacity duration-[1600ms] ease-in-out ${i === index ? "opacity-100" : "opacity-0"}`}
          >
            <Image
              src={s.src}
              alt=""
              fill
              priority={i === 0}
              loading={i === 0 ? undefined : "lazy"}
              sizes="100vw"
              quality={85}
              className={`object-cover ${i === index && !reduced ? "animate-kenburns" : ""}`}
              style={{ objectPosition: s.position ?? "center" }}
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/45 to-transparent rtl:bg-gradient-to-l" />
      </div>

      <div className="absolute bottom-32 end-5 z-10 flex items-center gap-3 text-white sm:bottom-36 sm:end-8" dir="ltr">
        <p className="hidden text-sm text-white/85 sm:block">
          <span className="tabular me-2 text-white/60">{String(index + 1).padStart(2, "0")}/{String(slides.length).padStart(2, "0")}</span>
          {slides[index]?.place}
        </p>
        <div className="flex items-center gap-1.5">
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              aria-label={s.place}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full transition-all ${i === index ? "w-6 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play slideshow" : "Pause slideshow"}
          className="grid size-7 place-items-center rounded-full bg-white/15 backdrop-blur transition hover:bg-white/25"
        >
          {paused ? <Play size={12} /> : <Pause size={12} />}
        </button>
      </div>
    </>
  );
}

const motionQuery = () => window.matchMedia("(prefers-reduced-motion: reduce)");
function subscribeMotion(cb: () => void) {
  const mq = motionQuery();
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
