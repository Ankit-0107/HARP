"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { HARP_TICKER_ITEMS, type TickerSlideItem } from "./curvedTickerData";
import {
  TICKER_AUTO_SPEED_ITEMS_PER_SEC,
  TICKER_DEFAULT_STRIP_COUNT,
  computeCardStrips,
  computeTickerMetrics,
  computeVisibleCards,
  decayVelocity,
  type TickerLayoutMetrics,
} from "./curvedTickerMath";

/** Pre-renders an image onto a rounded offscreen canvas using object-cover focal framing. */
function buildRoundedCardBitmap(
  img: HTMLImageElement | null,
  metrics: TickerLayoutMetrics,
  dpr: number,
  focalY: number,
): HTMLCanvasElement {
  const off = document.createElement("canvas");
  const w = Math.max(1, Math.round(metrics.cardWidth * dpr));
  const h = Math.max(1, Math.round(metrics.cardHeight * dpr));
  const r = Math.min(metrics.cornerRadius * dpr, w * 0.25, h * 0.25);
  off.width = w;
  off.height = h;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, r);
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const cardRatio = w / h;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;

    if (imgRatio > cardRatio) {
      sw = img.naturalHeight * cardRatio;
      sx = (img.naturalWidth - sw) * 0.5;
    } else {
      sh = img.naturalWidth / cardRatio;
      sy = (img.naturalHeight - sh) * focalY;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  } else {
    ctx.fillStyle = "#17181a";
    ctx.fillRect(0, 0, w, h);
  }

  // Subtle top-inner sheen & rim edge so dark photos separate cleanly from #0a0a0b
  const topGrad = ctx.createLinearGradient(0, 0, 0, h * 0.22);
  topGrad.addColorStop(0, "rgba(255,255,255,0.08)");
  topGrad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, w, h * 0.22);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(dpr * 0.5, dpr * 0.5, w - dpr, h - dpr, Math.max(0, r - dpr * 0.5));
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = Math.max(1, dpr);
  ctx.stroke();
  ctx.restore();

  return off;
}

