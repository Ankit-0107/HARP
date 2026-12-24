"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type PointerEvent } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { ArrowUpRight } from "@/components/ui/Icons";
import { SplitText } from "@/components/ui/SplitText";
import { cn } from "@/lib/cn";
import {
  HOME_CATEGORIES,
  type CategoryTheme,
  type HomeCategoryItem,
} from "./categoriesData";

/* Apple critically damped spring defaults: smooth, interruptible, zero overshoot. */
const ENTRANCE_SPRING = { type: "spring" as const, duration: 0.55, bounce: 0 };
const TRACK_SPRING = { stiffness: 260, damping: 30, mass: 0.7 };
const PRESS_SPRING = { type: "spring" as const, duration: 0.16, bounce: 0 };

const THEME_STYLES: Record<
  CategoryTheme,
  {
    surface: string;
    index: string;
    title: string;
    body: string;
    divider: string;
    mediaFrame: string;
    primaryCta: string;
    secondaryCta: string;
    metaLabel: string;
    metaValue: string;
    pill: string;
    glintRgb: string;
    glintAlpha: number;
    focusRing: string;
  }
> = {
  "obsidian-glass": {
    surface: "harp-glass-obsidian text-white",
    index: "text-accent",
    title: "text-white",
    body: "text-white/80",
    divider: "border-white/10",
    mediaFrame: "bg-[#0b0c0d] border-white/10",
    primaryCta: "bg-accent text-ink hover:bg-[#d6ff33]",
    secondaryCta: "border-white/20 text-white/90 hover:border-white/45 hover:bg-white/[0.06]",
    metaLabel: "text-white/60",
    metaValue: "text-white",
    pill: "bg-white/[0.07] border-white/15 text-white/90",
    glintRgb: "200, 250, 0",
    glintAlpha: 0.11,
    focusRing: "focus-visible:outline-accent",
  },
  "slate-glass": {
    surface: "harp-glass-slate text-white",
    index: "text-white/75",
    title: "text-white",
    body: "text-white/82",
    divider: "border-white/12",
    mediaFrame: "bg-[#121416] border-white/12",
    primaryCta: "bg-white text-ink hover:bg-surface",
    secondaryCta: "border-white/22 text-white/90 hover:border-white/50 hover:bg-white/[0.07]",
    metaLabel: "text-white/64",
    metaValue: "text-white",
    pill: "bg-white/[0.08] border-white/16 text-white/92",
    glintRgb: "255, 255, 255",
    glintAlpha: 0.09,
    focusRing: "focus-visible:outline-white",
  },
  "stone-glass": {
    surface: "harp-glass-stone text-[#f4f3ef]",
    index: "text-[#e9e4d7]/80",
    title: "text-[#f4f3ef]",
    body: "text-[#f4f3ef]/82",
    divider: "border-[#f4f3ef]/12",
    mediaFrame: "bg-[#1a1815] border-[#f4f3ef]/14",
    primaryCta: "bg-[#f4f3ef] text-[#141413] hover:bg-white",
    secondaryCta: "border-[#f4f3ef]/24 text-[#f4f3ef]/90 hover:border-[#f4f3ef]/50 hover:bg-[#f4f3ef]/[0.08]",
    metaLabel: "text-[#e9e4d7]/66",
    metaValue: "text-[#f4f3ef]",
    pill: "bg-[#f4f3ef]/[0.08] border-[#f4f3ef]/16 text-[#f4f3ef]/92",
    glintRgb: "244, 236, 214",
    glintAlpha: 0.09,
    focusRing: "focus-visible:outline-[#f4f3ef]",
  },
};

const CARD_IMAGE_SIZES = "(min-width: 1024px) 34vw, (min-width: 810px) 42vw, 100vw";

function CategoryVideo({ src, poster }: { src: string; poster: string }) {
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
      preload="metadata"
      aria-hidden="true"
      className="h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover/cat:scale-[1.035]"
    />
  );
}

