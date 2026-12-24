"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Close } from "@/components/ui/Icons";
import { PixelButton } from "@/components/ui/PixelButton";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import type { Capability, SiteContent } from "@/content/types";
import { resolveMedia } from "@/lib/assets";
import { cn } from "@/lib/utils";
import { GalleryPlate } from "./GalleryPlate";

export type CapabilityDetailEntry = SiteContent["capabilityDetails"][string];

const DIALOG_EASE = [0.23, 1, 0.32, 1] as const;

/**
 * Split Bento Quick-View Spec Sheet Dialog:
 * Wraps each product media view inside an Aceternity 3D Card stage alongside
 * live verified hardware specs, applications, and direct spec page links.
 */
export function SpecQuickViewDialog({
  open,
  items,
  activeIndex,
  details,
  reducedMotion,
  onClose,
  onStep,
}: {
  open: boolean;
  items: Capability[];
  activeIndex: number;
  details?: Record<string, CapabilityDetailEntry>;
  reducedMotion: boolean;
  onClose: () => void;
  onStep: (steps: number) => void;
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => closeBtnRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        onStep(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        onStep(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, onStep]);

  const count = items.length;
  const item = items[activeIndex] ?? items[0];
  if (!item) return null;

  const detail = item.slug ? details?.[item.slug] : undefined;
  const isPublished = detail?.status === "published";
  const directSrc = item.src ?? resolveMedia(item.assetId).src;
  const hasRealMedia = Boolean(directSrc);
  const isLightStage = hasRealMedia && item.mediaTone === "light";
  const hasTag = Boolean(item.tag && item.tag !== "TBD");
  const summaryText =
    (isPublished ? detail.intro || detail.overview : undefined) ??
    item.shortDescription ??
    "[TBD] Verified system description, payload capacity, and operating envelopes will publish here once approved.";

  const specCells =
    detail?.specs && detail.specs.length > 0
      ? detail.specs.slice(0, 4)
      : [
          { label: "Classification", value: hasTag ? item.tag : "[TBD] Class" },
          { label: "Visual Feed", value: hasRealMedia ? "Verified Visual" : "Platform Frame" },
          {
            label: "Capabilities",
            value:
              isPublished && detail.services.length > 0
                ? `${detail.services.length} modules`
                : "[TBD]",
          },
          {
            label: "Subsystems",
            value:
              isPublished && detail.systems.length > 0
                ? `${detail.systems.length} integrated`
                : "[TBD]",
          },
        ];

  const highlightItems =
    detail?.applications && detail.applications.length > 0
      ? detail.applications.slice(0, 4)
      : isPublished && detail?.services.length
        ? detail.services.slice(0, 4).map((s) => s.title)
        : ["Payload Envelope: TBD", "Repeatability: TBD", "Power / Endurance: TBD", "Control Link: TBD"];

  const highlightHeading =
    detail?.applications && detail.applications.length > 0
      ? "Target Applications"
      : isPublished && detail?.services.length
        ? "Key Platform Capabilities"
        : "Planned Specification Slots";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="vg-spec-quickview"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vg-quickview-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.14 : 0.25, ease: DIALOG_EASE }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm md:p-8"
        >
          <motion.div
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: "scale(0.96) translateY(8px)" }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, transform: "scale(1) translateY(0px)" }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: "scale(0.97) translateY(4px)" }
            }
            transition={{ duration: reducedMotion ? 0.14 : 0.25, ease: DIALOG_EASE }}
            className="my-auto w-full max-w-[1040px] overflow-hidden rounded-sm border border-black/15 bg-paper text-ink shadow-2xl"
          >
            {/* Top utility bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3 md:px-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-[12px] tracking-[0.06em] text-soft tabular-nums">
                  ({String(activeIndex + 1).padStart(2, "0")}) / ({String(count).padStart(2, "0")})
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-ink">
                  <span className="size-1.5 rounded-full bg-accent ring-1 ring-ink/25" aria-hidden />
                  {hasTag ? item.tag : `SYS-${String(activeIndex + 1).padStart(2, "0")}`}
                </span>
                {detail?.availability && (
                  <span className="hidden rounded-full border border-black/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.05em] text-soft sm:inline-block">
                    {detail.availability}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {count > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous product in quick view"
                      onClick={() => onStep(-1)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-black/15 bg-surface px-3.5 font-mono text-[11px] uppercase tracking-[0.05em] text-ink transition-[background-color,border-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-white focus-visible:ring-2 focus-visible:ring-focus"
                    >
                      <ArrowLeft className="size-3.5" aria-hidden /> Prev
                    </button>
                    <button
                      type="button"
                      aria-label="Next product in quick view"
                      onClick={() => onStep(1)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-black/15 bg-surface px-3.5 font-mono text-[11px] uppercase tracking-[0.05em] text-ink transition-[background-color,border-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-white focus-visible:ring-2 focus-visible:ring-focus"
                    >
                      Next <ArrowRight className="size-3.5" aria-hidden />
                    </button>
                  </>
                )}
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 font-mono text-[11px] uppercase tracking-[0.06em] text-ink outline-none transition-opacity [@media(hover:hover)]:hover:opacity-65 focus-visible:ring-2 focus-visible:ring-focus"
                >
                  Close <Close className="size-3.5" aria-hidden />
                </button>
              </div>
            </div>

            {/* Split Bento Content Body */}
            <div className="grid md:grid-cols-[1.2fr_1fr]">
              {/* Left 3D Perspective Stage */}
              <div
                className={cn(
                  "flex flex-col border-b border-line md:border-b-0 md:border-r md:border-line",
                  isLightStage ? "bg-surface/65" : "bg-[#101110]",
                )}
              >
                <div className="flex flex-1 items-center p-4 md:p-6">
                  <CardContainer containerClassName="py-0 block w-full" className="block w-full">
                    <CardBody className="group/card relative h-auto w-full rounded-xl">
                      <CardItem
                        translateZ="55"
                        className={cn(
                          "relative aspect-[16/10] w-full overflow-hidden rounded-lg group-hover/card:shadow-2xl",
                          isLightStage && "border border-black/10 bg-paper",
                        )}
                      >
                        <GalleryPlate
                          item={item}
                          index={activeIndex}
                          sizes="(min-width: 900px) 600px, 95vw"
                        />
                      </CardItem>
                    </CardBody>
                  </CardContainer>
                </div>
              </div>

              {/* Right Structured Technical Spec Sheet */}
              <div className="flex flex-col justify-between gap-6 p-5 md:p-7">
                <div>
                  <h2
                    id="vg-quickview-title"
                    className="text-[clamp(1.45rem,2.4vw,2rem)] font-medium leading-[1.1] tracking-[-0.03em] text-ink"
                  >
                    {item.title}
                  </h2>
                  <p className="mt-3 text-[14px] leading-[1.55] text-soft">{summaryText}</p>

                  {/* 2x2 Bento Telemetry Grid */}
                  <dl className="mt-5 grid grid-cols-2 gap-2.5">
                    {specCells.map((cell) => (
                      <div
                        key={cell.label}
                        className="rounded-sm border border-line bg-surface/75 p-3"
                      >
                        <dt className="font-mono text-[10px] uppercase tracking-[0.06em] text-soft">
                          {cell.label}
                        </dt>
                        <dd className="mt-1 text-[13px] font-medium text-ink tabular-nums">
                          {cell.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  {/* Capability / Application Highlights */}
                  <div className="mt-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-soft">
                      {highlightHeading}
                    </p>
                    <ul className="mt-2 grid grid-cols-1 gap-x-4 gap-y-1.5 text-[13px] text-ink sm:grid-cols-2">
                      {highlightItems.map((entry) => (
                        <li key={entry} className="flex items-center gap-2 truncate">
                          <span className="size-1 shrink-0 rounded-full bg-ink/40" aria-hidden />
                          <span className="truncate">{entry}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
                  <PixelButton
                    href={`/contact?topic=products&item=${encodeURIComponent(item.title)}`}
                    variant="dark"
                  >
                    {detail?.ctaLabel ?? "Request a quote"}
                  </PixelButton>
                  <Link
                    href={`/capabilities/${item.slug}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-black/15 bg-surface px-4 font-mono text-[11px] uppercase tracking-[0.05em] text-ink transition-[background-color,border-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-white focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    View Spec Page
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
