"use client";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Img } from "@/components/media/Img";
import { ArrowUpRight } from "@/components/ui/Icons";
import type { Capability } from "@/content/types";
import { cn } from "@/lib/cn";
import { ease } from "@/lib/motion";

/** Pointy-top regular hexagon clip contour matching SVG viewBox="0 0 200 230" with 3-unit margin */
export const HEX_CLIP = "polygon(50% 1.3%, 98.5% 25.65%, 98.5% 74.35%, 50% 98.7%, 1.5% 74.35%, 1.5% 25.65%)";
export const HEX_POLYGON_POINTS = "100,3 197,59 197,171 100,227 3,171 3,59";

export function HexBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn("relative inline-grid size-11 shrink-0 place-items-center font-mono text-[11px] font-medium", className)}>
      <svg
        viewBox="0 0 40 46"
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full text-current"
      >
        <polygon
          points="20,1.5 38.5,12 38.5,34 20,44.5 1.5,34 1.5,12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
        />
      </svg>
      <span className="relative z-10">{label}</span>
    </span>
  );
}

/**
 * Hexagonal Product Card:
 * Pairs CSS polygon clipping on media/scrim with an external SVG perimeter stroke
 * so borders, hover accent trace, and keyboard focus outlines remain completely crisp.
 */
export function HexProductCard({
  item,
  index,
  className,
}: {
  item: Capability;
  index: number;
  className?: string;
}) {
  const showTag = Boolean(item.tag && item.tag !== "TBD");

  return (
    <div className={cn("relative w-full max-w-[430px] justify-self-center", className)}>
      <Link
        href={`/capabilities/${item.slug}`}
        className="group relative block aspect-[200/230] w-full outline-none transition-[transform,scale,opacity] duration-[150ms] ease-expo active:scale-[0.985] motion-reduce:active:scale-100 motion-reduce:active:opacity-85 motion-reduce:duration-[120ms]"
        aria-label={`${item.index} — ${item.title}`}
      >
        {/* Outer architectural SVG hex frame (unaffected by clip-path) */}
        <svg
          viewBox="0 0 200 230"
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20 size-full overflow-visible"
        >
          {/* Subtle structural baseline perimeter */}
          <polygon
            points="100,3 197,59 197,171 100,227 3,171 3,59"
            fill="none"
            className="stroke-white/20 transition-colors duration-500 group-hover:[@media(hover:hover)]:stroke-accent group-focus-visible:stroke-accent"
            strokeWidth="1.2"
          />
          {/* Accent top & bottom vertex ticks */}
          <polygon
            points="100,3 197,59 197,171 100,227 3,171 3,59"
            fill="none"
            className="stroke-accent opacity-0 transition-opacity duration-500 group-hover:[@media(hover:hover)]:opacity-100 group-focus-visible:opacity-100"
            strokeWidth="2.2"
          />
          {/* Corner focus ring halo when tabbed via keyboard */}
          <polygon
            points="100,-1 201,57 201,173 100,231 -1,173 -1,57"
            fill="none"
            className="stroke-focus opacity-0 transition-opacity group-focus-visible:opacity-100"
            strokeWidth="2"
          />
        </svg>

        {/* Clipped inner visual plane */}
        <div
          className="absolute inset-0 overflow-hidden bg-graphite transition-transform duration-700 ease-expo group-hover:[@media(hover:hover)]:scale-[0.985] motion-reduce:group-hover:scale-100"
          style={{ clipPath: HEX_CLIP }}
        >
          <div className="absolute inset-0 transition-transform duration-[1200ms] ease-expo group-hover:[@media(hover:hover)]:scale-[1.06] motion-reduce:group-hover:scale-100">
            <Img assetId={item.assetId} alt="" tone="dark" sizes="(min-width:810px) 42vw, 92vw" />
          </div>

          {/* Scrim tuned for crisp center-band typography */}
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/70 to-black/90 transition-opacity duration-500 group-hover:[@media(hover:hover)]:opacity-90"
          />

          {/* Decorative inner coordinate hairline framing the safe core */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-[12%] top-[24%] h-px bg-white/10 transition-colors duration-500 group-hover:[@media(hover:hover)]:bg-accent/40"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-[12%] bottom-[24%] h-px bg-white/10 transition-colors duration-500 group-hover:[@media(hover:hover)]:bg-accent/40"
          />

          {/* Safe center content band (25%-75% vertical band avoids angled edges) */}
          <div className="relative z-10 flex h-full flex-col justify-between px-[12%] py-[27%] text-white">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] tracking-[0.08em] text-accent">
                [{item.index}]
              </span>
              {showTag && (
                <span className="rounded-full border border-white/20 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-white/80">
                  {item.tag}
                </span>
              )}
            </div>

            <div className="my-auto py-3">
              <h2 className="text-balance text-[clamp(1.35rem,2.1vw,1.9rem)] font-medium leading-[1.12] tracking-[-0.03em] text-white">
                {item.title}
              </h2>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-white/80 transition-colors group-hover:[@media(hover:hover)]:text-accent">
                Explore Module
                <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:[@media(hover:hover)]:translate-x-0.5 group-hover:[@media(hover:hover)]:-translate-y-0.5 motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0" />
              </span>
              <span className="font-mono text-[10px] text-white/35">
                HEX-{String(index + 1).padStart(2, "0")}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}

/**
 * Staggered GPU-composited entrance slot for honeycomb cards.
 * Uses explicit CSS transform strings (no Motion y/scale shorthands) and sits inside
 * the grid column's md:translate-y offset wrapper so staggered column alignment stays intact.
 */
export function HexMotionSlot({
  index,
  children,
}: {
  index: number;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(16px) scale(0.97)" }}
      whileInView={reduce ? { opacity: 1 } : { opacity: 1, transform: "translateY(0px) scale(1)" }}
      viewport={{ once: true, amount: 0.15 }}
      transition={
        reduce
          ? { duration: 0.2, delay: 0 }
          : { duration: 0.45, delay: index * 0.055, ease }
      }
    >
      {children}
    </motion.div>
  );
}
