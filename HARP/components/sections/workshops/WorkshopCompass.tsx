"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { ArrowUpRight } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
import { WORKSHOP_COMPASS_STEPS, type WorkshopCompassStep } from "./workshopCompassData";
import {
  COMPASS_BRACKET_HALF_DEG,
  COMPASS_STEP_DEG,
  buildArcPath,
  buildReticleBracketPath,
  buildTickPath,
  clamp,
  computeCompassGeometry,
  computeDegreeMarkers,
  computeOrbitNumeralPose,
  getCompassActiveIndex,
  getStepProgress,
  type CompassGeometry,
} from "./workshopCompassMath";

/* Apple critically damped spring physics: responsive, interruptible, zero overshoot. */
const COMPASS_SPRING = { stiffness: 190, damping: 32, mass: 0.55 };
const SEGMENT_SPRING = { type: "spring" as const, stiffness: 360, damping: 34, mass: 0.8 };
const MASK_EASE = [0.08, 0.78, 0.56, 1] as const;

export function WorkshopCompass({
  steps = WORKSHOP_COMPASS_STEPS,
  label = "Workshop tracks: College, School, and Professional",
}: {
  steps?: WorkshopCompassStep[];
  label?: string;
}) {
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = hydrated && Boolean(prefersReducedMotion);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const dialGroupRef = useRef<SVGGElement>(null);
  const activeArcRef = useRef<SVGPathElement>(null);
  const activeTicksRef = useRef<SVGPathElement>(null);
  const degreeTextRefs = useRef<(SVGTextElement | null)[]>([]);
  const orbitBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const drumListRef = useRef<HTMLDivElement>(null);
  const mediaScaleRef = useRef<HTMLDivElement>(null);

  const [size, setSize] = useState<{ w: number; h: number }>({ w: 1440, h: 900 });
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  const count = steps.length;
  const maxDeg = (count - 1) * COMPASS_STEP_DEG;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, COMPASS_SPRING);

  const geom = useMemo<CompassGeometry>(
    () => computeCompassGeometry(size.w, size.h),
    [size.w, size.h],
  );
  const isTablet = !geom.isMobile && geom.width < 1120;
  const drumRowH = geom.isMobile ? 84 : 138;
  const drumFontSize = geom.isMobile ? 38 : 64;

  // Compound SVG paths rebuilt only on resize (~5 SVG nodes total instead of hundreds of lines)
  const staticPaths = useMemo(() => {
    const startDeg = -55;
    const endDeg = maxDeg + 55;
    return {
      baseArc: buildArcPath(geom.cx, geom.cy, geom.radius, startDeg, endDeg),
      baseTicks: buildTickPath(geom.cx, geom.cy, geom.radius, startDeg, endDeg),
      upperBracket: buildReticleBracketPath(
        geom.cx,
        geom.cy,
        geom.radius,
        -COMPASS_BRACKET_HALF_DEG,
        true,
      ),
      lowerBracket: buildReticleBracketPath(
        geom.cx,
        geom.cy,
        geom.radius,
        COMPASS_BRACKET_HALF_DEG,
        false,
      ),
      degreeMarkers: computeDegreeMarkers(geom, [-25, 25, 50, 75]),
    };
  }, [geom, maxDeg]);

  useEffect(() => {
    if (reduceMotion) return;
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduceMotion]);

  const applyProgress = useCallback(
    (progress: number) => {
      const p = Math.max(0, Math.min(1, progress));
      const rotDeg = -p * maxDeg;

      if (dialGroupRef.current) {
        dialGroupRef.current.setAttribute(
          "transform",
          `rotate(${rotDeg.toFixed(3)} ${geom.cx.toFixed(1)} ${geom.cy.toFixed(1)})`,
        );
      }

      const activeEnd = Math.abs(rotDeg);
      if (activeArcRef.current) {
        activeArcRef.current.setAttribute(
          "d",
          buildArcPath(geom.cx, geom.cy, geom.radius, 0, activeEnd),
        );
      }
      if (activeTicksRef.current) {
        activeTicksRef.current.setAttribute(
          "d",
          activeEnd > 0.2 ? buildTickPath(geom.cx, geom.cy, geom.radius, 0, activeEnd) : "",
        );
      }

      staticPaths.degreeMarkers.forEach((m, idx) => {
        const textEl = degreeTextRefs.current[idx];
        if (!textEl) return;
        textEl.setAttribute(
          "transform",
          `rotate(${(-rotDeg).toFixed(3)} ${m.x.toFixed(1)} ${m.y.toFixed(1)})`,
        );
        // Smoothly fade degree labels as they cross the horizontal center reticle so they never collide with the odometer drum.
        const distFromApex = Math.abs(m.deg + rotDeg);
        const markerOpacity = clamp((distFromApex - 4) / 6, 0, 1);
        textEl.style.opacity = markerOpacity.toFixed(3);
      });

      steps.forEach((_, idx) => {
        const btn = orbitBtnRefs.current[idx];
        if (!btn) return;
        const pose = computeOrbitNumeralPose(idx, rotDeg, geom, COMPASS_STEP_DEG);
        btn.style.opacity = pose.opacity.toFixed(3);
        btn.style.pointerEvents = pose.visible && pose.opacity > 0.08 ? "auto" : "none";
        btn.style.transform = `translate3d(${pose.x.toFixed(1)}px, ${pose.y.toFixed(1)}px, 0) translate(-100%, -50%) rotate(${pose.tiltDeg.toFixed(2)}deg)`;
      });

      if (drumListRef.current) {
        const shiftY = -p * (count - 1) * drumRowH;
        drumListRef.current.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0)`;
      }

      if (mediaScaleRef.current) {
        mediaScaleRef.current.style.transform = `scale(${(1 + p * 0.08).toFixed(4)})`;
      }

      const nextActive = getCompassActiveIndex(p, count);
      if (nextActive !== activeRef.current) {
        activeRef.current = nextActive;
        setActive(nextActive);
      }
    },
    [count, drumRowH, geom, maxDeg, staticPaths.degreeMarkers, steps],
  );

  useEffect(() => {
    if (reduceMotion) return;
    applyProgress(smoothProgress.get());
  }, [applyProgress, reduceMotion, smoothProgress]);

  useMotionValueEvent(smoothProgress, "change", (v) => {
    if (reduceMotion) return;
    applyProgress(v);
  });

  const scrollToStep = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const trackTop = rect.top + window.scrollY;
      const travel = Math.max(0, track.offsetHeight - window.innerHeight);
      const targetY = trackTop + getStepProgress(index, count) * travel;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    },
    [count],
  );

  // Reduced-motion fallback: static 3-column showcase with zero scroll locking
  if (reduceMotion) {
    return (
      <section aria-label={label} className="bg-[#0a0a0b] py-16 text-white md:py-24">
        <div className="container-x">
          <h2 className="h-section mb-10 text-[clamp(2rem,4vw,3.5rem)] text-white">
            Workshop Tracks
          </h2>
          <ol className="grid gap-6 md:grid-cols-3">
            {steps.map((st) => (
              <li
                key={st.id}
                className="flex flex-col overflow-hidden rounded-[22px] border border-white/12 bg-[#141518] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
              >
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src={st.imageSrc}
                    alt={st.imageAlt}
                    fill
                    sizes="(min-width: 810px) 31vw, 92vw"
                    className={cn("object-cover", st.imagePositionClass)}
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-6 p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] tabular-nums text-accent">
                        {st.index} / {String(count).padStart(2, "0")}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-white/60">
                        {st.audience}
                      </span>
                    </div>
                    <h3 className="mt-3 text-[24px] font-medium tracking-[-0.03em] text-white">
                      {st.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.52] text-white/75">{st.body}</p>
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {st.highlights.map((h) => (
                        <li
                          key={h}
                          className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.04em] text-white/85"
                        >
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    href={st.ctaHref}
                    className="inline-flex min-h-[44px] w-fit items-center gap-1.5 rounded-full bg-accent px-5 text-[14px] font-semibold text-ink transition-colors hover:bg-white"
                  >
                    {st.ctaLabel}
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  const current = steps[active] ?? steps[0]!;
  const drumLeft = geom.isMobile ? geom.apexX + 32 : geom.apexX + (isTablet ? 44 : 52);
  const drumWidth = geom.isMobile ? 74 : isTablet ? 92 : 128;
  const copyLeft = geom.isMobile ? geom.apexX + 32 : geom.apexX + (isTablet ? 148 : 228);

  return (
    <section
      ref={trackRef}
      aria-label={label}
      className="relative h-[280svh] bg-[#0a0a0b] text-white"
    >
      {/* Semantic list for assistive tech / SEO */}
      <ol className="sr-only">
        {steps.map((st) => (
          <li key={st.id}>
            <strong>
              {st.title} ({st.audience}):
            </strong>{" "}
            {st.body}
          </li>
        ))}
      </ol>

      <div ref={stageRef} className="sticky top-0 h-svh w-full overflow-hidden">
        {/* Background photography crossfading with subtle 1.0 -> 1.08 scroll zoom */}
        <div
          ref={mediaScaleRef}
          aria-hidden="true"
          className="absolute inset-0 origin-center will-change-transform"
        >
          {steps.map((st, idx) => (
            <div
              key={st.id}
              className="absolute inset-0 transition-opacity duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ opacity: idx === active ? 1 : 0 }}
            >
              <Image
                src={st.imageSrc}
                alt=""
                fill
                priority={idx === 0}
                sizes="100vw"
                className={cn("object-cover", st.imagePositionClass)}
              />
            </div>
          ))}
        </div>

        {/* Architectural contrast scrim */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#0a0a0b]/58" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0a0a0b]/74 via-[#0a0a0b]/40 to-[#0a0a0b]/60"
        />

        {/* Four subtle viewport corner L-brackets (clearing floating nav and top-right eyebrow) */}
        <span aria-hidden="true" className="pointer-events-none absolute left-5 top-[86px] size-3.5 border-l border-t border-white/30 md:left-7 md:top-[84px]" />
        <span aria-hidden="true" className="pointer-events-none absolute right-5 top-[86px] size-3.5 border-r border-t border-white/30 md:right-7 md:top-[84px]" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-5 left-5 size-3.5 border-b border-l border-white/30 md:bottom-7 md:left-7" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-5 right-5 size-3.5 border-b border-r border-white/30 md:bottom-7 md:right-7" />

        {/* Rotary compass SVG arc, ticks, degree markers, active progress arc, & reticle brackets */}
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${geom.width} ${geom.height}`}
          className="pointer-events-none absolute inset-0 size-full"
        >
          <g ref={dialGroupRef}>
            <path d={staticPaths.baseArc} fill="none" stroke="rgba(255,255,255,0.26)" strokeWidth="1" />
            <path d={staticPaths.baseTicks} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
            <path
              ref={activeArcRef}
              d=""
              fill="none"
              stroke="rgba(255,255,255,0.95)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              ref={activeTicksRef}
              d=""
              fill="none"
              stroke="rgba(255,255,255,0.9)"
              strokeWidth="1"
            />
            {!geom.isMobile &&
              staticPaths.degreeMarkers.map((m, idx) => (
                <text
                  key={m.deg}
                  ref={(el) => {
                    degreeTextRefs.current[idx] = el;
                  }}
                  x={m.x}
                  y={m.y}
                  fill="rgba(255,255,255,0.68)"
                  fontSize="11"
                  textAnchor="start"
                  dominantBaseline="middle"
                  className="font-mono tracking-[0.1em]"
                >
                  {m.label}
                </text>
              ))}
          </g>

          <path d={staticPaths.upperBracket} fill="none" stroke="#ffffff" strokeWidth="1.25" />
          <path d={staticPaths.lowerBracket} fill="none" stroke="#ffffff" strokeWidth="1.25" />
        </svg>

        {/* Active reticle dot with HARP lime halo */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute size-[10px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_4px_rgba(200,250,0,0.34)]"
          style={{ left: `${geom.apexX}px`, top: `${geom.cy}px` }}
        />

        {/* Orbiting interactive outer numerals (desktop & tablet; omitted on <640px) */}
        {!geom.isMobile && (
          <div className="pointer-events-none absolute inset-0">
            {steps.map((st, idx) => (
              <button
                key={st.id}
                ref={(el) => {
                  orbitBtnRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => scrollToStep(idx)}
                aria-label={`Jump to ${st.title} workshops`}
                className="absolute left-0 top-0 whitespace-nowrap font-medium tracking-[-0.055em] text-white transition-colors duration-200 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                style={{
                  fontSize: "clamp(32px, 3.8vw, 44px)",
                  opacity: 0,
                }}
              >
                {st.index}
              </button>
            ))}
          </div>
        )}

        {/* Center active odometer number drum */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute overflow-hidden"
          style={{
            left: `${drumLeft}px`,
            top: "50%",
            width: `${drumWidth}px`,
            height: `${drumRowH}px`,
            transform: "translateY(-50%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, #000 18%, #000 82%, transparent 100%)",
            maskImage:
              "linear-gradient(to bottom, transparent 0%, #000 18%, #000 82%, transparent 100%)",
          }}
        >
          <div ref={drumListRef} className="will-change-transform">
            {steps.map((st) => (
              <div
                key={st.id}
                className="flex items-center font-medium leading-none tracking-[-0.06em] tabular-nums text-white"
                style={{ height: `${drumRowH}px`, fontSize: `${drumFontSize}px` }}
              >
                {st.index}
              </div>
            ))}
          </div>
        </div>

        {/* Right-hand track panel with Apple segmented switcher, masked copy reveal, tags, & direct CTA */}
        <div
          className={cn(
            "absolute z-10",
            geom.isMobile
              ? "right-5 top-1/2 translate-y-[44px]"
              : "right-6 top-1/2 max-w-[490px] -translate-y-1/2 md:right-10",
          )}
          style={{ left: `${copyLeft}px` }}
        >
          {/* Apple-style frosted segmented control for instant track switching */}
          <div
            role="tablist"
            aria-label="Workshop track"
            className="mb-5 inline-flex max-w-full items-center rounded-full border border-white/15 bg-black/45 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl"
          >
            {steps.map((st, idx) => {
              const selected = idx === active;
              return (
                <button
                  key={st.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => scrollToStep(idx)}
                  className={cn(
                    "relative inline-flex min-h-[36px] items-center justify-center rounded-full px-3.5 text-[12px] font-medium tracking-[-0.01em] whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-4 sm:text-[13px]",
                    selected ? "text-ink" : "text-white/75 hover:text-white",
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId="workshop-track-pill"
                      transition={SEGMENT_SPRING}
                      className="absolute inset-0 rounded-full bg-white"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{st.title}</span>
                </button>
              );
            })}
          </div>

          <div className="mb-3 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded-[8px] border border-white/15 bg-black/40 px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums tracking-[0.06em] text-white backdrop-blur-md">
              {active + 1} / {count}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
              {current.audience}
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={current.id} className="space-y-3">
              <div className="overflow-hidden">
                <motion.h2
                  initial={{ y: "110%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  exit={{ y: "-110%", opacity: 0 }}
                  transition={{ duration: 0.56, ease: MASK_EASE }}
                  className={cn(
                    "text-balance font-medium tracking-[-0.035em] text-white",
                    geom.isMobile
                      ? "text-[26px] leading-[1.12]"
                      : "text-[clamp(2rem,3.2vw,2.75rem)] leading-[1.06]",
                  )}
                >
                  {current.title}
                </motion.h2>
              </div>
              <div className="overflow-hidden">
                <motion.p
                  initial={{ y: "110%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  exit={{ y: "-110%", opacity: 0 }}
                  transition={{ duration: 0.56, delay: 0.06, ease: MASK_EASE }}
                  className={cn(
                    "max-w-[44ch] text-pretty text-white/85",
                    geom.isMobile
                      ? "text-[14px] leading-[1.48]"
                      : "text-[15.5px] leading-[1.52]",
                  )}
                >
                  {current.body}
                </motion.p>
              </div>

              <motion.ul
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.42, delay: 0.12, ease: MASK_EASE }}
                className="hidden flex-wrap gap-1.5 pt-1 sm:flex"
              >
                {current.highlights.map((h) => (
                  <li
                    key={h}
                    className="rounded-full border border-white/18 bg-white/[0.08] px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.05em] text-white/90 backdrop-blur-md"
                  >
                    {h}
                  </li>
                ))}
              </motion.ul>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.42, delay: 0.16, ease: MASK_EASE }}
                className="pt-2"
              >
                <Link
                  href={current.ctaHref}
                  className="group inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-[14px] font-semibold tracking-[-0.01em] text-ink shadow-[0_0_24px_-6px_rgba(200,250,0,0.45)] transition-[background-color,transform] duration-150 ease-out active:scale-[0.97] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span>{current.ctaLabel}</span>
                  <ArrowUpRight className="size-3.5 shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
                </Link>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
