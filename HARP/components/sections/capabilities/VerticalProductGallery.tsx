"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Close } from "@/components/ui/Icons";
import { PixelButton } from "@/components/ui/PixelButton";
import type { Capability } from "@/content/types";
import { cn } from "@/lib/cn";
import { ease } from "@/lib/motion";
import { GalleryPlate } from "./GalleryPlate";
import {
  computeGalleryMetrics,
  computeIndexRowLayout,
  getGallerySlotCount,
  positiveMod,
  projectGallerySlot,
  shortestCyclicTarget,
  wrappedDelta,
  type GalleryMetrics,
} from "./verticalGalleryMath";

const DEFAULT_DESKTOP_METRICS = computeGalleryMetrics(1200, 660);
const DEFAULT_MOBILE_METRICS = computeGalleryMetrics(390, 360);

/**
 * Asymmetric Editorial Vertical Product Gallery (adapted from cmsverticalgallery):
 * - Desktop (>=1100px) & Tablet (810-1099px):
 *   Aligned inside container-x with the page heading. Hovering/wheeling over the card stack
 *   loop-scrolls products infinitely without scrolling the page; wheeling on the background
 *   scrolls the page normally. Includes 1:1 grab-and-drag inertia, continuous per-frame left
 *   index breathing, imperceptible perimeter fade, and magnetic "VIEW / GO TO" pointer pill.
 * - Mobile (<810px):
 *   Touch-friendly vertical deck running the same Framer spring, clip-path unclipping,
 *   parallax media, and corner numerals with zero-scroll-trap horizontal swipe & card tap.
 */
