"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { cn } from "@/lib/cn";
import {
  getSystemJumpProgress,
  getSystemScrollState,
} from "./systemsExpandMath";

export interface SystemExpandItem {
  index: string;
  title: string;
  body: string;
  imageSrc?: string;
  imageAlt?: string;
  imageFit?: "cover" | "contain";
  tagLine?: string;
}

const PROGRESS_SPRING = { stiffness: 260, damping: 34, mass: 0.45 };
const CONTENT_EASE = [0.23, 1, 0.32, 1] as const;

export function SystemsExpandCards({
  items,
  label = "Core systems architecture",
  heading,
}: {
  items: SystemExpandItem[];
  label?: string;
  heading?: string;
}) {
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = hydrated && Boolean(prefersReducedMotion);

  const trackRef = useRef<HTMLDivElement>(null);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  const count = items.length;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, PROGRESS_SPRING);

  const applyProgress = useCallback(
    (progress: number) => {
      const { activeIndex, segmentProgress } = getSystemScrollState(progress, count);
      if (activeIndex !== activeRef.current) {
        activeRef.current = activeIndex;
        setActive(activeIndex);
      }
      // Subtle floor on active bar so the user sees live progress immediately upon entering.
      const fill = Math.max(0.06, segmentProgress);
      for (let i = 0; i < count; i++) {
        const el = barRefs.current[i];
        if (!el) continue;
        el.style.transform = `scaleY(${i === activeIndex ? fill.toFixed(4) : "0"})`;
      }
    },
    [count],
  );

  useEffect(() => {
    if (reduceMotion) return;
    applyProgress(smoothProgress.get());
  }, [applyProgress, reduceMotion, smoothProgress]);

  useMotionValueEvent(smoothProgress, "change", (v) => {
    if (reduceMotion) return;
    applyProgress(v);
  });

  const scrollToCard = useCallback(
    (idx: number) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const travel = Math.max(0, track.offsetHeight - window.innerHeight);
      const targetY = top + getSystemJumpProgress(idx, count) * travel;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    },
    [count],
  );

  if (count === 0) return null;

  const renderStackedList = () => (
    <ol className="flex flex-col gap-6">
      {items.map((item) => (
        <li
          key={item.index}
          className="relative flex flex-col gap-4 pl-6 pr-2 pt-1 pb-2"
        >
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-[2px] bg-black/10"
          >
            <span className="block h-12 w-full bg-accent" />
          </span>
          <div className="flex flex-col items-start gap-1.5">
            <span className="font-sans text-[32px] font-bold leading-none tracking-[-0.04em] tabular-nums text-[#cccccc]">
              {item.index}
            </span>
            <h3 className="text-[20px] font-semibold leading-[1.2] tracking-[-0.015em] text-[#1a1a1a]">
              {item.title}
            </h3>
          </div>
          <p className="max-w-[54ch] text-[15px] font-medium leading-[1.4] tracking-[-0.01em] text-[#1a1a1a]/80">
            {item.body}
          </p>
          {item.imageSrc && (
            <div
              className={cn(
                "relative h-[200px] w-full overflow-hidden rounded-[8px]",
                item.imageFit === "contain" ? "bg-surface p-3" : "bg-surface-2",
              )}
            >
              <Image
                src={item.imageSrc}
                alt={item.imageAlt ?? item.title}
                fill
                sizes="(min-width: 810px) 82vw, 90vw"
                className={cn(
                  item.imageFit === "contain" ? "object-contain" : "object-cover",
                )}
              />
            </div>
          )}
          {item.tagLine && (
            <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-[#1a1a1a]/70">
              {item.tagLine}
            </p>
          )}
        </li>
      ))}
    </ol>
  );

  // Reduced-motion fallback: static expanded column with zero scroll lock
  if (reduceMotion) {
    return (
      <section className="container-x py-12 md:py-20" aria-label={label}>
        {heading && (
          <h2 className="mb-10 text-[clamp(1.5rem,2.4vw,2rem)] font-light tracking-[-0.04em] text-ink">
            {heading}
          </h2>
        )}
        {renderStackedList()}
      </section>
    );
  }

  return (
    <section aria-label={label} className="bg-paper">
      {/* Desktop (>=1200px): scroll-driven horizontal expanding/collapsing row matching cardexpandcoll */}
      <div
        ref={trackRef}
        className="relative hidden xl:block"
        style={{ height: `${Math.max(220, count * 70)}svh` }}
      >
        <div className="sticky top-0 flex h-svh w-full flex-col justify-center pb-16 pt-20">
          <div className="container-x">
            {heading && (
              <div className="mb-8 flex items-end justify-between gap-6">
                <h2 className="text-[clamp(1.5rem,2.2vw,1.9rem)] font-light tracking-[-0.04em] text-ink">
                  {heading}
                </h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.06em] tabular-nums text-mute">
                  {String(active + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                </span>
              </div>
            )}

            <div className="flex h-[min(520px,62svh)] w-full items-stretch gap-5">
              {items.map((item, idx) => {
                const isExpanded = idx === active;
                return (
                  <article
                    key={item.index}
                    style={{ flexGrow: isExpanded ? 2.2 : 1 }}
                    className="relative flex min-w-0 basis-0 flex-col overflow-hidden p-6 transition-[flex-grow] duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]"
                  >
                    {/* Left 2px vertical track + scroll-driven upward lime progress fill */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-black/10"
                    >
                      <span
                        ref={(el) => {
                          barRefs.current[idx] = el;
                        }}
                        className="block size-full origin-bottom bg-accent will-change-transform"
                        style={{
                          transform: `scaleY(${idx === 0 ? "0.06" : "0"})`,
                        }}
                      />
                    </span>

                    <button
                      type="button"
                      onClick={() => scrollToCard(idx)}
                      aria-expanded={isExpanded}
                      className="group flex shrink-0 flex-col items-start gap-2 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
                    >
                      <span
                        className={cn(
                          "font-sans text-[40px] font-bold leading-none tracking-[-0.04em] tabular-nums text-[#cccccc] transition-opacity duration-200",
                          isExpanded
                            ? "opacity-100"
                            : "opacity-50 group-hover:opacity-80",
                        )}
                      >
                        {item.index}
                      </span>
                      <h3
                        className={cn(
                          "text-[22px] font-semibold leading-[1.2] tracking-[-0.015em] text-[#1a1a1a] transition-opacity duration-200",
                          isExpanded
                            ? "opacity-100"
                            : "opacity-70 group-hover:opacity-100",
                        )}
                      >
                        {item.title}
                      </h3>
                    </button>

                    <AnimatePresence initial={false} mode="wait">
                      {isExpanded && (
                        <motion.div
                          key={item.index}
                          initial={{ opacity: 0 }}
                          animate={{
                            opacity: 1,
                            transition: {
                              duration: 0.24,
                              delay: 0.24,
                              ease: CONTENT_EASE,
                            },
                          }}
                          exit={{
                            opacity: 0,
                            transition: { duration: 0.14, ease: CONTENT_EASE },
                          }}
                          className="mt-6 flex min-h-0 flex-1 flex-col justify-between gap-5"
                        >
                          <p className="max-w-[44ch] text-[16px] font-medium leading-[1.38] tracking-[-0.01em] text-[#1a1a1a]/80">
                            {item.body}
                          </p>

                          {item.imageSrc && (
                            <div
                              className={cn(
                                "relative min-h-0 flex-1 overflow-hidden rounded-[8px]",
                                item.imageFit === "contain"
                                  ? "border border-black/10 bg-surface p-4"
                                  : "bg-surface-2",
                              )}
                            >
                              <Image
                                src={item.imageSrc}
                                alt={item.imageAlt ?? item.title}
                                fill
                                sizes="(min-width: 1200px) 44vw, 90vw"
                                className={cn(
                                  item.imageFit === "contain"
                                    ? "object-contain"
                                    : "object-cover",
                                )}
                              />
                            </div>
                          )}

                          {item.tagLine && (
                            <p className="shrink-0 font-mono text-[12px] font-medium tracking-[-0.01em] text-[#1a1a1a]/80">
                              {item.tagLine}
                            </p>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Tablet & Mobile (<1200px): vertical expanded list with zero horizontal squish or scroll lock */}
      <div className="container-x py-12 md:py-20 xl:hidden">
        {heading && (
          <h2 className="mb-10 text-[clamp(1.5rem,2.4vw,2rem)] font-light tracking-[-0.04em] text-ink">
            {heading}
          </h2>
        )}
        {renderStackedList()}
      </div>
    </section>
  );
}
