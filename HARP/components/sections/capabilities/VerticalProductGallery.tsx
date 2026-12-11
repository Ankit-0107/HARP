"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Close } from "@/components/ui/Icons";
import { PixelButton } from "@/components/ui/PixelButton";
import type { Capability } from "@/content/types";
import { cn } from "@/lib/cn";
import { ease } from "@/lib/motion";
import { GalleryPlate } from "./GalleryPlate";
import {
  computeGalleryMetrics,
  computeTrackScrollBounds,
  GALLERY_STEP_SCROLL_PX,
  GALLERY_STICKY_TOP_PX,
  getGallerySlotCount,
  positiveMod,
  projectGallerySlot,
  scrollProgressForY,
  wrappedDelta,
  type GalleryMetrics,
} from "./verticalGalleryMath";

const DEFAULT_METRICS = computeGalleryMetrics(1200, 680);

/**
 * Asymmetric Editorial Vertical Gallery inspired by cmsverticalgallery.framer.website:
 * - Desktop (>=810px): Borderless sticky page-scroll runway cleanly clearing the top navbar,
 *   paired with an asymmetric left monospace title index, right clipped media column with
 *   scroll-linked inset expansion and parallax shifts, magnetic "VIEW / GO TO" hover pill,
 *   and lightbox detail preview + spec route links.
 * - Mobile (<810px): Zero-overlap responsive pill bar + interactive card list.
 */
