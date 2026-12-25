"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "@/components/ui/Icons";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import { smoothScrollTo } from "@/components/providers/SmoothScroll";
import type { Capability } from "@/content/types";
import { cn } from "@/lib/utils";
import { GalleryPlate } from "./GalleryPlate";
import {
  SpecQuickViewDialog,
  type CapabilityDetailEntry,
} from "./SpecQuickViewDialog";
import {
  buildGalleryFilterOptions,
  positiveMod,
} from "./verticalGalleryMath";

/* Critically damped Apple spring for the sliding filter indicator (zero overshoot, interruptible). */
const FILTER_PILL_SPRING = {
  type: "spring" as const,
  stiffness: 400,
  damping: 34,
  mass: 0.75,
};

function filterCatalogItems(items: Capability[], activeFilter: string): Capability[] {
  if (activeFilter === "all") return items;
  if (activeFilter.startsWith("tag:")) {
    const tag = activeFilter.slice(4);
    const matches = items.filter((it) => (it.tag?.trim() ?? "") === tag);
    return matches.length > 0 ? matches : items;
  }
  if (activeFilter.startsWith("range:")) {
    const [startStr, endStr] = activeFilter.slice(6).split("-");
    const start = Number(startStr);
    const end = Number(endStr);
    if (Number.isFinite(start) && Number.isFinite(end)) {
      const sliced = items.slice(start, end);
      return sliced.length > 0 ? sliced : items;
    }
  }
  return items;
}

function getItemBrief(item: Capability, detail?: CapabilityDetailEntry): string {
  return (
    (detail?.status === "published" ? detail.intro || detail.overview : undefined) ??
    item.shortDescription ??
    `${item.tag && item.tag !== "TBD" ? `${item.tag} · ` : ""}[TBD] Specifications pending review`
  );
}

export const PRODUCT_CARD_THEMES = [
  {
    surface: "harp-glass-obsidian text-white",
    activeBorder: "border-[rgba(200,250,0,0.42)]",
    hoverBorder: "[@media(hover:hover)]:hover:border-[rgba(200,250,0,0.52)]",
    indexPill: "bg-accent/15 text-accent",
    badge: "border-accent/25 bg-accent/10 text-white",
    primaryCta: "bg-accent text-ink [@media(hover:hover)]:hover:bg-[#d6ff33]",
    secondaryCta: "border-white/20 bg-white/[0.06] text-white [@media(hover:hover)]:hover:border-white/45 [@media(hover:hover)]:hover:bg-white/[0.12]",
  },
  {
    surface: "harp-glass-slate text-white",
    activeBorder: "border-[rgba(186,210,240,0.42)]",
    hoverBorder: "[@media(hover:hover)]:hover:border-[rgba(210,228,255,0.52)]",
    indexPill: "bg-white/[0.12] text-white/90",
    badge: "border-white/20 bg-white/[0.08] text-white/92",
    primaryCta: "bg-white text-ink [@media(hover:hover)]:hover:bg-surface",
    secondaryCta: "border-white/22 bg-white/[0.07] text-white [@media(hover:hover)]:hover:border-white/48 [@media(hover:hover)]:hover:bg-white/[0.14]",
  },
  {
    surface: "harp-glass-ocean text-white",
    activeBorder: "border-[rgba(165,225,235,0.42)]",
    hoverBorder: "[@media(hover:hover)]:hover:border-[rgba(190,238,245,0.52)]",
    indexPill: "bg-white/[0.12] text-[#d6f4f8]",
    badge: "border-[#a5e1eb]/25 bg-[#a5e1eb]/10 text-[#eaf9fb]",
    primaryCta: "bg-[#edf9fb] text-[#0c1a1d] [@media(hover:hover)]:hover:bg-white",
    secondaryCta: "border-[#d6f4f8]/24 bg-white/[0.07] text-[#edf9fb] [@media(hover:hover)]:hover:border-[#d6f4f8]/50 [@media(hover:hover)]:hover:bg-white/[0.14]",
  },
  {
    surface: "harp-glass-stone text-[#f4f3ef]",
    activeBorder: "border-[rgba(235,228,212,0.42)]",
    hoverBorder: "[@media(hover:hover)]:hover:border-[rgba(245,240,228,0.52)]",
    indexPill: "bg-[#f4f3ef]/12 text-[#f4f3ef]",
    badge: "border-[#f4f3ef]/22 bg-[#f4f3ef]/10 text-[#f4f3ef]",
    primaryCta: "bg-[#f4f3ef] text-[#141413] [@media(hover:hover)]:hover:bg-white",
    secondaryCta: "border-[#f4f3ef]/24 bg-[#f4f3ef]/[0.07] text-[#f4f3ef] [@media(hover:hover)]:hover:border-[#f4f3ef]/50 [@media(hover:hover)]:hover:bg-[#f4f3ef]/[0.14]",
  },
] as const;

