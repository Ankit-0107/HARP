"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

type Phase = "intro" | "reveal" | "done";

const LOGO_VIDEO_SRC = "/assets/harp/brand/HARP_logo-animation_black.mp4";
/** Logo reveal completes around 2.5s; transition into portal reveal at 2.7s for a crisp hold. */
const REVEAL_AT_SEC = 2.7;
const FALLBACK_REVEAL_MS = 3200;
const EXIT_DURATION_MS = 1150;
const REVEAL_MASK_ID = "harp-page-reveal-mask";

/**
 * Persists only in the live JS module scope so:
 *  - Every fresh load or page refresh plays the intro sequence once.
 *  - In-app SPA navigations back to `/` skip repeating the curtain.
 */
let hasPlayedInDocument = false;

/**
 * Home-only first-load curtain inspired by cominvi.com.mx:
 *  1. Full-viewport pure black curtain playing HARP's centered logo animation video.
 *  2. Expanding rounded-rectangle SVG mask reveals the hero from center outward while
 *     the emblem briefly floats over the opening window and dissolves away.
 */
export function BootCurtain() {
  const reduceMotion = Boolean(useReducedMotion());
  const videoRef = useRef<HTMLVideoElement>(null);
  const revealedRef = useRef(false);
  const unmountTimerRef = useRef<number | null>(null);

  const [phase, setPhase] = useState<Phase>(() =>
    hasPlayedInDocument ? "done" : "intro",
  );

  const triggerReveal = useCallback(() => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    hasPlayedInDocument = true;
    setPhase("reveal");
    if (unmountTimerRef.current !== null) {
      window.clearTimeout(unmountTimerRef.current);
    }
    unmountTimerRef.current = window.setTimeout(
      () => setPhase("done"),
      reduceMotion ? 320 : EXIT_DURATION_MS,
    );
  }, [reduceMotion]);

  useEffect(() => {
    if (phase !== "intro") return;

    const v = videoRef.current;
    if (reduceMotion) {
      const quick = window.setTimeout(triggerReveal, 180);
      return () => window.clearTimeout(quick);
    }

    if (v) {
      v.muted = true;
      void v.play().catch(() => {
        // Autoplay blocked fallback: reveal cleanly after a short beat.
        window.setTimeout(triggerReveal, 600);
      });
    }

    const fallback = window.setTimeout(triggerReveal, FALLBACK_REVEAL_MS);
    return () => {
      window.clearTimeout(fallback);
    };
  }, [phase, reduceMotion, triggerReveal]);

  useEffect(() => {
    return () => {
      if (unmountTimerRef.current !== null) {
        window.clearTimeout(unmountTimerRef.current);
      }
    };
  }, []);

  if (phase === "done") return null;

  const isRevealing = phase === "reveal";

  return (
    <div
      aria-hidden="true"
      data-boot-phase={phase}
      className={
        isRevealing
          ? "pointer-events-none fixed inset-0 z-[100] overflow-hidden"
          : "fixed inset-0 z-[100] overflow-hidden"
      }
    >
      {/* Dark curtain with expanding centered rounded-portal mask (mirrors cominvi.com.mx #pageRevealMask) */}
      {reduceMotion ? (
        <motion.div
          className="absolute inset-0 bg-black"
          initial={{ opacity: 1 }}
          animate={{ opacity: isRevealing ? 0 : 1 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
        />
      ) : (
        <motion.svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="xMidYMid slice"
          initial={{ opacity: 1 }}
          animate={{ opacity: isRevealing ? 0 : 1 }}
          transition={{
            duration: 0.45,
            delay: isRevealing ? 0.52 : 0,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          <defs>
            <mask id={REVEAL_MASK_ID}>
              <rect x="0" y="0" width="1000" height="1000" fill="white" />
              <motion.rect
                rx="64"
                ry="64"
                fill="black"
                initial={{ x: 500, y: 500, width: 0, height: 0 }}
                animate={
                  isRevealing
                    ? { x: -40, y: -40, width: 1080, height: 1080, rx: 32, ry: 32 }
                    : { x: 500, y: 500, width: 0, height: 0 }
                }
                transition={{
                  duration: 0.95,
                  ease: [0.76, 0, 0.24, 1],
                }}
              />
            </mask>
          </defs>
          <rect
            x="0"
            y="0"
            width="1000"
            height="1000"
            fill="#000000"
            mask={`url(#${REVEAL_MASK_ID})`}
          />
        </motion.svg>
      )}

      {/* Centered HARP logo animation video on seamless black blend; floats briefly during reveal then dissolves */}
      {!reduceMotion && (
        <motion.div
          className="pointer-events-none absolute inset-0 grid place-items-center"
          initial={{ opacity: 1, transform: "scale(1)" }}
          animate={{
            opacity: isRevealing ? 0 : 1,
            transform: isRevealing ? "scale(1.05)" : "scale(1)",
          }}
          transition={{
            opacity: { duration: 0.58, delay: isRevealing ? 0.22 : 0, ease: [0.23, 1, 0.32, 1] },
            transform: { duration: 0.72, ease: [0.16, 1, 0.3, 1] },
          }}
        >
          <video
            ref={videoRef}
            src={LOGO_VIDEO_SRC}
            autoPlay
            muted
            playsInline
            preload="auto"
            onTimeUpdate={(e) => {
              if (e.currentTarget.currentTime >= REVEAL_AT_SEC) {
                triggerReveal();
              }
            }}
            onEnded={triggerReveal}
            onError={triggerReveal}
            className="h-auto max-h-[96svh] w-[min(92vw,760px)] object-contain mix-blend-lighten brightness-[0.94] contrast-[1.18]"
          />
        </motion.div>
      )}
    </div>
  );
}