export function VerticalProductGallery({ items }: { items: Capability[] }) {
  const reducedMotion = Boolean(useReducedMotion());
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  // Direct DOM refs for 60-120fps track interpolation without per-frame React renders
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const shellRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mediaRefs = useRef<Array<HTMLDivElement | null>>([]);
  const leftNumRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const rightNumRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const bubbleRef = useRef<HTMLDivElement>(null);

  const [metrics, setMetrics] = useState<GalleryMetrics>(DEFAULT_METRICS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const count = items.length;
  const totalSlots = useMemo(() => getGallerySlotCount(count, 12), [count]);

  const posRef = useRef(0);
  const targetRef = useRef(0);
  const velRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const activeIdxRef = useRef(0);

  // Magnetic hover bubble physics refs
  const pointerPosRef = useRef({ x: 0, y: 0, tx: 0, ty: 0, visible: false });
  const bubbleRafRef = useRef<number | null>(null);

  const paintTrack = useCallback(
    (pos: number, m: GalleryMetrics, reduce: boolean) => {
      if (totalSlots === 0 || count === 0) return;

      for (let s = 0; s < totalSlots; s++) {
        const proj = projectGallerySlot(s, pos, totalSlots, count, m, reduce);
        const card = cardRefs.current[s];
        const shell = shellRefs.current[s];
        const media = mediaRefs.current[s];
        const leftNum = leftNumRefs.current[s];
        const rightNum = rightNumRefs.current[s];

        if (card) {
          card.style.transform = `translate3d(-50%, calc(-50% + ${proj.cardY.toFixed(2)}px), 0px)`;
          card.style.zIndex = String(proj.zIndex);
          card.style.visibility = proj.visible ? "visible" : "hidden";
          card.style.opacity = proj.visible ? "1" : "0";
        }
        if (shell) {
          shell.style.clipPath = proj.clipPath;
          shell.dataset.on = proj.activeWeight > 0.7 ? "1" : "0";
        }
        if (media) {
          media.style.transform = `translate3d(-50%, calc(-50% + ${proj.mediaShiftY.toFixed(2)}px), 0px) scale(${proj.mediaScale.toFixed(4)})`;
        }
        if (leftNum) {
          leftNum.style.opacity = String(proj.leftNumeralOpacity);
          leftNum.style.transform = `translate3d(${proj.leftNumeralX.toFixed(1)}px, ${proj.leftNumeralY.toFixed(1)}px, 0px) translate(-100%, -100%)`;
        }
        if (rightNum) {
          rightNum.style.opacity = String(proj.rightNumeralOpacity);
          rightNum.style.transform = `translate3d(${proj.rightNumeralX.toFixed(1)}px, ${proj.rightNumeralY.toFixed(1)}px, 0px) translateY(-100%)`;
        }
      }

      const nearest = positiveMod(Math.round(pos), count);
      if (nearest !== activeIdxRef.current) {
        activeIdxRef.current = nearest;
        setActiveIndex(nearest);
      }
    },
    [count, totalSlots],
  );

  const loopCtxRef = useRef({ metrics, reducedMotion, paintTrack });
  useEffect(() => {
    loopCtxRef.current = { metrics, reducedMotion, paintTrack };
    paintTrack(posRef.current, metrics, reducedMotion);
  }, [metrics, reducedMotion, paintTrack]);

  const startPhysics = useCallback(() => {
    if (rafRef.current !== null) return;
    let lastNow = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const { metrics: m, reducedMotion: reduce, paintTrack: paint } = loopCtxRef.current;
      const target = targetRef.current;

      if (reduce) {
        posRef.current = target;
        velRef.current = 0;
        paint(target, m, true);
        rafRef.current = null;
        return;
      }

      // Critically damped spring follows single page scroll smoothly
      const stiffness = 280;
      const damping = 32;
      const disp = posRef.current - target;
      const accel = -stiffness * disp - damping * velRef.current;
      velRef.current += accel * dt;
      posRef.current += velRef.current * dt;

      if (Math.abs(target - posRef.current) < 0.0005 && Math.abs(velRef.current) < 0.002) {
        posRef.current = target;
        velRef.current = 0;
        paint(target, m, false);
        rafRef.current = null;
        return;
      }

      paint(posRef.current, m, false);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  // Unified page scroll synchronization: one continuous page scroll drives gallery progress
  const syncTrackFromScroll = useCallback(
    (currentScrollY: number) => {
      const track = trackRef.current;
      if (!track || track.offsetHeight <= 0 || count <= 1) return;

      const rect = track.getBoundingClientRect();
      const trackPageTop = rect.top + currentScrollY;
      const { startY, range } = computeTrackScrollBounds(
        trackPageTop,
        track.offsetHeight,
        window.innerHeight,
        GALLERY_STICKY_TOP_PX,
      );
      const progress = scrollProgressForY(currentScrollY, startY, range);
      const nextPos = progress * (count - 1);
      targetRef.current = nextPos;

      if (loopCtxRef.current.reducedMotion) {
        posRef.current = nextPos;
        velRef.current = 0;
        loopCtxRef.current.paintTrack(nextPos, loopCtxRef.current.metrics, true);
      } else {
        startPhysics();
      }
    },
    [count, startPhysics],
  );

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", syncTrackFromScroll);

  // Measure desktop stage dimensions cleanly with ResizeObserver
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const sync = (w: number, h: number) => {
      if (w <= 0 || h <= 0) return;
      const next = computeGalleryMetrics(w, h);
      setMetrics((prev) =>
        Math.abs(prev.stageWidth - next.stageWidth) < 1 &&
        Math.abs(prev.stageHeight - next.stageHeight) < 1
          ? prev
          : next,
      );
      syncTrackFromScroll(window.scrollY);
    };
    const r = el.getBoundingClientRect();
    sync(r.width, r.height);
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      sync(entry.contentRect.width, entry.contentRect.height);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [syncTrackFromScroll]);

  // Smooth rAF cursor pill tracking (only runs while pointer hovers stage on fine pointer devices)
  const startBubbleLoop = useCallback(() => {
    if (bubbleRafRef.current !== null || reducedMotion) return;
    const step = () => {
      const b = pointerPosRef.current;
      b.x += (b.tx - b.x) * 0.24;
      b.y += (b.ty - b.y) * 0.24;
      const el = bubbleRef.current;
      if (el) {
        el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0px)`;
      }
      if (b.visible && (Math.abs(b.tx - b.x) > 0.2 || Math.abs(b.ty - b.y) > 0.2)) {
        bubbleRafRef.current = requestAnimationFrame(step);
      } else {
        bubbleRafRef.current = null;
      }
    };
    bubbleRafRef.current = requestAnimationFrame(step);
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (bubbleRafRef.current !== null) cancelAnimationFrame(bubbleRafRef.current);
    };
  }, []);

  const scrollPageToIndex = useCallback(
    (targetIdx: number, instant = false): boolean => {
      const track = trackRef.current;
      if (!track || track.offsetHeight <= 0 || count <= 1) return false;

      const rect = track.getBoundingClientRect();
      const trackPageTop = rect.top + window.scrollY;
      const { startY, range } = computeTrackScrollBounds(
        trackPageTop,
        track.offsetHeight,
        window.innerHeight,
        GALLERY_STICKY_TOP_PX,
      );
      const clamped = Math.max(0, Math.min(count - 1, targetIdx));
      const destY = startY + (clamped / (count - 1)) * range;
      window.scrollTo({
        top: destY,
        behavior: instant || loopCtxRef.current.reducedMotion ? "auto" : "smooth",
      });
      return true;
    },
    [count],
  );

  const selectItemIndex = useCallback(
    (itemIdx: number) => {
      if (count === 0) return;
      const nextIdx = positiveMod(itemIdx, count);
      if (lightboxOpen || !scrollPageToIndex(nextIdx, false)) {
        targetRef.current = nextIdx;
        velRef.current = 0;
        activeIdxRef.current = nextIdx;
        setActiveIndex(nextIdx);
        if (loopCtxRef.current.reducedMotion || lightboxOpen) {
          posRef.current = nextIdx;
          loopCtxRef.current.paintTrack(nextIdx, loopCtxRef.current.metrics, true);
        } else {
          startPhysics();
        }
        if (lightboxOpen) scrollPageToIndex(nextIdx, true);
      }
    },
    [count, lightboxOpen, scrollPageToIndex, startPhysics],
  );

  const moveBySteps = useCallback(
    (steps: number) => {
      if (count === 0) return;
      const nextIdx = positiveMod(activeIdxRef.current + steps, count);
      selectItemIndex(nextIdx);
    },
    [count, selectItemIndex],
  );

  const openLightbox = useCallback((trigger?: HTMLElement | null) => {
    lastFocusRef.current = trigger ?? (document.activeElement as HTMLElement | null);
    setLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    requestAnimationFrame(() => {
      lastFocusRef.current?.focus();
    });
  }, []);

  // Lock background & handle Escape inside accessible lightbox dialog
  useEffect(() => {
    if (!lightboxOpen) return;
    requestAnimationFrame(() => closeBtnRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        moveBySteps(1);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        moveBySteps(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, closeLightbox, moveBySteps]);

  const handleShellClick = (slotIdx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (totalSlots === 0 || count === 0) return;
    const itemIdx = positiveMod(slotIdx, count);
    if (itemIdx === activeIdxRef.current) {
      openLightbox(e.currentTarget);
    } else {
      selectItemIndex(itemIdx);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    // Update cursor-following magnetic hover bubble target without interfering with page scroll
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const b = pointerPosRef.current;
    b.tx = e.clientX - rect.left;
    b.ty = e.clientY - rect.top;
    if (!b.visible) {
      b.x = b.tx;
      b.y = b.ty;
      b.visible = true;
    }
    startBubbleLoop();
  };

  if (count === 0) return null;

  const activeItem = items[activeIndex] ?? items[0]!;
  const hoveredIsActive =
    hoveredSlot !== null &&
    Math.round(wrappedDelta(hoveredSlot, activeIndex, count)) === 0;

  return (
    <>
      {/* ===================================================================
       * DESKTOP VERTICAL GALLERY (>= 810px)
       * Single unified page-scroll sticky runway clearing the floating navbar
       * =================================================================== */}
      <div
        ref={trackRef}
        className="relative hidden md:block"
        style={{
          height:
            count > 1
              ? `calc(100svh - ${GALLERY_STICKY_TOP_PX}px + ${(count - 1) * GALLERY_STEP_SCROLL_PX}px)`
              : `calc(100svh - ${GALLERY_STICKY_TOP_PX}px)`,
        }}
      >
        <div
          ref={stageRef}
          role="region"
          aria-label="Products showcase"
          data-hover={hoveredSlot !== null ? "1" : "0"}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => {
            pointerPosRef.current.visible = false;
            setHoveredSlot(null);
          }}
          className="sticky top-[92px] h-[calc(100svh-92px)] w-full select-none overflow-hidden isolate z-10 bg-paper text-ink"
        >
          {/* Soft paper edge dissolves so clipped frames blend into surrounding content with zero lines */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 z-30 h-9 bg-gradient-to-b from-paper via-paper/80 to-transparent"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-9 bg-gradient-to-t from-paper via-paper/80 to-transparent"
          />

          {/* Left Vertical Title Index Column */}
          <nav
            aria-label="Product index"
            data-vg-control="nav"
            className="absolute z-20 flex flex-col items-start justify-center"
            style={{
              left: `${metrics.leftColumnLeft}px`,
              top: "50%",
              transform: "translateY(-50%)",
              maxWidth: `${metrics.leftColumnMaxWidth}px`,
            }}
          >
            <ul className="flex w-full flex-col gap-1">
              {items.map((item, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <li key={item.slug ?? item.index} className="w-full">
                    <button
                      type="button"
                      onClick={() => selectItemIndex(idx)}
                      aria-current={isCurrent ? "true" : undefined}
                      className={cn(
                        "group/row flex w-full origin-left items-center gap-3 py-1 text-left font-mono uppercase tracking-[0.04em] outline-none transition-[transform,color,opacity] duration-[500ms] ease-expo",
                        isCurrent
                          ? "min-h-[40px] scale-100 text-[clamp(1.05rem,1.65vw,1.5rem)] font-bold text-ink"
                          : "min-h-[30px] scale-[0.76] text-[clamp(1.05rem,1.65vw,1.5rem)] font-normal text-soft/80 [@media(hover:hover)]:hover:translate-x-1 [@media(hover:hover)]:hover:text-ink focus-visible:translate-x-1 focus-visible:text-ink",
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "inline-block size-1.5 shrink-0 rounded-full transition-[background-color,transform] duration-300",
                          isCurrent ? "scale-100 bg-accent ring-1 ring-ink/25" : "scale-75 bg-ink/20",
                        )}
                      />
                      <span className="truncate">{item.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Editorial action links & quick stepper anchored cleanly via spacing */}
            <div className="mt-7 flex flex-wrap items-center gap-2.5 pt-2">
              <Link
                href={`/capabilities/${activeItem.slug}`}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 font-mono text-[11px] uppercase tracking-[0.05em] text-white transition-[background-color,color,transform,scale] duration-[150ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:bg-accent [@media(hover:hover)]:hover:text-ink"
              >
                Open Specs
                <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
              <button
                type="button"
                aria-label="Preview active product"
                onClick={(e) => openLightbox(e.currentTarget)}
                className="inline-flex h-10 items-center rounded-full border border-black/15 px-4 font-mono text-[11px] uppercase tracking-[0.05em] text-ink transition-[border-color,background-color,transform,scale] duration-[150ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-surface"
              >
                Preview
              </button>
              <button
                type="button"
                aria-label="Previous product"
                onClick={() => moveBySteps(-1)}
                className="grid size-10 place-items-center rounded-full border border-black/15 text-ink transition-[border-color,background-color,transform,scale] duration-[150ms] ease-expo active:scale-[0.94] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-surface"
              >
                <ArrowLeft className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Next product"
                onClick={() => moveBySteps(1)}
                className="grid size-10 place-items-center rounded-full border border-black/15 text-ink transition-[border-color,background-color,transform,scale] duration-[150ms] ease-expo active:scale-[0.94] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-surface"
              >
                <ArrowRight className="size-4" aria-hidden />
              </button>
            </div>
          </nav>

          {/* Right Cycling Vertical Clipped Card Track */}
          {Array.from({ length: totalSlots }, (_, slotIdx) => {
            const init = projectGallerySlot(slotIdx, 0, totalSlots, count, metrics, reducedMotion);
            const item = items[init.itemIndex]!;
            const isSiblingDimmed = hoveredSlot !== null && hoveredSlot !== slotIdx;
            const isCardHovered = hoveredSlot === slotIdx;

            return (
              <div
                key={`vg-slot-${slotIdx}`}
                ref={(el) => {
                  cardRefs.current[slotIdx] = el;
                }}
                data-slot={slotIdx}
                style={{
                  position: "absolute",
                  left: `${metrics.galleryCenterX.toFixed(1)}px`,
                  top: "50%",
                  width: `${metrics.cardWidth.toFixed(1)}px`,
                  height: `${metrics.cardHeight.toFixed(1)}px`,
                  transform: `translate3d(-50%, calc(-50% + ${init.cardY.toFixed(2)}px), 0px)`,
                  zIndex: init.zIndex,
                  visibility: init.visible ? "visible" : "hidden",
                  pointerEvents: "none",
                  willChange: "transform",
                }}
              >
                {/* Flanking left numeral (fades in when card is active) */}
                <span
                  ref={(el) => {
                    leftNumRefs.current[slotIdx] = el;
                  }}
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-1/2 font-mono text-[14px] leading-none text-soft"
                  style={{
                    opacity: init.leftNumeralOpacity,
                    transform: `translate3d(${init.leftNumeralX.toFixed(1)}px, ${init.leftNumeralY.toFixed(1)}px, 0px) translate(-100%, -100%)`,
                  }}
                >
                  ({init.itemIndex + 1})
                </span>

                {/* Flanking right numeral (fades in outside clipped window when inactive) */}
                <span
                  ref={(el) => {
                    rightNumRefs.current[slotIdx] = el;
                  }}
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-1/2 font-mono text-[14px] leading-none text-soft"
                  style={{
                    opacity: init.rightNumeralOpacity,
                    transform: `translate3d(${init.rightNumeralX.toFixed(1)}px, ${init.rightNumeralY.toFixed(1)}px, 0px) translateY(-100%)`,
                  }}
                >
                  ({init.itemIndex + 1})
                </span>

                {/* Clipped & interactive gallery card frame */}
                  <button
                    ref={(el) => {
                      shellRefs.current[slotIdx] = el;
                    }}
                    type="button"
                    tabIndex={-1}
                    aria-hidden="true"
                    data-on={init.activeWeight > 0.7 ? "1" : "0"}
                    onMouseEnter={() => setHoveredSlot(slotIdx)}
                    onMouseLeave={() => setHoveredSlot((c) => (c === slotIdx ? null : c))}
                    onClick={(e) => handleShellClick(slotIdx, e)}
                  className={cn(
                    "pointer-events-auto relative block size-full overflow-hidden bg-surface outline-none transition-[transform,opacity] duration-[600ms] ease-expo [@media(hover:hover)_and_(pointer:fine)]:cursor-none focus-visible:ring-2 focus-visible:ring-focus",
                    isCardHovered && "motion-safe:[@media(hover:hover)]:scale-[1.02]",
                    isSiblingDimmed && "opacity-70",
                  )}
                  style={{ clipPath: init.clipPath }}
                >
                  {/* Parallax media container inside clipped window */}
                  <div
                    ref={(el) => {
                      mediaRefs.current[slotIdx] = el;
                    }}
                    className="pointer-events-none absolute left-1/2 top-1/2 will-change-transform"
                    style={{
                      width: `${metrics.cardWidth.toFixed(1)}px`,
                      height: `${(metrics.cardHeight * 1.16).toFixed(1)}px`,
                      transform: `translate3d(-50%, calc(-50% + ${init.mediaShiftY.toFixed(2)}px), 0px) scale(${init.mediaScale.toFixed(4)})`,
                    }}
                  >
                    <GalleryPlate
                      item={item}
                      index={init.itemIndex}
                      sizes="(min-width:1200px) 660px, 56vw"
                    />
                  </div>
                </button>
              </div>
            );
          })}

          {/* Magnetic Pointer Pill ("VIEW" on active card / "GO TO" on inactive cards) */}
          <div
            ref={bubbleRef}
            aria-hidden
            data-vg-bubble="1"
            data-on={hoveredSlot !== null && !reducedMotion ? "1" : "0"}
            className="pointer-events-none absolute left-0 top-0 z-40 hidden transition-transform duration-150 ease-expo [@media(hover:hover)_and_(pointer:fine)]:block"
          >
            <div
              className={cn(
                "-translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-ink px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-white shadow-md transition-[opacity,transform] duration-[280ms] ease-expo",
                hoveredSlot !== null && !reducedMotion
                  ? "scale-100 opacity-100"
                  : "scale-[0.6] opacity-0",
              )}
            >
              {hoveredIsActive ? "View" : "Go to"}
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================
       * MOBILE EDITORIAL GALLERY (< 810px) — Overlap-free responsive pattern
       * Fixes the reference's 390px nowrap collision via clean sticky selector + stacked cards
       * =================================================================== */}
      <div className="container-x py-8 md:hidden">
        <div
          role="tablist"
          aria-label="Choose product system"
          className="mb-6 flex scroll-mt-24 flex-wrap gap-2"
        >
          {items.map((item, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={item.slug ?? item.index}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                onClick={() => selectItemIndex(idx)}
                className={cn(
                  "inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.04em] transition-[border-color,background-color,color,transform,scale] duration-[150ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100",
                  isCurrent
                    ? "border-ink bg-ink text-white"
                    : "border-black/15 bg-surface text-soft",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-1.5 rounded-full",
                    isCurrent ? "bg-accent" : "bg-black/25",
                  )}
                />
                {item.index}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-4">
          {items.map((item, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <article
                key={item.slug ?? item.index}
                className="flex flex-col gap-2.5"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-mono text-[12px] text-soft">({idx + 1})</span>
                  <h2
                    className={cn(
                      "flex-1 font-mono text-[14px] uppercase tracking-[0.04em] transition-colors",
                      isCurrent ? "font-bold text-ink" : "font-normal text-soft",
                    )}
                  >
                    {item.title}
                  </h2>
                  {isCurrent && (
                    <Link
                      href={`/capabilities/${item.slug}`}
                      className="inline-flex min-h-[44px] items-center gap-1 font-mono text-[11px] uppercase tracking-[0.04em] text-ink underline underline-offset-4"
                    >
                      Specs <ArrowUpRight className="size-3.5" aria-hidden />
                    </Link>
                  )}
                </div>

                <button
                  type="button"
                  onClick={(e) =>
                    isCurrent ? openLightbox(e.currentTarget) : selectItemIndex(idx)
                  }
                  aria-label={
                    isCurrent
                      ? `Preview ${item.title}`
                      : `Focus ${item.title}`
                  }
                  className="relative aspect-[16/9] w-full overflow-hidden bg-surface text-left outline-none transition-[clip-path,opacity] duration-[400ms] ease-expo focus-visible:ring-2 focus-visible:ring-focus"
                  style={{
                    clipPath:
                      isCurrent || reducedMotion
                        ? "inset(0px)"
                        : "inset(8px 16px)",
                    opacity: isCurrent ? 1 : 0.78,
                  }}
                >
                  <GalleryPlate
                    item={item}
                    index={idx}
                    sizes="92vw"
                  />
                </button>
              </article>
            );
          })}
        </div>
      </div>

      {/* ===================================================================
       * LIGHTBOX DIALOG — Opens when clicking the centered / active product frame
       * =================================================================== */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            key="vg-lightbox"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vg-lightbox-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.14 : 0.22, ease }}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm md:p-8"
          >
            <motion.div
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, transform: "scale(0.96) translateY(10px)" }
              }
              animate={
                reducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, transform: "scale(1) translateY(0px)" }
              }
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, transform: "scale(0.97) translateY(6px)" }
              }
              transition={{ duration: reducedMotion ? 0.14 : 0.26, ease }}
              className="w-full max-w-[880px] overflow-hidden border border-black/15 bg-paper text-ink shadow-2xl"
            >
              {/* Lightbox top bar */}
              <div className="flex items-center justify-between border-b border-line px-5 py-3.5 md:px-7">
                <span className="font-mono text-[12px] tracking-[0.06em] text-soft">
                  ({String(activeIndex + 1).padStart(2, "0")}) / ({String(count).padStart(2, "0")})
                </span>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeLightbox}
                  className="inline-flex min-h-[44px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-ink outline-none transition-opacity hover:opacity-65 focus-visible:ring-2 focus-visible:ring-focus"
                >
                  Close <Close className="size-3.5" aria-hidden />
                </button>
              </div>

              {/* Unclipped active visual preview */}
              <div className="relative aspect-[16/9] w-full bg-[#101110]">
                <GalleryPlate
                  item={activeItem}
                  index={activeIndex}
                  sizes="(min-width: 900px) 880px, 95vw"
                />
              </div>

              {/* Lightbox footer metadata + actions */}
              <div className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center md:p-7">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-soft">
                    [{activeItem.index}]{" "}
                    {activeItem.tag && activeItem.tag !== "TBD" ? `· ${activeItem.tag}` : ""}
                  </span>
                  <h2
                    id="vg-lightbox-title"
                    className="mt-1 text-[clamp(1.35rem,2.4vw,1.9rem)] font-medium tracking-[-0.03em] text-ink"
                  >
                    {activeItem.title}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    aria-label="Previous product in preview"
                    onClick={() => moveBySteps(-1)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-black/20 px-4 font-mono text-[11px] uppercase tracking-[0.04em] text-ink transition-[border-color,background-color] hover:border-ink hover:bg-surface"
                  >
                    <ArrowLeft className="size-3.5" aria-hidden /> Prev
                  </button>
                  <button
                    type="button"
                    aria-label="Next product in preview"
                    onClick={() => moveBySteps(1)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-black/20 px-4 font-mono text-[11px] uppercase tracking-[0.04em] text-ink transition-[border-color,background-color] hover:border-ink hover:bg-surface"
                  >
                    Next <ArrowRight className="size-3.5" aria-hidden />
                  </button>
                  <PixelButton href={`/capabilities/${activeItem.slug}`} variant="dark">
                    View Spec Page
                  </PixelButton>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
