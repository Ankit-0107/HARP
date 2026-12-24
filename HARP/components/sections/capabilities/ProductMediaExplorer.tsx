"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Close } from "@/components/ui/Icons";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import type { ProductMediaItem, ProductSequenceStep } from "@/content/types";
import { cn } from "@/lib/cn";
import { ease } from "@/lib/motion";

export function ProductMediaExplorer({
  sequence,
  patentNotice,
  gallery,
}: {
  sequence?: {
    eyebrow: string;
    title: string;
    subtitle: string;
    steps: ProductSequenceStep[];
  };
  patentNotice?: string;
  gallery?: ProductMediaItem[];
}) {
  const reduce = Boolean(useReducedMotion());
  const [stepIdx, setStepIdx] = useState(0);
  const [filter, setFilter] = useState<"all" | "photo" | "render">("all");
  const [inspectIdx, setInspectIdx] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const steps = sequence?.steps ?? [];
  const activeStep = steps[stepIdx] ?? steps[0];

  const allMedia = gallery ?? [];
  const photoCount = allMedia.filter((m) => m.kind === "photo").length;
  const renderCount = allMedia.filter((m) => m.kind === "render").length;
  const showFilterTabs = photoCount > 0 && renderCount > 0;
  const filteredMedia =
    !showFilterTabs || filter === "all"
      ? allMedia
      : allMedia.filter((m) => m.kind === filter);
  const inspectedItem = inspectIdx !== null ? filteredMedia[inspectIdx] : null;

  const closeModal = useCallback(() => {
    setInspectIdx(null);
    requestAnimationFrame(() => lastTriggerRef.current?.focus());
  }, []);

  useEffect(() => {
    if (inspectIdx === null) return;
    requestAnimationFrame(() => closeRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
      } else if (e.key === "ArrowRight" && filteredMedia.length > 1) {
        e.preventDefault();
        setInspectIdx((v) => (v === null ? 0 : (v + 1) % filteredMedia.length));
      } else if (e.key === "ArrowLeft" && filteredMedia.length > 1) {
        e.preventDefault();
        setInspectIdx((v) =>
          v === null ? 0 : (v - 1 + filteredMedia.length) % filteredMedia.length,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inspectIdx, filteredMedia.length, closeModal]);

  return (
    <>
      {/* ===================================================================
       * 1. "One robot, two modes" 4-Step Field Transformation Sequence
       * =================================================================== */}
      {sequence && steps.length > 0 && activeStep && (
        <section
          className="container-x py-14 md:py-24"
          aria-labelledby="sequence-title"
        >
          <div className="mb-8 flex flex-col justify-between gap-5 md:mb-10 md:flex-row md:items-end">
            <div>
              <p className="eyebrow mb-3">{sequence.eyebrow}</p>
              <h2
                id="sequence-title"
                className="h-section text-[clamp(2rem,3.8vw,3.5rem)]"
              >
                {sequence.title}
              </h2>
              <p className="mt-3 max-w-[52ch] text-[15px] leading-[1.5] text-soft">
                {sequence.subtitle}
              </p>
            </div>
            {patentNotice && (
              <span className="inline-flex min-h-[36px] shrink-0 items-center gap-2 self-start rounded-full border border-black/15 bg-surface px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.04em] text-ink md:self-auto">
                <span className="size-2 rounded-full bg-accent ring-1 ring-ink/30" aria-hidden />
                {patentNotice}
              </span>
            )}
          </div>

          {/* Primary active transformation frame */}
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-graphite sm:aspect-[16/9]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeStep.src}
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.02 }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0 }}
                transition={{ duration: reduce ? 0.15 : 0.4, ease }}
                className="absolute inset-0"
              >
                <Image
                  src={activeStep.src}
                  alt={activeStep.alt}
                  fill
                  sizes="(min-width: 1200px) 1360px, 94vw"
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>

            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
            />

            {/* Bottom overlay telemetry + step controls */}
            <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-5 text-white md:p-8">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
                  [{activeStep.step} / 0{steps.length}]
                </span>
                <h3 className="mt-1 text-[clamp(1.25rem,2.4vw,1.9rem)] font-medium tracking-[-0.03em]">
                  {activeStep.title}
                </h3>
                {activeStep.caption && (
                  <p className="mt-1 max-w-[46ch] text-[14px] text-white/80">
                    {activeStep.caption}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous transformation step"
                  onClick={() =>
                    setStepIdx((v) => (v - 1 + steps.length) % steps.length)
                  }
                  className="grid size-11 cursor-pointer place-items-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md transition-colors hover:border-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <ArrowLeft className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="Next transformation step"
                  onClick={() => setStepIdx((v) => (v + 1) % steps.length)}
                  className="grid size-11 cursor-pointer place-items-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md transition-colors hover:border-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <ArrowRight className="size-4" aria-hidden />
                </button>
              </div>
            </div>
          </div>

          {/* 4-Step selector filmstrip */}
          <div
            className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4"
            role="tablist"
            aria-label="Field transformation sequence"
          >
            {steps.map((s, idx) => {
              const active = idx === stepIdx;
              return (
                <button
                  key={s.src}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStepIdx(idx)}
                  className={cn(
                    "group cursor-pointer overflow-hidden rounded-sm border text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-focus",
                    active
                      ? "border-ink bg-surface"
                      : "border-black/10 bg-paper hover:border-black/30 hover:bg-surface/60",
                  )}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-2">
                    <Image
                      src={s.src}
                      alt={s.alt}
                      fill
                      sizes="(min-width: 1024px) 24vw, 48vw"
                      className={cn(
                        "object-cover transition-transform duration-500 ease-expo",
                        active ? "scale-100" : "group-hover:scale-[1.04]",
                      )}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3.5 py-3">
                    <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-soft">
                      {s.step} · <span className="font-medium text-ink">{s.title}</span>
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        "h-1.5 w-4 rounded-full transition-colors",
                        active ? "bg-accent ring-1 ring-ink/30" : "bg-black/10",
                      )}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ===================================================================
       * 2. Hardware Photos & CAD Renders Gallery
       * =================================================================== */}
      {allMedia.length > 0 && (
        <section
          className="container-x py-12 md:py-20"
          aria-labelledby="hardware-gallery-title"
        >
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow mb-3">Hardware & CAD Views</p>
              <h2
                id="hardware-gallery-title"
                className="h-section text-[clamp(1.75rem,3vw,2.75rem)]"
              >
                Built, tested, and modeled
              </h2>
            </div>

            {showFilterTabs && (
              <div
                role="tablist"
                aria-label="Filter media views"
                className="flex flex-wrap items-center gap-2"
              >
                {(
                  [
                    { id: "all", label: `All (${allMedia.length})` },
                    { id: "photo", label: `Field Photos (${photoCount})` },
                    { id: "render", label: `CAD Renders (${renderCount})` },
                  ] as const
                ).map((tab) => {
                  const isSelected = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => {
                        setFilter(tab.id);
                        setInspectIdx(null);
                      }}
                      className={cn(
                        "inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-4 font-mono text-[11px] uppercase tracking-[0.04em] transition-colors duration-150",
                        isSelected
                          ? "border-ink bg-ink text-white"
                          : "border-black/15 bg-paper text-soft hover:border-ink hover:text-ink",
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div
            className={cn(
              "grid grid-cols-1 gap-4 md:gap-6",
              filteredMedia.length > 1 ? "sm:grid-cols-2" : "max-w-[760px]",
            )}
          >
            {filteredMedia.map((m, idx) => (
              <CardContainer
                key={m.src}
                containerClassName="py-0 block w-full"
                className="block w-full"
              >
                <CardBody className="group/card relative h-auto w-full rounded-xl">
                  <button
                    type="button"
                    onClick={(e) => {
                      lastTriggerRef.current = e.currentTarget;
                      setInspectIdx(idx);
                    }}
                    className="block w-full cursor-pointer rounded-xl border border-black/10 bg-surface text-left transition-colors duration-200 hover:border-black/35 focus-visible:outline-2 focus-visible:outline-focus dark:border-white/[0.15] dark:bg-carbon"
                  >
                    <CardItem
                      translateZ="60"
                      className={cn(
                        "relative aspect-[16/10] w-full overflow-hidden rounded-t-xl group-hover/card:shadow-xl",
                        m.kind === "render" ? "border-b border-black/10 bg-paper" : "bg-graphite",
                      )}
                    >
                      <Image
                        src={m.src}
                        alt={m.alt}
                        fill
                        sizes="(min-width: 810px) 46vw, 94vw"
                        className={cn(
                          "transition-transform duration-700 ease-expo group-hover/card:scale-[1.03]",
                          m.kind === "render" ? "object-contain p-5" : "object-cover",
                        )}
                      />
                    </CardItem>
                    <CardItem
                      translateZ="30"
                      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 md:px-5"
                    >
                      <span className="text-[15px] font-medium tracking-[-0.02em] text-ink dark:text-white">
                        {m.label}
                      </span>
                      <span className="shrink-0 rounded-full border border-black/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.05em] text-soft dark:border-white/20 dark:text-white/75">
                        {m.mode}
                      </span>
                    </CardItem>
                  </button>
                </CardBody>
              </CardContainer>
            ))}
          </div>
        </section>
      )}

      {/* ===================================================================
       * 3. Inspection Lightbox Modal
       * =================================================================== */}
      <AnimatePresence>
        {inspectedItem && (
          <motion.div
            key="product-media-lightbox"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pm-lightbox-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.12 : 0.2, ease }}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm md:p-8"
          >
            <div className="w-full max-w-[920px] overflow-hidden rounded-sm border border-black/15 bg-paper text-ink shadow-2xl">
              <div className="flex items-center justify-between border-b border-line px-5 py-3 md:px-7">
                <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-soft">
                  {inspectedItem.kind === "render" ? "CAD Render" : "Field Photo"} ·{" "}
                  {inspectedItem.mode}
                </span>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={closeModal}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-ink hover:opacity-65"
                >
                  Close <Close className="size-3.5" aria-hidden />
                </button>
              </div>
              <div
                className={cn(
                  "relative aspect-[16/10] w-full",
                  inspectedItem.kind === "render" ? "bg-paper" : "bg-graphite",
                )}
              >
                <Image
                  src={inspectedItem.src}
                  alt={inspectedItem.alt}
                  fill
                  sizes="(min-width: 960px) 920px, 95vw"
                  className={
                    inspectedItem.kind === "render"
                      ? "object-contain p-6"
                      : "object-contain"
                  }
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-7">
                <h3
                  id="pm-lightbox-title"
                  className="text-[16px] font-medium tracking-[-0.02em] text-ink"
                >
                  {inspectedItem.label}
                </h3>
                {filteredMedia.length > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Previous image"
                      onClick={() =>
                        setInspectIdx((v) =>
                          v === null
                            ? 0
                            : (v - 1 + filteredMedia.length) % filteredMedia.length,
                        )
                      }
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-black/20 px-4 font-mono text-[11px] uppercase text-ink hover:border-ink hover:bg-surface"
                    >
                      <ArrowLeft className="size-3.5" aria-hidden /> Prev
                    </button>
                    <button
                      type="button"
                      aria-label="Next image"
                      onClick={() =>
                        setInspectIdx((v) =>
                          v === null ? 0 : (v + 1) % filteredMedia.length,
                        )
                      }
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-black/20 px-4 font-mono text-[11px] uppercase text-ink hover:border-ink hover:bg-surface"
                    >
                      Next <ArrowRight className="size-3.5" aria-hidden />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