function Product3DCard({
  item,
  idx,
  globalIdx,
  isCurrent,
  detail,
  onOpenQuickView,
}: {
  item: Capability;
  idx: number;
  globalIdx: number;
  isCurrent: boolean;
  detail?: CapabilityDetailEntry;
  onOpenQuickView: (idx: number, trigger: HTMLElement) => void;
}) {
  const isLightRender = item.mediaTone === "light";
  const hasTag = Boolean(item.tag && item.tag !== "TBD");
  const codeLabel = hasTag ? item.tag : `SYS-${item.index}`;
  const briefText = getItemBrief(item, detail);
  const previewSpecs = detail?.specs?.slice(0, 3) ?? [];
  const theme = PRODUCT_CARD_THEMES[globalIdx % PRODUCT_CARD_THEMES.length]!;

  return (
    <article
      id={`vg-card-${idx}`}
      data-product-card={idx}
      className="scroll-mt-[148px] md:scroll-mt-[112px]"
    >
      <CardContainer containerClassName="py-0 block w-full" className="block w-full">
        <CardBody
          className={cn(
            "group/card relative flex h-auto w-full flex-col rounded-[24px] border p-4 transition-[border-color,box-shadow] duration-300 ease-[var(--ease-out)] md:p-6",
            theme.surface,
            isCurrent && theme.activeBorder,
            theme.hoverBorder,
          )}
        >
          {/* Clickable 3D product stage opening Quick View */}
          <button
            type="button"
            onClick={(e) => onOpenQuickView(idx, e.currentTarget)}
            aria-label={`Inspect ${item.title} (${item.index})`}
            className="block w-full cursor-pointer rounded-[18px] text-left outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <CardItem
              translateZ="30"
              className="flex w-full flex-wrap items-center justify-between gap-2.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={cn(
                    "inline-flex h-6 shrink-0 items-center rounded-full px-2.5 font-mono text-[11px] font-medium tabular-nums",
                    theme.indexPill,
                  )}
                >
                  {item.index}
                </span>
                <h2 className="truncate font-sans text-[clamp(1.2rem,2vw,1.6rem)] font-semibold tracking-[-0.03em] text-white">
                  {item.title}
                </h2>
              </div>

              <span
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium tracking-[-0.01em]",
                  theme.badge,
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-1.5 rounded-full transition-colors duration-200",
                    isCurrent ? "bg-accent" : "bg-white/40",
                  )}
                />
                {codeLabel}
              </span>
            </CardItem>

            <CardItem translateZ="70" className="mt-4 w-full">
              <div
                className={cn(
                  "relative aspect-[16/10] w-full overflow-hidden rounded-[18px] transition-shadow duration-300 group-hover/card:shadow-[0_22px_48px_-16px_rgba(0,0,0,0.62)]",
                  isLightRender
                    ? "border border-white/15 bg-[radial-gradient(circle_at_50%_42%,#ffffff_0%,#ecece8_100%)]"
                    : "border border-white/10 bg-[#0b0c0d]",
                )}
              >
                <div className="size-full transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover/card:scale-[1.02]">
                  <GalleryPlate
                    item={item}
                    index={globalIdx}
                    sizes="(min-width:1200px) 780px, (min-width:810px) 58vw, 92vw"
                  />
                </div>
              </div>
            </CardItem>

            <CardItem translateZ="28" className="mt-4 w-full">
              <p className="max-w-[58ch] text-pretty text-[14px] leading-[1.52] text-white/80 md:text-[14.5px]">
                {briefText}
              </p>
            </CardItem>
          </button>

          {/* Grounded verified telemetry preview strip */}
          {previewSpecs.length > 0 && (
            <CardItem translateZ="20" className="mt-4 w-full">
              <dl className="grid grid-cols-3 gap-2 rounded-[14px] border border-white/[0.1] bg-black/28 p-3">
                {previewSpecs.map((spec) => (
                  <div key={spec.label} className="min-w-0">
                    <dt className="truncate text-[11px] font-medium text-white/58">
                      {spec.label}
                    </dt>
                    <dd className="mt-0.5 truncate text-[13px] font-semibold tracking-[-0.015em] text-white tabular-nums md:text-[13.5px]">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </CardItem>
          )}

          {/* Cohesive non-nested action footer */}
          <CardItem
            translateZ="26"
            className="mt-4 flex w-full flex-wrap items-center justify-between gap-2.5 border-t border-white/[0.1] pt-4"
          >
            <span className="text-[12px] font-medium text-white/62">
              {detail?.availability ?? (isLightRender ? "CAD Platform" : "Field Prototype")}
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={(e) => onOpenQuickView(idx, e.currentTarget)}
                className={cn(
                  "inline-flex min-h-[44px] cursor-pointer items-center rounded-full border px-4 text-[13px] font-medium tracking-[-0.01em] transition-[border-color,background-color,color,transform] duration-[150ms] ease-out active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:ring-2 focus-visible:ring-accent",
                  theme.secondaryCta,
                )}
              >
                Quick View
              </button>
              <Link
                href={`/capabilities/${item.slug}`}
                className={cn(
                  "group/link inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4.5 text-[13px] font-semibold tracking-[-0.01em] transition-[background-color,color,transform] duration-[150ms] ease-out active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:ring-2 focus-visible:ring-accent",
                  theme.primaryCta,
                )}
              >
                <span>Open Specs</span>
                <ArrowUpRight
                  className="size-3.5 transition-transform duration-[150ms] [@media(hover:hover)]:group-hover/link:translate-x-[1.5px] [@media(hover:hover)]:group-hover/link:-translate-y-[1.5px]"
                  aria-hidden
                />
              </Link>
            </div>
          </CardItem>
        </CardBody>
      </CardContainer>
    </article>
  );
}

/**
 * HARPv2 Product Showcase & 3D Card Gallery:
 * - Unified single-scroll vertical showcase pairing a sticky Product Index (desktop) /
 *   quick-jumper rail (mobile) with scrollable Aceternity 3D Cards across every product.
 * - Clicking any product opens SpecQuickViewDialog without altering the dialog.
 */
export function VerticalProductGallery({
  items,
  details,
}: {
  items: Capability[];
  details?: Record<string, CapabilityDetailEntry>;
}) {
  const reducedMotion = Boolean(useReducedMotion());
  const listRef = useRef<HTMLDivElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const suppressSpyUntilRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");

  const filterMeta = useMemo(() => buildGalleryFilterOptions(items), [items]);
  const visibleItems = useMemo(
    () => filterCatalogItems(items, activeFilter),
    [items, activeFilter],
  );
  const globalIndexBySlug = useMemo(() => {
    const m = new Map<string, number>();
    items.forEach((it, idx) => m.set(it.slug ?? it.index, idx));
    return m;
  }, [items]);

  const count = visibleItems.length;
  const safeActiveIndex = Math.min(activeIndex, Math.max(0, count - 1));
  const activeItem = visibleItems[safeActiveIndex] ?? visibleItems[0] ?? items[0];

  const syncActiveFromScroll = useCallback(() => {
    if (performance.now() < suppressSpyUntilRef.current || lightboxOpen || count <= 1) {
      return;
    }
    const container = listRef.current;
    if (!container) return;

    const focusY = window.innerHeight * 0.45;
    let bestIdx = 0;
    let bestDist = Number.POSITIVE_INFINITY;

    for (let idx = 0; idx < count; idx++) {
      const card = document.getElementById(`vg-card-${idx}`);
      if (!card) continue;
      const rect = card.getBoundingClientRect();
      const center = rect.top + rect.height * 0.5;
      const dist = Math.abs(center - focusY);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    }

    setActiveIndex((prev) => (prev === bestIdx ? prev : bestIdx));
  }, [count, lightboxOpen]);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", syncActiveFromScroll);

  const scrollToCard = useCallback(
    (idx: number, instant = false) => {
      const card = document.getElementById(`vg-card-${idx}`);
      if (!card) return;
      const topOffset = window.innerWidth < 810 ? 148 : 112;
      const destY = Math.max(0, card.getBoundingClientRect().top + window.scrollY - topOffset);
      suppressSpyUntilRef.current = performance.now() + (instant ? 120 : 750);
      smoothScrollTo(destY, instant || reducedMotion);
    },
    [reducedMotion],
  );

  const selectItemIndex = useCallback(
    (itemIdx: number, shouldScroll = true) => {
      if (count === 0) return;
      const nextIdx = positiveMod(itemIdx, count);
      setActiveIndex(nextIdx);
      if (shouldScroll) {
        scrollToCard(nextIdx, lightboxOpen);
      }
    },
    [count, lightboxOpen, scrollToCard],
  );

  const moveBySteps = useCallback(
    (steps: number) => {
      if (count === 0) return;
      const nextIdx = positiveMod(safeActiveIndex + steps, count);
      selectItemIndex(nextIdx, true);
    },
    [count, safeActiveIndex, selectItemIndex],
  );

  const handleFilterChange = useCallback(
    (filterId: string) => {
      if (filterId === activeFilter) return;
      setActiveFilter(filterId);
      setActiveIndex(0);
      requestAnimationFrame(() => scrollToCard(0, true));
    },
    [activeFilter, scrollToCard],
  );

  const openQuickViewForIndex = useCallback(
    (idx: number, trigger?: HTMLElement | null) => {
      lastFocusRef.current = trigger ?? (document.activeElement as HTMLElement | null);
      setActiveIndex(idx);
      setLightboxOpen(true);
    },
    [],
  );

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    requestAnimationFrame(() => lastFocusRef.current?.focus());
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(syncActiveFromScroll);
    return () => cancelAnimationFrame(raf);
  }, [syncActiveFromScroll, activeFilter]);

  if (items.length === 0 || !activeItem) return null;

  return (
    <>
      {/* ===================================================================
       * UNIFIED SHOWCASE: Sticky Desktop Product Index + Filter Rail + 3D Cards
       * =================================================================== */}
      <div
        role="region"
        aria-label="Products showcase"
        className="container-x grid gap-8 md:grid-cols-[minmax(250px,360px)_minmax(0,1fr)] md:gap-12 xl:grid-cols-[minmax(300px,1fr)_700px] xl:gap-16"
      >
        <nav
          aria-label="Product index"
          data-vg-control="nav"
          className="hidden md:sticky md:top-0 md:flex md:min-h-svh md:flex-col md:items-center md:justify-center md:self-start md:py-12"
        >
          <ul className="flex w-fit max-w-full flex-col gap-2.5">
            {visibleItems.map((item, idx) => {
              const isCurrent = idx === safeActiveIndex;
              const detail = item.slug ? details?.[item.slug] : undefined;
              const briefText = getItemBrief(item, detail);

              return (
                <li key={item.slug ?? item.index} className="w-full">
                  <button
                    type="button"
                    onClick={() => selectItemIndex(idx, true)}
                    aria-current={isCurrent ? "true" : undefined}
                    className={cn(
                      "group/row flex w-full cursor-pointer items-center gap-3 py-1.5 text-left outline-none transition-[color,opacity,transform] duration-[200ms] ease-[var(--ease-out)] focus-visible:ring-2 focus-visible:ring-accent",
                      isCurrent
                        ? "min-h-[48px] text-white"
                        : "min-h-[40px] text-white/50 [@media(hover:hover)]:hover:translate-x-1 [@media(hover:hover)]:hover:text-white/90",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "inline-block size-2 shrink-0 rounded-full transition-[background-color,transform] duration-[200ms]",
                        isCurrent
                          ? "scale-100 bg-accent"
                          : "scale-75 bg-white/25",
                      )}
                    />
                    <span className="w-7 shrink-0 font-mono text-[13px] uppercase tracking-[0.04em] text-white/50 tabular-nums">
                      {item.index}
                    </span>
                    <span
                      className={cn(
                        "truncate font-sans transition-[font-size,font-weight] duration-[200ms]",
                        isCurrent
                          ? "text-[clamp(1.65rem,2.5vw,2.35rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white"
                          : "text-[clamp(1.2rem,1.8vw,1.6rem)] font-normal leading-[1.2] tracking-[-0.025em] text-white/50",
                      )}
                    >
                      {item.title}
                    </span>
                  </button>

                  <div
                    aria-hidden={!isCurrent}
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-[200ms] ease-[var(--ease-out)] motion-reduce:transition-none",
                      isCurrent ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <div className="overflow-hidden pl-12">
                      <p className="max-w-[38ch] pb-2 pt-1 text-[15px] leading-[1.5] text-white/75">
                        {briefText}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-7 flex w-fit flex-wrap items-center justify-center gap-2.5 pt-1">
            <Link
              href={`/capabilities/${activeItem.slug}`}
              className="group inline-flex h-10 items-center gap-1.5 rounded-full bg-accent px-4 text-[13px] font-semibold tracking-[-0.01em] text-ink transition-[background-color,color,transform] duration-[150ms] ease-out active:scale-[0.97] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:bg-[#d6ff33] focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>Open Specs</span>
              <ArrowUpRight className="size-3.5 transition-transform duration-[150ms] [@media(hover:hover)]:group-hover:translate-x-[1.5px] [@media(hover:hover)]:group-hover:-translate-y-[1.5px]" aria-hidden />
            </Link>
            <button
              type="button"
              aria-label="Quick view active product specifications"
              onClick={(e) => openQuickViewForIndex(safeActiveIndex, e.currentTarget)}
              className="inline-flex h-10 cursor-pointer items-center rounded-full border border-white/20 bg-white/[0.06] px-4 text-[13px] font-medium tracking-[-0.01em] text-white transition-[border-color,background-color,color,transform] duration-[150ms] ease-out active:scale-[0.97] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:border-white/45 [@media(hover:hover)]:hover:bg-white/[0.12] focus-visible:ring-2 focus-visible:ring-accent"
            >
              Quick View
            </button>
            {count > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous product"
                  onClick={() => moveBySteps(-1)}
                  className="grid size-10 cursor-pointer place-items-center rounded-full border border-white/18 bg-white/[0.06] text-white transition-[border-color,background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.95] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:border-white [@media(hover:hover)]:hover:bg-white [@media(hover:hover)]:hover:text-ink focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <ArrowLeft className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="Next product"
                  onClick={() => moveBySteps(1)}
                  className="grid size-10 cursor-pointer place-items-center rounded-full border border-white/18 bg-white/[0.06] text-white transition-[border-color,background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.95] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:border-white [@media(hover:hover)]:hover:bg-white [@media(hover:hover)]:hover:text-ink focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <ArrowRight className="size-4" aria-hidden />
                </button>
              </>
            )}
          </div>
        </nav>

        {/* Right column: Filter Rail directly above products + Mobile Quick-Jumper + 3D Cards */}
        <div
          ref={listRef}
          className="flex min-w-0 max-w-[700px] flex-col gap-5 pb-4 md:w-full md:gap-6 md:justify-self-end"
        >
          {/* Segmented filter rail aligned directly above the product cards */}
          <div className="flex w-full justify-start md:justify-center">
            <div
              role="tablist"
              aria-label="Filter product systems"
              className="inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-white/[0.12] bg-white/[0.06] p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {filterMeta.options.map((opt) => {
                const selected = activeFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => handleFilterChange(opt.id)}
                    className={cn(
                      "relative inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-[12.5px] font-medium leading-none tracking-[-0.01em] whitespace-nowrap outline-none transition-[color,transform] duration-[150ms] ease-out active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:ring-2 focus-visible:ring-accent md:min-h-[40px] md:px-3.5",
                      selected
                        ? "text-ink"
                        : "text-white/70 [@media(hover:hover)]:hover:text-white",
                    )}
                  >
                    {selected && (
                      <motion.span
                        layoutId={reducedMotion ? undefined : "product-filter-pill"}
                        transition={FILTER_PILL_SPRING}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-white shadow-[0_2px_10px_-2px_rgba(0,0,0,0.45)]"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                    <span
                      className={cn(
                        "relative z-10 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold leading-none tabular-nums transition-colors duration-[150ms]",
                        selected
                          ? "bg-accent text-ink"
                          : "bg-white/[0.1] text-white/80",
                      )}
                    >
                      {opt.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile sticky quick-jumper bar (< 810px) */}
          <div className="sticky top-[82px] z-20 -mx-5 bg-[#0a0a0b]/82 px-5 py-2.5 backdrop-blur-xl md:hidden">
            <div
              role="tablist"
              aria-label="Choose product system"
              className="flex flex-wrap gap-2"
            >
              {visibleItems.map((item, idx) => {
                const isCurrent = idx === safeActiveIndex;
                return (
                  <button
                    key={item.slug ?? item.index}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    onClick={() => selectItemIndex(idx, true)}
                    className={cn(
                      "inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.04em] transition-[border-color,background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:ring-2 focus-visible:ring-accent",
                      isCurrent
                        ? "border-white bg-white text-ink"
                        : "border-white/15 bg-white/[0.06] text-white/75",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "size-1.5 rounded-full",
                        isCurrent ? "bg-accent ring-1 ring-ink/25" : "bg-white/35",
                      )}
                    />
                    {item.index}
                  </button>
                );
              })}
            </div>
          </div>

          {visibleItems.map((item, idx) => {
            const globalIdx = globalIndexBySlug.get(item.slug ?? item.index) ?? idx;
            const detail = item.slug ? details?.[item.slug] : undefined;
            return (
              <Product3DCard
                key={item.slug ?? item.index}
                item={item}
                idx={idx}
                globalIdx={globalIdx}
                isCurrent={idx === safeActiveIndex}
                detail={detail}
                onOpenQuickView={openQuickViewForIndex}
              />
            );
          })}
        </div>
      </div>

      {/* Split Bento Quick-View Spec Sheet Modal — matches clicked card's gradient */}
      <SpecQuickViewDialog
        open={lightboxOpen}
        items={visibleItems}
        activeIndex={safeActiveIndex}
        themeIndex={globalIndexBySlug.get(activeItem.slug ?? activeItem.index) ?? safeActiveIndex}
        details={details}
        reducedMotion={reducedMotion}
        onClose={closeLightbox}
        onStep={moveBySteps}
      />
    </>
  );
}
