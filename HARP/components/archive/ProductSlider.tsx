"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Img } from "@/components/media/Img";
import { PixelButton } from "@/components/ui/PixelButton";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "@/components/ui/Icons";
import type { Slide } from "@/content/types";
import { resolveMedia } from "@/lib/assets";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/cn";

const DURATION = 6; // seconds per slide

function SlideVideo({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    void v.play().catch(() => {});
  }, [src]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      aria-hidden="true"
      className="h-full w-full object-cover"
    />
  );
}

/** A12 — autoplaying showcase slider: crossfade + slow zoom, prominent embedded CTAs, labeled segmented progress bars, pause on hover/focus. */
export function ProductSlider({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const n = slides.length;
  const s = slides[i]!;
  const posterSrc = s.src ?? resolveMedia(s.assetId).src ?? undefined;
  const go = (d: number) => setI((v) => (v + d + n) % n);

  return (
    <section
      id="hero-slider"
      aria-roledescription="carousel"
      aria-label="Featured capabilities and programs"
      className="container-x py-2 md:py-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-black text-white md:aspect-[16/8.2]">
        <AnimatePresence initial={false}>
          <motion.div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}: ${s.title}`}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease }}
          >
            {s.videoSrc && !reduce ? (
              <SlideVideo src={s.videoSrc} poster={posterSrc} />
            ) : (
              <Img src={s.src} assetId={s.assetId} alt={s.title} tone="dark" sizes="100vw" />
            )}
            <div className="absolute inset-0 bg-gradient-to-tr from-black/85 via-black/35 to-black/15" />

            {/* Slide text + prominent embedded CTAs */}
            <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-start gap-4 p-6 pb-20 md:p-12 md:pb-24">
              <h2 className="text-[clamp(2.1rem,3.8vw,3.35rem)] font-medium leading-[1.1] tracking-[-0.04em]">
                {s.title}
              </h2>
              <p className="max-w-[46ch] text-[15px] leading-[1.45] text-white/80 md:text-[16px]">
                {s.body}
              </p>

              {(s.href || s.secondaryCta) && (
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  {s.href && (
                    <PixelButton href={s.href} variant="accent">
                      <span className="inline-flex items-center gap-2">
                        {s.ctaLabel ?? "Explore"}
                        <ArrowUpRight className="size-4" />
                      </span>
                    </PixelButton>
                  )}
                  {s.secondaryCta && (
                    <Link
                      href={s.secondaryCta.href}
                      className="inline-flex h-12 items-center gap-2 rounded-full border border-white/30 bg-black/45 px-5 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-white backdrop-blur-md transition-colors duration-300 hover:border-white hover:bg-white/15"
                    >
                      {s.secondaryCta.label}
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Top-right slide step indicator & quick arrows */}
        <div className="absolute right-5 top-5 z-20 flex items-center gap-2 md:right-8 md:top-8">
          <span className="mr-1 font-mono text-[11px] tabular-nums text-white/70">
            0{i + 1} / 0{n}
          </span>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => go(-1)}
            className="grid size-9 place-items-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md transition-colors hover:border-white hover:bg-white/15"
          >
            <ArrowLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => go(1)}
            className="grid size-9 place-items-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md transition-colors hover:border-white hover:bg-white/15"
          >
            <ArrowRight className="size-4" />
          </button>
        </div>

        {/* Bottom labeled progress tabs for instant navigation */}
        <div className="absolute inset-x-6 bottom-5 z-20 flex gap-3 md:inset-x-12 md:bottom-6" role="tablist" aria-label="Choose slide">
          {slides.map((slide, idx) => {
            const active = idx === i;
            return (
              <button
                key={`${slide.title}-${idx}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Slide ${idx + 1}: ${slide.title}`}
                onClick={() => setI(idx)}
                className="group flex flex-1 flex-col gap-1.5 text-left outline-none"
              >
                <span
                  className={cn(
                    "hidden font-mono text-[10.5px] uppercase tracking-[0.06em] transition-colors md:block",
                    active ? "text-accent" : "text-white/55 group-hover:text-white/85"
                  )}
                >
                  0{idx + 1} · {slide.title}
                </span>
                <span className="relative block h-[2px] w-full overflow-hidden bg-white/25">
                  {idx < i && <span className="absolute inset-0 bg-white/80" />}
                  {active && (
                    <span
                      key={`${i}-fill`}
                      className="progress-fill absolute inset-0 origin-left bg-accent"
                      style={{ animation: `fill ${DURATION}s linear forwards`, animationPlayState: paused ? "paused" : "running" }}
                      onAnimationEnd={() => setI((v) => (v + 1) % slides.length)}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