function CategoryCard({ item, order }: { item: HomeCategoryItem; order: number }) {
  const styles = THEME_STYLES[item.theme];
  const cardRef = useRef<HTMLElement>(null);
  const reduceMotion = Boolean(useReducedMotion());

  // Interruptible, velocity-preserving spring drivers (zero React re-renders per frame).
  const rawSpotX = useMotionValue(50);
  const rawSpotY = useMotionValue(50);
  const rawOpacity = useMotionValue(0);
  const rawParallaxX = useMotionValue(0);
  const rawParallaxY = useMotionValue(0);

  const spotX = useSpring(rawSpotX, TRACK_SPRING);
  const spotY = useSpring(rawSpotY, TRACK_SPRING);
  const glintOpacity = useSpring(rawOpacity, TRACK_SPRING);
  const mediaX = useSpring(rawParallaxX, TRACK_SPRING);
  const mediaY = useSpring(rawParallaxY, TRACK_SPRING);

  const sheenBackground = useMotionTemplate`radial-gradient(520px circle at ${spotX}% ${spotY}%, rgba(${styles.glintRgb}, ${styles.glintAlpha}), transparent 62%)`;
  const mediaTransform = useMotionTemplate`translate3d(${mediaX}px, ${mediaY}px, 0)`;

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (reduceMotion || e.pointerType === "touch") return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    rawSpotX.set(px);
    rawSpotY.set(py);
    rawOpacity.set(1);
    rawParallaxX.set(((px - 50) / 50) * -6);
    rawParallaxY.set(((py - 50) / 50) * -4);
  };

  const handlePointerLeave = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    rawOpacity.set(0);
    rawParallaxX.set(0);
    rawParallaxY.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.985 }}
      whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={reduceMotion ? { duration: 0.25, ease: "easeOut" } : { ...ENTRANCE_SPRING, delay: order * 0.06 }}
      className={cn(
        "group/cat relative overflow-hidden rounded-[28px] border p-4 sm:p-5 md:p-6",
        styles.surface,
        item.gridPlacementClass,
      )}
    >
      {/* Pointer-tracking optical specular glint (compositor-only, non-interactive) */}
      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[28px]"
          style={{
            background: sheenBackground,
            opacity: glintOpacity,
          }}
        />
      )}

      {/* Inner concentric layout: Copy + Actions | Unobstructed Hardware Media */}
      <div className="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-stretch md:gap-7">
        {/* Left: Hierarchy, Specifications & Anchored Actions */}
        <div className="flex flex-col justify-between gap-7 p-1.5 md:col-span-6 md:p-2">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <span
                className={cn(
                  "font-mono text-[12px] font-medium leading-4 tracking-[0.06em] tabular-nums",
                  styles.index,
                )}
              >
                {item.index}
              </span>
              <span
                className={cn(
                  "hidden font-mono text-[11px] font-medium uppercase leading-4 tracking-[0.06em] md:inline",
                  styles.metaLabel,
                )}
              >
                {item.tagsLabel}
              </span>
            </div>

            <h3
              className={cn(
                "text-balance text-[clamp(1.75rem,3vw,2.6rem)] font-semibold leading-[1.06] tracking-[-0.03em]",
                styles.title,
              )}
            >
              {item.title}
            </h3>

            <p
              className={cn(
                "max-w-[42ch] text-pretty text-[15px] font-normal leading-[1.52]",
                styles.body,
              )}
            >
              {item.description}
            </p>
          </div>

          <div className="flex flex-col gap-5">
            {/* Key-value facts separated by hairline divider */}
            <div
              className={cn(
                "grid grid-cols-2 gap-x-5 gap-y-3 border-t pt-4",
                styles.divider,
              )}
            >
              {item.meta.map((entry) => (
                <div key={entry.label} className="flex flex-col gap-1">
                  <span
                    className={cn(
                      "font-mono text-[11px] font-medium uppercase leading-[14px] tracking-[0.06em]",
                      styles.metaLabel,
                    )}
                  >
                    {entry.label}
                  </span>
                  <span
                    className={cn(
                      "text-[14px] font-medium leading-[1.35] tracking-[-0.01em] sm:text-[15px]",
                      styles.metaValue,
                    )}
                  >
                    {entry.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Domain Tags (hidden on mobile <= 809px) */}
            <div className="hidden flex-wrap gap-1.5 md:flex">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    "rounded-full border px-3 py-1 font-mono text-[11px] font-medium leading-[14px] tracking-[0.03em]",
                    styles.pill,
                  )}
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Primary & Secondary Actions — instant pointer-down feedback, unobstructed media */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <motion.div
                whileTap={reduceMotion ? undefined : { scale: 0.965 }}
                transition={PRESS_SPRING}
              >
                <Link
                  href={item.cta.href}
                  className={cn(
                    "group/cta inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-semibold leading-[18px] tracking-[-0.01em] whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2",
                    styles.primaryCta,
                    styles.focusRing,
                  )}
                >
                  <span>{item.cta.label}</span>
                  <ArrowUpRight className="size-3.5 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover/cta:translate-x-[2px] [@media(hover:hover)_and_(pointer:fine)]:group-hover/cta:-translate-y-[2px]" />
                </Link>
              </motion.div>

              <motion.div
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                transition={PRESS_SPRING}
              >
                <Link
                  href={item.secondaryCta.href}
                  className={cn(
                    "inline-flex min-h-[44px] items-center justify-center rounded-full border px-4 py-2.5 text-[13px] font-medium leading-[18px] tracking-[-0.005em] whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2",
                    styles.secondaryCta,
                    styles.focusRing,
                  )}
                >
                  {item.secondaryCta.label}
                </Link>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Right: Concentric Unobstructed Hardware Photography Frame */}
        <div
          className={cn(
            "relative min-h-[240px] overflow-hidden rounded-[18px] border md:col-span-6 md:min-h-[300px]",
            styles.mediaFrame,
          )}
        >
          <motion.div
            className="absolute -inset-2"
            style={reduceMotion ? undefined : { transform: mediaTransform }}
          >
            {item.videoSrc && !reduceMotion ? (
              <CategoryVideo src={item.videoSrc} poster={item.imageSrc} />
            ) : (
              <Image
                src={item.imageSrc}
                alt={item.imageAlt}
                fill
                sizes={CARD_IMAGE_SIZES}
                className={cn(
                  "object-cover transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover/cat:scale-[1.035]",
                  item.imagePositionClass,
                )}
              />
            )}
          </motion.div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[18px] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
          />
        </div>
      </div>
    </motion.article>
  );
}

