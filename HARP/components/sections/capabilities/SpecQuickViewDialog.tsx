"use client";
import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Close } from "@/components/ui/Icons";
import { PixelButton } from "@/components/ui/PixelButton";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import type { Capability, SiteContent } from "@/content/types";
import { resolveMedia } from "@/lib/assets";
import { cn } from "@/lib/utils";
import { GalleryPlate } from "./GalleryPlate";

export type CapabilityDetailEntry = SiteContent["capabilityDetails"][string];

const DIALOG_SPRING = { type: "spring" as const, stiffness: 360, damping: 32, mass: 0.85 };
const DIALOG_EASE = [0.23, 1, 0.32, 1] as const;

const MODAL_THEMES = [
  {
    surface: "harp-glass-obsidian text-white",
    indexPill: "bg-accent/15 text-accent",
    badge: "border-accent/25 bg-accent/10 text-white",
    secondaryCta:
      "border-white/20 bg-white/[0.06] text-white [@media(hover:hover)]:hover:border-white/45 [@media(hover:hover)]:hover:bg-white/[0.12]",
    primaryVariant: "accent" as const,
  },
  {
    surface: "harp-glass-slate text-white",
    indexPill: "bg-white/[0.12] text-white/90",
    badge: "border-white/20 bg-white/[0.08] text-white/92",
    secondaryCta:
      "border-white/22 bg-white/[0.07] text-white [@media(hover:hover)]:hover:border-white/48 [@media(hover:hover)]:hover:bg-white/[0.14]",
    primaryVariant: "light" as const,
  },
  {
    surface: "harp-glass-ocean text-white",
    indexPill: "bg-white/[0.12] text-[#d6f4f8]",
    badge: "border-[#a5e1eb]/25 bg-[#a5e1eb]/10 text-[#eaf9fb]",
    secondaryCta:
      "border-[#d6f4f8]/24 bg-white/[0.07] text-[#edf9fb] [@media(hover:hover)]:hover:border-[#d6f4f8]/50 [@media(hover:hover)]:hover:bg-white/[0.14]",
    primaryVariant: "light" as const,
  },
  {
    surface: "harp-glass-stone text-[#f4f3ef]",
    indexPill: "bg-[#f4f3ef]/12 text-[#f4f3ef]",
    badge: "border-[#f4f3ef]/22 bg-[#f4f3ef]/10 text-[#f4f3ef]",
    secondaryCta:
      "border-[#f4f3ef]/24 bg-[#f4f3ef]/[0.07] text-[#f4f3ef] [@media(hover:hover)]:hover:border-[#f4f3ef]/50 [@media(hover:hover)]:hover:bg-[#f4f3ef]/[0.14]",
    primaryVariant: "light" as const,
  },
] as const;

/**
 * Split Quick-View Spec Sheet Dialog:
 * Matches the exact dark translucent glass gradient of the clicked product card
 * (obsidian, slate, ocean, stone) with studio-lit 3D media stage, tabular specs,
 * wrapping application chips, body scroll locking, and keyboard navigation.
 */
