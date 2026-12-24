"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

/** Builds a small tileable monochrome grain canvas once to prevent gradient banding. */
function createGrainCanvas(size = 160): HTMLCanvasElement {
  const tile = document.createElement("canvas");
  tile.width = size;
  tile.height = size;
  const ctx = tile.getContext("2d");
  if (!ctx) return tile;
  const img = ctx.createImageData(size, size);
  const data = img.data;
  // Deterministic LCG noise so grain stays uniform across renders
  let seed = 1337;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = (seed >>> 24) & 255;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return tile;
}

function drawDiagonalBeam(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cx: number,
  cy: number,
  angleRad: number,
  halfSpan: number,
  stops: Array<[number, string]>,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);
  const g = ctx.createLinearGradient(-halfSpan, 0, halfSpan, 0);
  for (const [offset, color] of stops) {
    g.addColorStop(offset, color);
  }
  ctx.fillStyle = g;
  const diag = Math.hypot(w, h) * 1.4;
  ctx.fillRect(-halfSpan, -diag, halfSpan * 2, diag * 2);
  ctx.restore();
}

/**
 * Ambient volumetric lighting canvas inspired by microsoft.ai's drifting diagonal light beams.
 * Tunes the diffused light ribbons and subtle film grain to HARP's obsidian + acid-lime palette,
 * smoothly trailing the cursor with exponential lag and zero per-frame React renders.
 */