export function CategoriesShowcase({
  title = "Categories",
  caption = "03 DISCIPLINES — AIR · GROUND · WATER",
  items = HOME_CATEGORIES,
}: {
  title?: string;
  caption?: string;
  items?: HomeCategoryItem[];
}) {
  return (
    <section
      aria-labelledby="categories-title"
      className="relative isolate overflow-hidden bg-[#0a0a0b] pt-20 pb-32 text-white md:pt-28 md:pb-44"
    >
      {/* Restrained studio light pools tuned for the dark stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-24 top-8 size-[28rem] rounded-full bg-accent/[0.08] blur-3xl" />
        <div className="absolute -right-20 top-1/3 size-[26rem] rounded-full bg-white/[0.05] blur-3xl" />
        <div className="absolute bottom-24 left-1/4 size-[24rem] rounded-full bg-accent/[0.05] blur-3xl" />
        {/* Seamless blend to #0a0a0b so the gallery below continues with zero hard seam */}
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-b from-transparent to-[#0a0a0b]" />
      </div>

      <div className="mx-auto w-full max-w-[1400px] px-5 md:px-10">
        <header className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between md:mb-12">
          <h2
            id="categories-title"
            className="h-section text-[clamp(2.5rem,4.6vw,4.5rem)] leading-[0.98] tracking-[-0.04em] text-white"
          >
            <SplitText text={title} by="words" />
          </h2>
          <p className="font-mono text-[12px] font-medium uppercase leading-4 tracking-[0.06em] text-white/65">
            {caption}
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {items.map((item, idx) => (
            <CategoryCard key={item.id} item={item} order={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