export function VerticalProductGallery({ items }: { items: Capability[] }) {
  const reducedMotion = Boolean(useReducedMotion());
  const stageRef = useRef<HTMLDivElement>(null);
  const cardHitRef = useRef<HTMLDivElement>(null);
  const mobileStageRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  // Desktop/Tablet direct DOM refs (60-120fps physics without per-frame React renders)
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const shellRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mediaRefs = useRef<Array<HTMLDivElement | null>>([]);
  const leftNumRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const rightNumRefs = useRef<Array<HTMLSpanElement | null>>([]);

  // Continuous Framer row-list refs
  const rowListRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rowScaleRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const rowRestRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const rowFocusRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const rowDotRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const bubbleRef = useRef<HTMLDivElement>(null);

  // Mobile stage direct DOM refs
  const mCardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mShellRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mMediaRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mLeftNumRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const mRightNumRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const [metrics, setMetrics] = useState<GalleryMetrics>(DEFAULT_DESKTOP_METRICS);
  const [mobileMetrics, setMobileMetrics] = useState<GalleryMetrics>(DEFAULT_MOBILE_METRICS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const count = items.length;
  const totalSlots = useMemo(() => getGallerySlotCount(count, 12), [count]);

  // Spring physics state
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const velRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const activeIdxRef = useRef(0);
  const isDraggingRef = useRef(false);

  // Drag / wheel interaction state
  const dragRef = useRef({
    active: false,
    moved: false,
    pointerId: -1,
    startY: 0,
    lastY: 0,
    lastTime: 0,
    startPos: 0,
  });
  const mobileSwipeRef = useRef({
    active: false,
    lockedAxis: null as "x" | "y" | null,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    startPos: 0,
    moved: false,
  });
  const wheelSnapTimerRef = useRef<number | null>(null);

  // Magnetic hover bubble physics refs
  const pointerPosRef = useRef({ x: 0, y: 0, tx: 0, ty: 0, visible: false });
  const bubbleRafRef = useRef<number | null>(null);

  const paintAll = useCallback(
    (pos: number, dMetrics: GalleryMetrics, mMetrics: GalleryMetrics, reduce: boolean) => {
      if (totalSlots === 0 || count === 0) return;

      // 1. Desktop / Tablet card stack + numerals + parallax + subtle outer fade
      for (let s = 0; s < totalSlots; s++) {
        const proj = projectGallerySlot(s, pos, totalSlots, count, dMetrics, reduce);
        const card = cardRefs.current[s];
        const shell = shellRefs.current[s];
        const media = mediaRefs.current[s];
        const leftNum = leftNumRefs.current[s];
        const rightNum = rightNumRefs.current[s];

        if (card) {
          card.style.transform = `translate3d(-50%, calc(-50% + ${proj.cardY.toFixed(2)}px), 0px)`;
          card.style.zIndex = String(proj.zIndex);
          card.style.visibility = proj.visible ? "visible" : "hidden";
          card.style.opacity = String(proj.visible ? proj.cardOpacity : 0);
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

      // 2. Continuous Framer-style left index row layout (scale, height, Y, soft fade, crossfade)
      const rowAvailH = Math.max(180, Math.min(320, dMetrics.stageHeight * 0.48));
      const rowLayout = computeIndexRowLayout(count, pos, rowAvailH, 0.8);
      if (rowListRef.current) {
        rowListRef.current.style.height = `${rowLayout.totalHeight.toFixed(1)}px`;
      }
      for (let i = 0; i < count; i++) {
        const row = rowLayout.rows[i];
        if (!row) continue;
        const btn = rowRefs.current[i];
        const scaleEl = rowScaleRefs.current[i];
        const restEl = rowRestRefs.current[i];
        const focusEl = rowFocusRefs.current[i];
        const dotEl = rowDotRefs.current[i];

        if (btn) {
          btn.style.height = `${row.height.toFixed(2)}px`;
          btn.style.transform = `translate3d(0px, ${row.y.toFixed(2)}px, 0px)`;
          btn.style.opacity = String(row.rowOpacity);
        }
        if (scaleEl) {
          scaleEl.style.transform = `scale(${row.scale.toFixed(4)})`;
        }
        if (restEl) {
          restEl.style.opacity = String(row.restOpacity);
        }
        if (focusEl) {
          focusEl.style.opacity = String(row.focusOpacity);
        }
        if (dotEl) {
          dotEl.style.transform = `scale(${row.weight.toFixed(3)})`;
          dotEl.style.opacity = String(row.weight.toFixed(3));
        }
      }

      // 3. Mobile card stack (shares exact same physics coordinate `pos`)
      for (let s = 0; s < totalSlots; s++) {
        const mProj = projectGallerySlot(s, pos, totalSlots, count, mMetrics, reduce);
        const mCard = mCardRefs.current[s];
        const mShell = mShellRefs.current[s];
        const mMedia = mMediaRefs.current[s];
        const mLeft = mLeftNumRefs.current[s];
        const mRight = mRightNumRefs.current[s];

        if (mCard) {
          mCard.style.transform = `translate3d(-50%, calc(-50% + ${mProj.cardY.toFixed(2)}px), 0px)`;
          mCard.style.zIndex = String(mProj.zIndex);
          mCard.style.visibility = mProj.visible ? "visible" : "hidden";
          mCard.style.opacity = String(mProj.visible ? mProj.cardOpacity : 0);
        }
        if (mShell) {
          mShell.style.clipPath = mProj.clipPath;
          mShell.dataset.on = mProj.activeWeight > 0.7 ? "1" : "0";
        }
        if (mMedia) {
          mMedia.style.transform = `translate3d(-50%, calc(-50% + ${mProj.mediaShiftY.toFixed(2)}px), 0px) scale(${mProj.mediaScale.toFixed(4)})`;
        }
        if (mLeft) {
          mLeft.style.opacity = String(mProj.leftNumeralOpacity);
          mLeft.style.transform = `translate3d(${mProj.leftNumeralX.toFixed(1)}px, ${mProj.leftNumeralY.toFixed(1)}px, 0px) translate(-100%, -100%)`;
        }
        if (mRight) {
          mRight.style.opacity = String(mProj.rightNumeralOpacity);
          mRight.style.transform = `translate3d(${mProj.rightNumeralX.toFixed(1)}px, ${mProj.rightNumeralY.toFixed(1)}px, 0px) translateY(-100%)`;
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

  const loopCtxRef = useRef({ metrics, mobileMetrics, reducedMotion, paintAll });
  useEffect(() => {
    loopCtxRef.current = { metrics, mobileMetrics, reducedMotion, paintAll };
    paintAll(posRef.current, metrics, mobileMetrics, reducedMotion);
  }, [metrics, mobileMetrics, reducedMotion, paintAll]);

  const stopPhysics = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startPhysics = useCallback(() => {
    if (rafRef.current !== null) return;
    let lastNow = performance.now();

    const tick = (now: number) => {
      if (isDraggingRef.current) {
        rafRef.current = null;
        return;
      }

      const dt = Math.min(0.032, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const {
        metrics: dM,
        mobileMetrics: mM,
        reducedMotion: reduce,
        paintAll: paint,
      } = loopCtxRef.current;
      const target = targetRef.current;

      if (reduce) {
        posRef.current = target;
        velRef.current = 0;
        paint(target, dM, mM, true);
        rafRef.current = null;
        return;
      }

      // Responsive Framer spring: crisp settle with smooth physical inertia
      const stiffness = 260;
      const damping = 28;
      const disp = posRef.current - target;
      const accel = -stiffness * disp - damping * velRef.current;
      velRef.current += accel * dt;
      posRef.current += velRef.current * dt;

      if (Math.abs(target - posRef.current) < 0.0005 && Math.abs(velRef.current) < 0.002) {
        posRef.current = target;
        velRef.current = 0;
        paint(target, dM, mM, false);
        rafRef.current = null;
        return;
      }

      paint(posRef.current, dM, mM, false);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  // Measure both Desktop/Tablet stage and Mobile stage via ResizeObserver
  useEffect(() => {
    const cleanups: Array<() => void> = [];

    if (stageRef.current && typeof ResizeObserver !== "undefined") {
      const el = stageRef.current;
      const syncDesktop = (w: number, h: number) => {
        if (w <= 0 || h <= 0) return;
        const next = computeGalleryMetrics(w, h);
        setMetrics((prev) =>
          Math.abs(prev.stageWidth - next.stageWidth) < 1 &&
          Math.abs(prev.stageHeight - next.stageHeight) < 1
            ? prev
            : next,
        );
      };
      const r = el.getBoundingClientRect();
      syncDesktop(r.width, r.height);
      const obs = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry) syncDesktop(entry.contentRect.width, entry.contentRect.height);
      });
      obs.observe(el);
      cleanups.push(() => obs.disconnect());
    }

    if (mobileStageRef.current && typeof ResizeObserver !== "undefined") {
      const mEl = mobileStageRef.current;
      const syncMobile = (w: number, h: number) => {
        if (w <= 0 || h <= 0) return;
        const next = computeGalleryMetrics(w, h);
        setMobileMetrics((prev) =>
          Math.abs(prev.stageWidth - next.stageWidth) < 1 &&
          Math.abs(prev.stageHeight - next.stageHeight) < 1
            ? prev
            : next,
        );
      };
      const mr = mEl.getBoundingClientRect();
      syncMobile(mr.width, mr.height);
      const mObs = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry) syncMobile(entry.contentRect.width, entry.contentRect.height);
      });
      mObs.observe(mEl);
      cleanups.push(() => mObs.disconnect());
    }

    return () => {
      for (const fn of cleanups) fn();
    };
  }, []);

  // Smooth rAF magnetic pointer pill tracking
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
      if (wheelSnapTimerRef.current !== null) window.clearTimeout(wheelSnapTimerRef.current);
    };
  }, []);

  // Animate smoothly along shortest cyclic path to any item index
  const selectItemIndex = useCallback(
    (itemIdx: number) => {
      if (count === 0) return;
      const nextTarget = shortestCyclicTarget(posRef.current, itemIdx, count);
      targetRef.current = nextTarget;
      const resolvedIdx = positiveMod(itemIdx, count);

      if (loopCtxRef.current.reducedMotion || lightboxOpen) {
        posRef.current = nextTarget;
        velRef.current = 0;
        activeIdxRef.current = resolvedIdx;
        setActiveIndex(resolvedIdx);
        loopCtxRef.current.paintAll(
          nextTarget,
          loopCtxRef.current.metrics,
          loopCtxRef.current.mobileMetrics,
          true,
        );
      } else {
        startPhysics();
      }
    },
    [count, lightboxOpen, startPhysics],
  );

  // Move by discrete steps with true infinite cyclic wrap
  const moveBySteps = useCallback(
    (steps: number) => {
      if (count <= 1) return;
      const base = Math.round(targetRef.current);
      const nextTarget = base + steps;
      targetRef.current = nextTarget;
      const resolvedIdx = positiveMod(nextTarget, count);

      if (loopCtxRef.current.reducedMotion || lightboxOpen) {
        posRef.current = nextTarget;
        velRef.current = 0;
        activeIdxRef.current = resolvedIdx;
        setActiveIndex(resolvedIdx);
        loopCtxRef.current.paintAll(
          nextTarget,
          loopCtxRef.current.metrics,
          loopCtxRef.current.mobileMetrics,
          true,
        );
      } else {
        startPhysics();
      }
    },
    [count, lightboxOpen, startPhysics],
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

  // Keyboard navigation inside Lightbox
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

  // Infinite loop-scroll ONLY when cursor is over the card stack (cardHitRef).
  // When cursor is on the background, wheel scrolls the whole page naturally via Lenis.
  useEffect(() => {
    const el = cardHitRef.current;
    if (!el || count <= 1) return;

    const onWheel = (e: WheelEvent) => {
      if (lightboxOpen) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.4) return;

      const stageH = loopCtxRef.current.metrics.stageHeight || 640;
      const stepPx = loopCtxRef.current.metrics.cardStepPx || 200;
      const rawDy =
        e.deltaMode === 1
          ? e.deltaY * 32
          : e.deltaMode === 2
            ? e.deltaY * stageH
            : e.deltaY;
      if (Math.abs(rawDy) < 0.5) return;

      // Prevent both native scroll and Lenis window scroll while cursor is on the cards
      e.preventDefault();
      e.stopPropagation();

      const deltaSlots = rawDy / (stepPx * 1.1);
      const nextTarget = targetRef.current + deltaSlots;
      targetRef.current = nextTarget;

      if (loopCtxRef.current.reducedMotion) {
        const snapped = Math.round(nextTarget);
        targetRef.current = snapped;
        posRef.current = snapped;
        velRef.current = 0;
        loopCtxRef.current.paintAll(
          snapped,
          loopCtxRef.current.metrics,
          loopCtxRef.current.mobileMetrics,
          true,
        );
        return;
      }

      startPhysics();

      if (wheelSnapTimerRef.current !== null) window.clearTimeout(wheelSnapTimerRef.current);
      wheelSnapTimerRef.current = window.setTimeout(() => {
        targetRef.current = Math.round(targetRef.current);
        startPhysics();
      }, 115);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [count, lightboxOpen, startPhysics]);

  // Update magnetic hover pill position over stage
  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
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

  // Grab & drag physics on the card stack (1:1 pointer tracking + velocity inertia + snap)
  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragRef.current = {
      active: true,
      moved: false,
      pointerId: e.pointerId,
      startY: e.clientY,
      lastY: e.clientY,
      lastTime: performance.now(),
      startPos: posRef.current,
    };
    velRef.current = 0;
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;

    const totalDy = e.clientY - d.startY;
    if (!d.moved && Math.abs(totalDy) >= 5) {
      d.moved = true;
      isDraggingRef.current = true;
      setIsDragging(true);
      stopPhysics();
      try {
        cardHitRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }

    if (!d.moved) return;

    const now = performance.now();
    const dt = Math.max(0.004, (now - d.lastTime) / 1000);
    const stepPx = loopCtxRef.current.metrics.cardStepPx || 200;
    const dy = e.clientY - d.lastY;
    const instVel = -dy / stepPx / dt;
    velRef.current = velRef.current * 0.45 + Math.max(-14, Math.min(14, instVel)) * 0.55;

    d.lastY = e.clientY;
    d.lastTime = now;

    const nextPos = d.startPos - totalDy / stepPx;
    posRef.current = nextPos;
    targetRef.current = nextPos;
    loopCtxRef.current.paintAll(
      nextPos,
      loopCtxRef.current.metrics,
      loopCtxRef.current.mobileMetrics,
      loopCtxRef.current.reducedMotion,
    );
  };

  const finishCardDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    const wasMoved = d.moved;
    d.active = false;
    d.moved = false;
    isDraggingRef.current = false;
    setIsDragging(false);

    if (cardHitRef.current?.hasPointerCapture(e.pointerId)) {
      try {
        cardHitRef.current.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }

    if (wasMoved) {
      const coast = loopCtxRef.current.reducedMotion ? 0 : velRef.current * 0.16;
      targetRef.current = Math.round(posRef.current + coast);
      startPhysics();
    }
  };

  const handleShellClick = (slotIdx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (totalSlots === 0 || count === 0) return;
    if (isDraggingRef.current) return;

    const deltaToCenter = wrappedDelta(slotIdx, posRef.current, totalSlots);
    if (Math.abs(deltaToCenter) < 0.35) {
      openLightbox(e.currentTarget);
    } else {
      targetRef.current = Math.round(posRef.current + deltaToCenter);
      startPhysics();
    }
  };

  // Mobile horizontal swipe scrub (keeps vertical page scroll 100% native via touch-action: pan-y)
  const handleMobilePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    mobileSwipeRef.current = {
      active: true,
      lockedAxis: null,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      startPos: posRef.current,
      moved: false,
    };
  };

  const handleMobilePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const m = mobileSwipeRef.current;
    if (!m.active || m.pointerId !== e.pointerId) return;

    const dx = e.clientX - m.startX;
    const dy = e.clientY - m.startY;

    if (!m.lockedAxis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      m.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
      if (m.lockedAxis === "y") {
        m.active = false;
        return;
      }
      m.moved = true;
      isDraggingRef.current = true;
      stopPhysics();
    }

    if (m.lockedAxis !== "x") return;

    const now = performance.now();
    const dt = Math.max(0.004, (now - m.lastTime) / 1000);
    const swipeSpan = Math.max(150, loopCtxRef.current.mobileMetrics.stageWidth * 0.45);
    const instVel = -(e.clientX - m.lastX) / swipeSpan / dt;
    velRef.current = velRef.current * 0.45 + Math.max(-12, Math.min(12, instVel)) * 0.55;

    m.lastX = e.clientX;
    m.lastTime = now;

    const nextPos = m.startPos - dx / swipeSpan;
    posRef.current = nextPos;
    targetRef.current = nextPos;
    loopCtxRef.current.paintAll(
      nextPos,
      loopCtxRef.current.metrics,
      loopCtxRef.current.mobileMetrics,
      loopCtxRef.current.reducedMotion,
    );
  };

  const finishMobileSwipe = (e: React.PointerEvent<HTMLDivElement>) => {
    const m = mobileSwipeRef.current;
    if (!m.active || m.pointerId !== e.pointerId) return;
    const wasMoved = m.moved;
    m.active = false;
    m.lockedAxis = null;
    isDraggingRef.current = false;

    if (wasMoved) {
      const coast = loopCtxRef.current.reducedMotion ? 0 : velRef.current * 0.14;
      targetRef.current = Math.round(posRef.current + coast);
      startPhysics();
      requestAnimationFrame(() => {
        mobileSwipeRef.current.moved = false;
      });
    }
  };

  const handleMobileShellClick = (slotIdx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (mobileSwipeRef.current.moved || totalSlots === 0 || count === 0) return;
    const deltaToCenter = wrappedDelta(slotIdx, posRef.current, totalSlots);
    if (Math.abs(deltaToCenter) < 0.35) {
      openLightbox(e.currentTarget);
    } else {
      targetRef.current = Math.round(posRef.current + deltaToCenter);
      startPhysics();
    }
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      moveBySteps(1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      moveBySteps(-1);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectItemIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      selectItemIndex(count - 1);
    }
  };

  if (count === 0) return null;

  const activeItem = items[activeIndex] ?? items[0]!;
  const activeTag = activeItem.tag && activeItem.tag !== "TBD" ? activeItem.tag : null;
  const hoveredIsActive =
    hoveredSlot !== null && positiveMod(hoveredSlot, count) === activeIndex;

  return (
    <>
      {/* ===================================================================
       * DESKTOP & TABLET INTERACTIVE GALLERY (>= 810px)
       * Aligned inside container-x; card stack captures wheel/drag only over cards
       * =================================================================== */}
      <div className="container-x hidden md:block">
        <div
          ref={stageRef}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Products showcase"
          data-drag={isDragging ? "1" : "0"}
          data-hover={hoveredSlot !== null ? "1" : "0"}
          onKeyDown={handleStageKeyDown}
          onPointerMove={handleStagePointerMove}
          onPointerLeave={() => {
            pointerPosRef.current.visible = false;
            setHoveredSlot(null);
          }}
          className="vg-stage relative isolate h-[clamp(560px,78svh,840px)] w-full select-none overflow-hidden bg-paper text-ink outline-none focus-visible:outline-1 focus-visible:outline-dashed focus-visible:outline-black/30 focus-visible:-outline-offset-4"
        >
          {/* Left Vertical Title Index Rail & Controls — aligned flush at left: 0 */}
          <nav
            aria-label="Product index"
            data-vg-control="nav"
            className="absolute z-20 flex flex-col items-start justify-center"
            style={{
              left: `${metrics.leftColumnLeft}px`,
              top: "50%",
              transform: "translateY(-50%)",
              width: `${metrics.leftColumnMaxWidth}px`,
            }}
          >
            {/* Live dynamic system status line */}
            <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-soft">
                <span className="size-1.5 rounded-full bg-accent ring-1 ring-ink/25" aria-hidden />
                {String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
              {activeTag && (
                <span className="rounded-full border border-black/10 bg-surface px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-soft">
                  {activeTag}
                </span>
              )}
            </div>

            {/* Continuous physics-driven title list (+4px font scale, clean spacing) */}
            <div
              ref={rowListRef}
              className="relative w-full"
              style={{
                height: `${computeIndexRowLayout(count, 0, 320, 0.8).totalHeight}px`,
              }}
            >
              {items.map((item, idx) => {
                const initLayout = computeIndexRowLayout(count, 0, 320, 0.8).rows[idx]!;
                const isCurrent = idx === activeIndex;

                return (
                  <button
                    key={item.slug ?? item.index}
                    ref={(el) => {
                      rowRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => selectItemIndex(idx)}
                    aria-current={isCurrent ? "true" : undefined}
                    aria-label={item.title}
                    className="vg-row absolute left-0 top-0 flex w-full items-center justify-start text-left outline-none"
                    style={{
                      height: `${initLayout.height.toFixed(2)}px`,
                      transform: `translate3d(0px, ${initLayout.y.toFixed(2)}px, 0px)`,
                      opacity: initLayout.rowOpacity,
                    }}
                  >
                    <span className="vg-nudge flex items-center gap-2.5">
                      <span
                        ref={(el) => {
                          rowDotRefs.current[idx] = el;
                        }}
                        aria-hidden
                        className="inline-block size-1.5 shrink-0 rounded-full bg-accent ring-1 ring-ink/30"
                        style={{
                          transform: `scale(${initLayout.weight.toFixed(3)})`,
                          opacity: initLayout.weight,
                        }}
                      />
                      <span
                        ref={(el) => {
                          rowScaleRefs.current[idx] = el;
                        }}
                        data-part="scale"
                        className="relative inline-block origin-left"
                        style={{
                          transform: `scale(${initLayout.scale.toFixed(4)})`,
                        }}
                      >
                        <span
                          ref={(el) => {
                            rowRestRefs.current[idx] = el;
                          }}
                          data-part="rest"
                          className="block whitespace-nowrap font-sans text-[clamp(1.2rem,1.52vw,1.52rem)] font-normal leading-[1.2] tracking-[-0.025em] text-ink/35"
                          style={{ opacity: initLayout.restOpacity }}
                        >
                          {item.title}
                        </span>
                        <span
                          ref={(el) => {
                            rowFocusRefs.current[idx] = el;
                          }}
                          data-part="focus"
                          aria-hidden="true"
                          className="pointer-events-none absolute left-0 top-0 block whitespace-nowrap font-sans text-[clamp(1.2rem,1.52vw,1.52rem)] font-medium leading-[1.2] tracking-[-0.03em] text-ink"
                          style={{ opacity: initLayout.focusOpacity }}
                        >
                          {item.title}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Action dock (44px min touch targets) */}
            <div className="mt-7 flex flex-wrap items-center gap-2.5 pt-2">
              <Link
                href={`/capabilities/${activeItem.slug}`}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 font-mono text-[11px] uppercase tracking-[0.05em] text-white transition-[background-color,color,transform,scale] duration-[150ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:bg-accent [@media(hover:hover)]:hover:text-ink"
              >
                Open Specs
                <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
              <button
                type="button"
                aria-label="Preview active product"
                onClick={(e) => openLightbox(e.currentTarget)}
                className="inline-flex h-11 items-center rounded-full border border-black/15 px-4 font-mono text-[11px] uppercase tracking-[0.05em] text-ink transition-[border-color,background-color,transform,scale] duration-[150ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-surface"
              >
                Preview
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous product"
                  onClick={() => moveBySteps(-1)}
                  className="grid size-11 place-items-center rounded-full border border-black/15 text-ink transition-[border-color,background-color,transform,scale] duration-[150ms] ease-expo active:scale-[0.94] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-surface"
                >
                  <ArrowLeft className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="Next product"
                  onClick={() => moveBySteps(1)}
                  className="grid size-11 place-items-center rounded-full border border-black/15 text-ink transition-[border-color,background-color,transform,scale] duration-[150ms] ease-expo active:scale-[0.94] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-surface"
                >
                  <ArrowRight className="size-4" aria-hidden />
                </button>
              </div>
            </div>
          </nav>

          {/* Alpha-masked visual wrapper spanning the stage height so outer cards dissolve seamlessly */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 11%, black 89%, transparent 100%)",
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 11%, black 89%, transparent 100%)",
            }}
          >
            {/* Interactive card-column hit zone: loop-scroll & drag ONLY trigger over cards */}
            <div
              ref={cardHitRef}
              data-lenis-prevent
              onPointerDown={handleCardPointerDown}
              onPointerMove={handleCardPointerMove}
              onPointerUp={finishCardDrag}
              onPointerCancel={finishCardDrag}
              onPointerLeave={() => {
                setHoveredSlot(null);
              }}
              className="vg-card-hit pointer-events-auto absolute overflow-visible"
              style={{
                left: `${metrics.galleryCenterX.toFixed(1)}px`,
                top: "50%",
                width: `${metrics.cardWidth.toFixed(1)}px`,
                height: `${metrics.stackHeight.toFixed(1)}px`,
                transform: "translate3d(-50%, -50%, 0px)",
                touchAction: "none",
              }}
            >
              {/* Cycling Vertical Clipped Card Track */}
              {Array.from({ length: totalSlots }, (_, slotIdx) => {
                const init = projectGallerySlot(slotIdx, 0, totalSlots, count, metrics, reducedMotion);
                const item = items[init.itemIndex]!;

                return (
                  <div
                    key={`vg-slot-${slotIdx}`}
                    ref={(el) => {
                      cardRefs.current[slotIdx] = el;
                    }}
                    data-slot={slotIdx}
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "50%",
                      width: `${metrics.cardWidth.toFixed(1)}px`,
                      height: `${metrics.cardHeight.toFixed(1)}px`,
                      transform: `translate3d(-50%, calc(-50% + ${init.cardY.toFixed(2)}px), 0px)`,
                      zIndex: init.zIndex,
                      visibility: init.visible ? "visible" : "hidden",
                      opacity: init.visible ? init.cardOpacity : 0,
                      pointerEvents: "none",
                      willChange: "transform, opacity",
                    }}
                  >
                    {/* Flanking left numeral (slides outward with clip-path & fades in when active) */}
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

                    {/* Flanking right numeral (tracks clipped bottom-right corner when inactive) */}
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
                        "vg-shell pointer-events-auto relative block size-full overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-focus",
                        item.mediaTone === "light"
                          ? "bg-paper ring-1 ring-inset ring-black/10"
                          : "bg-surface",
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
                          sizes="(min-width:1200px) 920px, 58vw"
                        />
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Magnetic Pointer Pill ("VIEW" on active card / "GO TO" on inactive cards) */}
          <div
            ref={bubbleRef}
            aria-hidden
            data-vg-bubble="1"
            data-on={hoveredSlot !== null && !isDragging && !reducedMotion ? "1" : "0"}
            className="vg-bubble pointer-events-none absolute left-0 top-0 z-40 hidden [@media(hover:hover)_and_(pointer:fine)]:block"
          >
            <div className="vg-pill whitespace-nowrap rounded-full bg-ink px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-white shadow-md">
              {hoveredIsActive ? "View" : "Go to"}
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================
       * MOBILE DYNAMIC VERTICAL GALLERY (< 810px)
       * Same Framer spring, clip-path expansion, parallax & numerals
       * with seamless alpha edge dissolve, zero-scroll-trap swipe & card tap
       * =================================================================== */}
      <div className="md:hidden">
        {/* Top active header + prev/next controls */}
        <div className="container-x pb-3 pt-2">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-soft">
                  <span className="size-1.5 rounded-full bg-accent ring-1 ring-ink/25" aria-hidden />
                  {String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                </span>
                {activeTag && (
                  <span className="rounded-full border border-black/10 bg-surface px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.05em] text-soft">
                    {activeTag}
                  </span>
                )}
              </div>
              <div className="mt-1.5 min-h-[1.75rem] overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.h2
                    key={activeItem.slug ?? activeItem.index}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.24, ease }}
                    className="font-sans text-[clamp(1.1rem,4.5vw,1.4rem)] font-medium leading-[1.2] tracking-[-0.03em] text-ink"
                  >
                    {activeItem.title}
                  </motion.h2>
                </AnimatePresence>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-label="Previous product"
                onClick={() => moveBySteps(-1)}
                className="grid size-11 place-items-center rounded-full border border-black/15 text-ink transition-transform duration-150 active:scale-[0.94]"
              >
                <ArrowLeft className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Next product"
                onClick={() => moveBySteps(1)}
                className="grid size-11 place-items-center rounded-full border border-black/15 text-ink transition-transform duration-150 active:scale-[0.94]"
              >
                <ArrowRight className="size-4" aria-hidden />
              </button>
            </div>
          </div>

          {/* Interactive product pills (44px min touch targets) */}
          <div
            role="tablist"
            aria-label="Choose product system"
            className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                    "inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 font-sans text-[13px] font-medium tracking-[-0.01em] transition-[border-color,background-color,color,transform] duration-[150ms] ease-expo active:scale-[0.97]",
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
                  <span className="font-mono text-[11px] opacity-75">{item.index}</span>
                  <span className="hidden sm:inline">{item.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile physics vertical deck with imperceptible alpha edge mask */}
        <div
          ref={mobileStageRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Products mobile gallery"
          onPointerDown={handleMobilePointerDown}
          onPointerMove={handleMobilePointerMove}
          onPointerUp={finishMobileSwipe}
          onPointerCancel={finishMobileSwipe}
          className="relative isolate h-[340px] w-full select-none overflow-hidden bg-paper sm:h-[420px]"
          style={{
            touchAction: "pan-y",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)",
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)",
          }}
        >
          {Array.from({ length: totalSlots }, (_, slotIdx) => {
            const mInit = projectGallerySlot(
              slotIdx,
              0,
              totalSlots,
              count,
              mobileMetrics,
              reducedMotion,
            );
            const item = items[mInit.itemIndex]!;

            return (
              <div
                key={`vg-m-slot-${slotIdx}`}
                ref={(el) => {
                  mCardRefs.current[slotIdx] = el;
                }}
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: `${mobileMetrics.cardWidth.toFixed(1)}px`,
                  height: `${mobileMetrics.cardHeight.toFixed(1)}px`,
                  transform: `translate3d(-50%, calc(-50% + ${mInit.cardY.toFixed(2)}px), 0px)`,
                  zIndex: mInit.zIndex,
                  visibility: mInit.visible ? "visible" : "hidden",
                  opacity: mInit.visible ? mInit.cardOpacity : 0,
                  pointerEvents: "none",
                  willChange: "transform, opacity",
                }}
              >
                <span
                  ref={(el) => {
                    mLeftNumRefs.current[slotIdx] = el;
                  }}
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-1/2 font-mono text-[12px] leading-none text-soft"
                  style={{
                    opacity: mInit.leftNumeralOpacity,
                    transform: `translate3d(${mInit.leftNumeralX.toFixed(1)}px, ${mInit.leftNumeralY.toFixed(1)}px, 0px) translate(-100%, -100%)`,
                  }}
                >
                  ({mInit.itemIndex + 1})
                </span>

                <span
                  ref={(el) => {
                    mRightNumRefs.current[slotIdx] = el;
                  }}
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-1/2 font-mono text-[12px] leading-none text-soft"
                  style={{
                    opacity: mInit.rightNumeralOpacity,
                    transform: `translate3d(${mInit.rightNumeralX.toFixed(1)}px, ${mInit.rightNumeralY.toFixed(1)}px, 0px) translateY(-100%)`,
                  }}
                >
                  ({mInit.itemIndex + 1})
                </span>

                <button
                  ref={(el) => {
                    mShellRefs.current[slotIdx] = el;
                  }}
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  onClick={(e) => handleMobileShellClick(slotIdx, e)}
                  className={cn(
                    "pointer-events-auto relative block size-full overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-focus",
                    item.mediaTone === "light"
                      ? "bg-paper ring-1 ring-inset ring-black/10"
                      : "bg-surface",
                  )}
                  style={{ clipPath: mInit.clipPath }}
                >
                  <div
                    ref={(el) => {
                      mMediaRefs.current[slotIdx] = el;
                    }}
                    className="pointer-events-none absolute left-1/2 top-1/2 will-change-transform"
                    style={{
                      width: `${mobileMetrics.cardWidth.toFixed(1)}px`,
                      height: `${(mobileMetrics.cardHeight * 1.16).toFixed(1)}px`,
                      transform: `translate3d(-50%, calc(-50% + ${mInit.mediaShiftY.toFixed(2)}px), 0px) scale(${mInit.mediaScale.toFixed(4)})`,
                    }}
                  >
                    <GalleryPlate item={item} index={mInit.itemIndex} sizes="92vw" />
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Mobile bottom actions */}
        <div className="container-x flex flex-wrap items-center gap-2.5 pt-3">
          <Link
            href={`/capabilities/${activeItem.slug}`}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 font-mono text-[11px] uppercase tracking-[0.05em] text-white transition-transform duration-150 active:scale-[0.97]"
          >
            Open Specs
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={(e) => openLightbox(e.currentTarget)}
            className="inline-flex h-11 items-center rounded-full border border-black/15 px-4 font-mono text-[11px] uppercase tracking-[0.05em] text-ink transition-transform duration-150 active:scale-[0.97]"
          >
            Preview
          </button>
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
              <div
                className={cn(
                  "relative aspect-[16/9] w-full border-b border-line",
                  activeItem.mediaTone === "light" ? "bg-paper" : "bg-[#101110]",
                )}
              >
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
                    className="mt-1 font-sans text-[clamp(1.35rem,2.4vw,1.9rem)] font-medium tracking-[-0.03em] text-ink"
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