export function AmbientLightCanvas({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = Boolean(useReducedMotion());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grainTile = createGrainCanvas(160);
    const grainPattern = ctx.createPattern(grainTile, "repeat");

    const state = {
      w: 1280,
      h: 720,
      targetX: 0.28,
      targetY: 0.72,
      curX: 0.28,
      curY: 0.72,
      pointerActive: false,
      inView: true,
      docVisible: !document.hidden,
      time: 0,
      lastNow: 0,
    };

    let rafId: number | null = null;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect?.width ?? window.innerWidth));
      const h = Math.max(1, Math.round(rect?.height ?? window.innerHeight));
      // Keep canvas near 1x CSS pixels (capped at 1600px wide) for silky gradients & crisp fine grain
      const scale = Math.min(1, 1600 / w);
      state.w = Math.max(1, Math.round(w * scale));
      state.h = Math.max(1, Math.round(h * scale));
      canvas.width = state.w;
      canvas.height = state.h;
    };

    const draw = () => {
      const { w, h, curX, curY } = state;

      // 1. Deep slate-obsidian atmospheric base matching HARP dark sections (#0a0b0d)
      const base = ctx.createLinearGradient(0, 0, w, h);
      base.addColorStop(0, "#10161c");
      base.addColorStop(0.52, "#0c0f13");
      base.addColorStop(1, "#0a0a0b");
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);

      // 2. Optical screen-blended ambient light ribbons echoing microsoft.ai's diagonal glow
      ctx.globalCompositeOperation = "screen";

      // Soft cool steel atmospheric wash opposite the active cursor focal point
      const steelX = w * (1 - curX * 0.65);
      const steelY = h * (0.28 + (1 - curY) * 0.35);
      const steelRad = ctx.createRadialGradient(
        steelX,
        steelY,
        0,
        steelX,
        steelY,
        Math.hypot(w, h) * 0.62,
      );
      steelRad.addColorStop(0, "rgba(104, 134, 156, 0.24)");
      steelRad.addColorStop(0.5, "rgba(62, 86, 104, 0.10)");
      steelRad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = steelRad;
      ctx.fillRect(0, 0, w, h);

      // Primary diagonal HARP lime-gold caustic ribbon smoothly trailing pointer
      const mainHalf = Math.max(w, h) * 0.34;
      drawDiagonalBeam(ctx, w, h, curX * w, curY * h, -0.58, mainHalf, [
        [0, "rgba(200, 250, 0, 0)"],
        [0.34, "rgba(156, 186, 52, 0.08)"],
        [0.52, "rgba(200, 250, 0, 0.19)"],
        [0.72, "rgba(218, 224, 172, 0.07)"],
        [1, "rgba(200, 250, 0, 0)"],
      ]);

      // Localized soft cursor aura so pointer movement reads unmistakably yet diffused
      const auraR = Math.min(w, h) * 0.58;
      const aura = ctx.createRadialGradient(curX * w, curY * h, 0, curX * w, curY * h, auraR);
      aura.addColorStop(0, "rgba(200, 250, 0, 0.17)");
      aura.addColorStop(0.38, "rgba(182, 206, 118, 0.08)");
      aura.addColorStop(0.72, "rgba(92, 118, 134, 0.03)");
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);

      // Counter-diagonal warm champagne-silver ribbon in opposing corner for balanced studio composition
      const counterX = w * (1.06 - curX * 0.34);
      const counterY = h * (0.94 - curY * 0.52);
      const counterHalf = Math.max(w, h) * 0.28;
      drawDiagonalBeam(ctx, w, h, counterX, counterY, -0.54, counterHalf, [
        [0, "rgba(224, 212, 168, 0)"],
        [0.44, "rgba(224, 212, 168, 0.07)"],
        [0.56, "rgba(232, 224, 186, 0.13)"],
        [0.78, "rgba(122, 146, 162, 0.05)"],
        [1, "rgba(224, 212, 168, 0)"],
      ]);

      // Subtle central dark readability trough so white display typography stays crisp
      ctx.globalCompositeOperation = "source-over";
      const readMask = ctx.createRadialGradient(
        w * 0.28,
        h * 0.52,
        0,
        w * 0.32,
        h * 0.52,
        Math.max(w, h) * 0.55,
      );
      readMask.addColorStop(0, "rgba(8, 10, 12, 0.32)");
      readMask.addColorStop(1, "rgba(8, 10, 12, 0)");
      ctx.fillStyle = readMask;
      ctx.fillRect(0, 0, w, h);

      // 3. Fine monochrome film grain pass to eliminate banding & echo microsoft.ai's tactile sheen
      if (grainPattern) {
        ctx.globalCompositeOperation = "overlay";
        ctx.globalAlpha = 0.065;
        ctx.fillStyle = grainPattern;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const tick = (now: number) => {
      rafId = null;
      if (!state.inView || !state.docVisible) {
        state.lastNow = 0;
        return;
      }

      const prev = state.lastNow || now;
      state.lastNow = now;
      const dtSec = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      state.time += dtSec;

      if (!state.pointerActive) {
        // Gentle idle studio drift when cursor isn't moving across the hero
        state.targetX = 0.5 + Math.sin(state.time * 0.24) * 0.28;
        state.targetY = 0.48 + Math.cos(state.time * 0.19) * 0.22;
      }

      // Velvety exponential trailing lag matching microsoft.ai's slow fluid drift
      const easeFactor = 1 - Math.exp(-2.8 * dtSec);
      state.curX += (state.targetX - state.curX) * easeFactor;
      state.curY += (state.targetY - state.curY) * easeFactor;

      draw();
      rafId = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (reduceMotion || rafId !== null || !state.inView || !state.docVisible) return;
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      state.lastNow = 0;
    };

    const host = canvas.parentElement;
    const section = host?.parentElement ?? null;

    const onPointerMove = (e: PointerEvent) => {
      if (reduceMotion || e.pointerType === "touch" || !host) return;
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      if (e.clientY < rect.top || e.clientY > rect.bottom) {
        state.pointerActive = false;
        return;
      }
      state.pointerActive = true;
      state.targetX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      state.targetY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      ensureLoop();
    };

    const onPointerLeave = () => {
      state.pointerActive = false;
    };

    const onVisibility = () => {
      state.docVisible = !document.hidden;
      if (document.hidden) {
        stopLoop();
      } else {
        draw();
        ensureLoop();
      }
    };

    resize();
    draw();
    requestAnimationFrame(() => setReady(true));

    const ro = typeof ResizeObserver !== "undefined" && host ? new ResizeObserver(() => {
      resize();
      draw();
    }) : null;
    if (ro && host) ro.observe(host);

    const io = typeof IntersectionObserver !== "undefined" && host
      ? new IntersectionObserver(
          (entries) => {
            state.inView = Boolean(entries[0]?.isIntersecting);
            if (state.inView) {
              draw();
              ensureLoop();
            } else {
              stopLoop();
            }
          },
          { threshold: 0.02 },
        )
      : null;
    if (io && host) io.observe(host);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    section?.addEventListener("pointerleave", onPointerLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    ensureLoop();

    return () => {
      stopLoop();
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      section?.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduceMotion]);

  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {/* Instant CSS fallback matching the diagonal studio beam palette prior to canvas hydration */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 54% at 32% 52%, rgba(12,15,19,0.72) 38%, rgba(10,11,13,0) 100%), linear-gradient(33deg, rgba(200,250,0,0.16) 0%, rgba(224,212,168,0.10) 16%, #0c0f13 36%, #10161c 70%, rgba(104,134,156,0.22) 90%, rgba(200,250,0,0.14) 100%)",
        }}
      />
      <canvas
        ref={canvasRef}
        className={cn(
          "absolute inset-0 block h-full w-full transition-opacity duration-700 ease-out motion-reduce:transition-none",
          ready ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
}