export function SpecQuickViewDialog({
  open,
  items,
  activeIndex,
  themeIndex,
  details,
  reducedMotion,
  onClose,
  onStep,
}: {
  open: boolean;
  items: Capability[];
  activeIndex: number;
  themeIndex?: number;
  details?: Record<string, CapabilityDetailEntry>;
  reducedMotion: boolean;
  onClose: () => void;
  onStep: (steps: number) => void;
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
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
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, onStep]);

  const count = items.length;
  const item = items[activeIndex] ?? items[0];
  if (!item) return null;

  const resolvedThemeIdx = themeIndex ?? activeIndex;
  const theme = MODAL_THEMES[resolvedThemeIdx % MODAL_THEMES.length]!;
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
      ? "Target applications"
      : isPublished && detail?.services.length
        ? "Key platform capabilities"
        : "Planned specification slots";

  if (!hydrated) return null;

  return createPortal(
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
          transition={{ duration: reducedMotion ? 0.14 : 0.22, ease: DIALOG_EASE }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-black/72 p-4 backdrop-blur-md md:p-8"
        >
          <motion.div
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 12 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.97, y: 8 }
            }
            transition={reducedMotion ? { duration: 0.14 } : DIALOG_SPRING}
            className={cn(
              "my-auto w-full max-w-[1080px] overflow-hidden rounded-[24px] border shadow-[0_36px_100px_-20px_rgba(0,0,0,0.82)] transition-[background,border-color] duration-300",
              theme.surface,
            )}
          >
            {/* Streamlined Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.1] px-5 py-3.5 md:px-7">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "inline-flex h-7 items-center rounded-full px-2.5 font-mono text-[11px] font-medium tracking-[0.04em] tabular-nums",
                    theme.indexPill,
                  )}
                >
                  {String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
                </span>
                <span
                  className={cn(
                    "inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium tracking-[-0.01em]",
                    theme.badge,
                  )}
                >
                  <span className="size-1.5 rounded-full bg-accent" aria-hidden />
                  {hasTag ? item.tag : `SYS-${String(activeIndex + 1).padStart(2, "0")}`}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {count > 1 && (
                  <div
                    role="group"
                    aria-label="Switch product"
                    className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] p-0.5"
                  >
                    <button
                      type="button"
                      aria-label="Previous product in quick view"
                      onClick={() => onStep(-1)}
                      className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-white/80 transition-[background-color,color,transform] duration-[150ms] ease-out active:scale-[0.94] [@media(hover:hover)]:hover:bg-white/[0.14] [@media(hover:hover)]:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <ArrowLeft className="size-4" aria-hidden />
                    </button>
                    <span className="h-4 w-px bg-white/15" aria-hidden="true" />
                    <button
                      type="button"
                      aria-label="Next product in quick view"
                      onClick={() => onStep(1)}
                      className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-white/80 transition-[background-color,color,transform] duration-[150ms] ease-out active:scale-[0.94] [@media(hover:hover)]:hover:bg-white/[0.14] [@media(hover:hover)]:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <ArrowRight className="size-4" aria-hidden />
                    </button>
                  </div>
                )}

                <button
                  ref={closeBtnRef}
                  type="button"
                  aria-label="Close quick view"
                  onClick={onClose}
                  className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white transition-[background-color,color,border-color,transform] duration-[150ms] ease-out active:scale-[0.94] [@media(hover:hover)]:hover:border-white [@media(hover:hover)]:hover:bg-white [@media(hover:hover)]:hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <Close className="size-4" aria-hidden />
                </button>
              </div>
            </div>

            {/* Split Content Body */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={item.slug ?? item.index}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: reducedMotion ? 0.12 : 0.2, ease: DIALOG_EASE }}
                className="grid md:grid-cols-[1.18fr_1fr]"
              >
                {/* Left Translucent Stage (card gradient bleeds around the media plate) */}
                <div className="relative flex flex-col justify-between border-b border-white/[0.1] bg-black/22 p-5 md:border-b-0 md:border-r md:p-7">
                  <div className="flex flex-1 items-center py-2">
                    <CardContainer containerClassName="py-0 block w-full" className="block w-full">
                      <CardBody className="group/card relative h-auto w-full rounded-[16px]">
                        <CardItem
                          translateZ="50"
                          className={cn(
                            "relative aspect-[16/10] w-full overflow-hidden rounded-[16px] transition-shadow duration-300 group-hover/card:shadow-[0_24px_54px_-18px_rgba(0,0,0,0.68)]",
                            isLightStage
                              ? "border border-white/20 bg-[radial-gradient(circle_at_50%_42%,#ffffff_0%,#ecece8_100%)]"
                              : "border border-white/10 bg-[#0b0c0d]",
                          )}
                        >
                          <GalleryPlate
                            item={item}
                            index={activeIndex}
                            sizes="(min-width: 900px) 580px, 94vw"
                          />
                        </CardItem>
                      </CardBody>
                    </CardContainer>
                  </div>

                  {/* Hardware status capsules */}
                  {(detail?.availability || detail?.patentNotice) && (
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {detail?.availability && (
                        <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-[11.5px] font-medium tracking-[-0.01em] text-white/85 backdrop-blur-md">
                          {detail.availability}
                        </span>
                      )}
                      {detail?.patentNotice && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-[11.5px] font-medium tracking-[-0.01em] text-white/92 backdrop-blur-md">
                          <span className="size-1.5 rounded-full bg-accent" aria-hidden />
                          {detail.patentNotice}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Right Structured Spec Sheet */}
                <div className="flex flex-col justify-between gap-6 p-5 md:p-7">
                  <div>
                    <h2
                      id="vg-quickview-title"
                      className="text-balance text-[clamp(1.5rem,2.4vw,2.1rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white"
                    >
                      {item.title}
                    </h2>
                    <p className="mt-3 text-pretty text-[14.5px] leading-[1.55] text-white/80">
                      {summaryText}
                    </p>

                    {/* 2×2 Tabular Spec Tiles */}
                    <dl className="mt-6 grid grid-cols-2 gap-2.5">
                      {specCells.map((cell) => (
                        <div
                          key={cell.label}
                          className="rounded-[14px] border border-white/[0.1] bg-black/26 p-3.5"
                        >
                          <dt className="text-[11px] font-medium tracking-[0.01em] text-white/58">
                            {cell.label}
                          </dt>
                          <dd className="mt-1 text-[14.5px] font-semibold leading-[1.25] tracking-[-0.02em] text-white tabular-nums">
                            {cell.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {/* Wrapping Application / Capability Chips */}
                    <div className="mt-5">
                      <p className="text-[12px] font-medium text-white/58">
                        {highlightHeading}
                      </p>
                      <ul className="mt-2.5 flex flex-wrap gap-1.5">
                        {highlightItems.map((entry) => (
                          <li
                            key={entry}
                            className="rounded-full border border-white/[0.12] bg-white/[0.07] px-3 py-1.5 text-[12px] font-medium leading-none text-white/90"
                          >
                            {entry}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="flex flex-wrap items-center gap-2.5 border-t border-white/[0.1] pt-5">
                    <PixelButton
                      href={`/contact?topic=products&item=${encodeURIComponent(item.title)}`}
                      variant={theme.primaryVariant}
                      className="h-11 px-6 text-[13.5px] font-semibold"
                    >
                      {detail?.ctaLabel ?? "Request a quote"}
                    </PixelButton>
                    <Link
                      href={`/capabilities/${item.slug}`}
                      className={cn(
                        "group inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4.5 text-[13px] font-medium tracking-[-0.01em] transition-[background-color,border-color,color,transform] duration-[150ms] ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                        theme.secondaryCta,
                      )}
                    >
                      <span>View spec page</span>
                      <ArrowUpRight
                        className="size-3.5 transition-transform duration-[150ms] [@media(hover:hover)]:group-hover:translate-x-[1.5px] [@media(hover:hover)]:group-hover:-translate-y-[1.5px]"
                        aria-hidden
                      />
                    </Link>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