export function CurvedImageTicker({
  items = HARP_TICKER_ITEMS,
  className,
}: {
  items?: TickerSlideItem[];
  className?: string;
}) {
  const hintId = useId();
  const reduceMotion = Boolean(useReducedMotion());

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  const metricsRef = useRef<TickerLayoutMetrics>(computeTickerMetrics(1200, 560));
  const dprRef = useRef(1);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const bitmapsRef = useRef<(HTMLCanvasElement | null)[]>([]);

  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const targetOffsetRef = useRef<number | null>(null);
  const hoveredRef = useRef(false);
  const draggingRef = useRef(false);
  const dragPointerIdRef = useRef<number | null>(null);
  const lastDragXRef = useRef(0);
  const dragSamplesRef = useRef<Array<{ x: number; t: number }>>([]);
  const inViewRef = useRef(true);
  const docVisibleRef = useRef(true);
  const userPausedRef = useRef(false);
  const reduceMotionRef = useRef(reduceMotion);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    userPausedRef.current = userPaused;
  }, [userPaused]);

  useEffect(() => {
    reduceMotionRef.current = reduceMotion;
  }, [reduceMotion]);

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const metrics = metricsRef.current;
    const dpr = dprRef.current;
    const w = metrics.stageWidth;
    const h = metrics.stageHeight;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Draw visible curved cylinder cards back-to-front over the blended section backdrop
    const visible = computeVisibleCards(items.length, offsetRef.current, metrics);
    for (const card of visible) {
      const bitmap = bitmapsRef.current[card.itemIndex];
      if (!bitmap) continue;
      const strips = computeCardStrips(
        card.centerAngleRad,
        metrics,
        TICKER_DEFAULT_STRIP_COUNT,
      );
      if (strips.length === 0) continue;

      const bmpW = bitmap.width;
      const bmpH = bitmap.height;

      for (const strip of strips) {
        const srcX = strip.u0 * bmpW;
        const srcW = Math.max(1, (strip.u1 - strip.u0) * bmpW);
        const destW = strip.sx1 - strip.sx0 + 0.85; // Sub-pixel overlap prevents curved seam lines
        const destH = strip.botY - strip.topY;
        ctx.drawImage(bitmap, srcX, 0, srcW, bmpH, strip.sx0, strip.topY, destW, destH);

        if (card.shadeOpacity > 0.005) {
          ctx.fillStyle = `rgba(10, 10, 11, ${card.shadeOpacity.toFixed(3)})`;
          ctx.fillRect(strip.sx0, strip.topY, destW, destH);
        }
      }
    }

    ctx.restore();
  }, [items.length]);

  const rebuildBitmaps = useCallback(() => {
    const metrics = metricsRef.current;
    const dpr = dprRef.current;
    bitmapsRef.current = items.map((item, idx) =>
      buildRoundedCardBitmap(imagesRef.current[idx] ?? null, metrics, dpr, item.focalY ?? 0.5),
    );
  }, [items]);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTimeRef.current = null;
  }, []);

  const ensureLoopRef = useRef<() => void>(() => {});

  const tick = useCallback(
    (now: number) => {
      rafRef.current = null;
      if (!inViewRef.current || !docVisibleRef.current) {
        lastTimeRef.current = null;
        return;
      }

      const prev = lastTimeRef.current ?? now;
      lastTimeRef.current = now;
      const dtSec = Math.min(0.05, Math.max(0, (now - prev) / 1000));

      let needsNextFrame = false;

      if (draggingRef.current) {
        needsNextFrame = true;
      } else if (targetOffsetRef.current !== null) {
        const diff = targetOffsetRef.current - offsetRef.current;
        if (Math.abs(diff) < 0.002 || reduceMotionRef.current) {
          offsetRef.current = targetOffsetRef.current;
          targetOffsetRef.current = null;
        } else {
          const factor = 1 - Math.exp(-8.5 * dtSec);
          offsetRef.current += diff * factor;
          needsNextFrame = true;
        }
      } else if (Math.abs(velocityRef.current) > 0.002 && !reduceMotionRef.current) {
        offsetRef.current += velocityRef.current * dtSec;
        velocityRef.current = decayVelocity(velocityRef.current, dtSec);
        needsNextFrame = Math.abs(velocityRef.current) > 0;
      } else if (!userPausedRef.current && !hoveredRef.current && !reduceMotionRef.current) {
        offsetRef.current += TICKER_AUTO_SPEED_ITEMS_PER_SEC * dtSec;
        needsNextFrame = true;
      }

      drawFrame();

      if (needsNextFrame) {
        ensureLoopRef.current();
      } else {
        lastTimeRef.current = null;
      }
    },
    [drawFrame],
  );

  const ensureLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    if (!inViewRef.current || !docVisibleRef.current) return;
    rafRef.current = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(() => {
    ensureLoopRef.current = ensureLoop;
  }, [ensureLoop]);

  // Measure stage dimensions & DPR via ResizeObserver
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      dprRef.current = dpr;
      metricsRef.current = computeTickerMetrics(rect.width, rect.height);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      rebuildBitmaps();
      drawFrame();
    };

    resize();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [drawFrame, rebuildBitmaps]);

  // Preload HARP hardware & milestone images into rounded offscreen bitmaps
  useEffect(() => {
    let cancelled = false;
    imagesRef.current = items.map(() => null);
    rebuildBitmaps();
    drawFrame();

    items.forEach((item, idx) => {
      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => {
        if (cancelled) return;
        imagesRef.current[idx] = img;
        bitmapsRef.current[idx] = buildRoundedCardBitmap(
          img,
          metricsRef.current,
          dprRef.current,
          item.focalY ?? 0.5,
        );
        drawFrame();
      };
      img.src = item.src;
    });

    return () => {
      cancelled = true;
    };
  }, [items, drawFrame, rebuildBitmaps]);

  // Pause animation loop whenever scrolled offscreen or tab hidden
  useEffect(() => {
    const section = sectionRef.current;
    const onVisibility = () => {
      docVisibleRef.current = !document.hidden;
      if (document.hidden) {
        stopLoop();
      } else {
        drawFrame();
        ensureLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    let observer: IntersectionObserver | null = null;
    if (section && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          inViewRef.current = Boolean(entry?.isIntersecting);
          if (inViewRef.current) {
            drawFrame();
            ensureLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0.05 },
      );
      observer.observe(section);
    }

    ensureLoop();

    return () => {
      stopLoop();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [drawFrame, ensureLoop, stopLoop]);

  // Restart loop whenever reduced-motion or pause flips back on
  useEffect(() => {
    drawFrame();
    ensureLoop();
  }, [userPaused, reduceMotion, drawFrame, ensureLoop]);

  const stepBy = useCallback(
    (delta: number) => {
      velocityRef.current = 0;
      const base =
        targetOffsetRef.current !== null
          ? Math.round(targetOffsetRef.current)
          : Math.round(offsetRef.current);
      targetOffsetRef.current = base + delta;
      if (reduceMotionRef.current) {
        offsetRef.current = targetOffsetRef.current;
        targetOffsetRef.current = null;
        drawFrame();
      } else {
        ensureLoop();
      }
    },
    [drawFrame, ensureLoop],
  );

  const togglePause = useCallback(() => {
    setUserPaused((prev) => !prev);
  }, []);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragPointerIdRef.current = e.pointerId;
    draggingRef.current = true;
    setIsDragging(true);
    targetOffsetRef.current = null;
    velocityRef.current = 0;
    lastDragXRef.current = e.clientX;
    dragSamplesRef.current = [{ x: e.clientX, t: performance.now() }];
    ensureLoop();
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || dragPointerIdRef.current !== e.pointerId) return;
    const dx = e.clientX - lastDragXRef.current;
    lastDragXRef.current = e.clientX;
    const pxPerItem = Math.max(120, metricsRef.current.cardWidth * 1.12);
    offsetRef.current -= dx / pxPerItem;

    const now = performance.now();
    dragSamplesRef.current.push({ x: e.clientX, t: now });
    if (dragSamplesRef.current.length > 6) {
      dragSamplesRef.current.shift();
    }
    drawFrame();
  };

  const finishDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || dragPointerIdRef.current !== e.pointerId) return;
    draggingRef.current = false;
    dragPointerIdRef.current = null;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture was already released
    }

    if (!reduceMotionRef.current && dragSamplesRef.current.length >= 2) {
      const first = dragSamplesRef.current[0]!;
      const last = dragSamplesRef.current[dragSamplesRef.current.length - 1]!;
      const dtSec = (last.t - first.t) / 1000;
      if (dtSec > 0.008) {
        const pxPerSec = (last.x - first.x) / dtSec;
        const pxPerItem = Math.max(120, metricsRef.current.cardWidth * 1.12);
        velocityRef.current = Math.max(-5.5, Math.min(5.5, -pxPerSec / pxPerItem));
      }
    }
    dragSamplesRef.current = [];
    ensureLoop();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === " ") {
      e.preventDefault();
      togglePause();
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="HARP Robotics field and hardware gallery"
      className={cn("relative isolate w-full overflow-hidden bg-[#0a0a0b] pb-20 text-white md:pb-32", className)}
    >
      {/* Matching ambient dark-stage wash blending directly from CategoriesShowcase above */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute left-1/2 top-1/2 h-[22rem] w-[48rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/[0.045] blur-3xl" />
        <div className="absolute -right-24 top-1/4 size-[24rem] rounded-full bg-white/[0.03] blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0a0a0b] to-transparent" />
      </div>

      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Curved image ticker"
        aria-describedby={hintId}
        tabIndex={0}
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") hoveredRef.current = true;
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch") {
            hoveredRef.current = false;
            ensureLoop();
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onKeyDown={handleKeyDown}
        className={cn(
          "relative h-[clamp(420px,62vh,620px)] w-full select-none outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent",
          isDragging ? "cursor-grabbing" : "cursor-grab",
        )}
        style={{ touchAction: "pan-y" }}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full"
        />
        {/* CSS edge fades so curved flanks dissolve smoothly into the blended #0a0a0b backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[8%] bg-gradient-to-r from-[#0a0a0b] to-transparent sm:w-[14%] sm:max-w-[180px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[8%] bg-gradient-to-l from-[#0a0a0b] to-transparent sm:w-[14%] sm:max-w-[180px]"
        />

        {/* Semantic slide list for assistive technology (matches Framer carousel contract) */}
        <ul className="sr-only">
          {items.map((item) => (
            <li key={item.id}>
              {item.title} — {item.caption}.
            </li>
          ))}
        </ul>
      </div>

      <p id={hintId} className="sr-only">
        Drag left or right to explore. Use left and right arrow keys when focused. Space pauses or
        resumes automatic motion.
      </p>
    </section>
  );
}
