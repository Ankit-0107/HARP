"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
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
import { SystemCompareDialog } from "./SystemCompareDialog";
import {
  buildGalleryFilterOptions,
  positiveMod,
} from "./verticalGalleryMath";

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

  return (
    <article
      id={`vg-card-${idx}`}
      data-product-card={idx}
      className="scroll-mt-[148px] md:scroll-mt-[112px]"
    >
      <CardContainer containerClassName="py-0 block w-full" className="block w-full">
        <CardBody
          className={cn(
            "group/card relative flex h-auto w-full flex-col rounded-2xl border p-4 transition-[border-color,background-color,box-shadow] duration-300 ease-[var(--ease-out)] md:p-6 dark:bg-carbon",
            isCurrent
              ? "border-black/20 bg-surface shadow-sm dark:border-white/25"
              : "border-black/10 bg-surface/65 dark:border-white/[0.15]",
            "[@media(hover:hover)]:hover:border-black/30 [@media(hover:hover)]:hover:bg-surface [@media(hover:hover)]:hover:shadow-2xl",
          )}
        >
          {/* Clickable 3D product stage opening Quick View unchanged */}
          <button
            type="button"
            onClick={(e) => onOpenQuickView(idx, e.currentTarget)}
            aria-label={`Inspect ${item.title} (${item.index})`}
            className="block w-full cursor-pointer rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <CardItem
              translateZ="35"
              className="flex w-full flex-wrap items-center justify-between gap-2.5"
            >
              <div className="flex min-w-0 items-baseline gap-2.5">
                <span className="font-mono text-[11px] text-soft tabular-nums">
                  ({item.index})
                </span>
                <h2 className="truncate font-sans text-[clamp(1.15rem,1.9vw,1.5rem)] font-medium tracking-[-0.03em] text-ink dark:text-white">
                  {item.title}
                </h2>
              </div>

              <span
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em]",
                  isLightRender
                    ? "border-black/10 bg-paper text-ink"
                    : "border-black/15 bg-paper/80 text-ink dark:border-white/20 dark:bg-black/40 dark:text-white",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-1.5 rounded-full",
                    isCurrent ? "bg-accent ring-1 ring-ink/30" : "bg-ink/35 dark:bg-white/40",
                  )}
                />
                {codeLabel}
              </span>
            </CardItem>

            <CardItem translateZ="75" className="mt-3.5 w-full md:mt-4">
              <div
                className={cn(
                  "relative aspect-[16/10] w-full overflow-hidden rounded-xl transition-shadow duration-300 group-hover/card:shadow-xl",
                  isLightRender ? "border border-black/10 bg-paper" : "bg-graphite",
                )}
              >
                <GalleryPlate
                  item={item}
                  index={globalIdx}
                  sizes="(min-width:1200px) 780px, (min-width:810px) 58vw, 92vw"
                />
              </div>
            </CardItem>

            <CardItem translateZ="35" className="mt-3.5 w-full md:mt-4">
              <p className="max-w-[58ch] text-[13.5px] leading-[1.5] text-soft md:text-[14.5px]">
                {briefText}
              </p>
            </CardItem>
          </button>

          {/* Non-nested action footer */}
          <CardItem
            translateZ="30"
            className="mt-4 flex w-full flex-wrap items-center justify-between gap-2.5 border-t border-black/10 pt-3.5 dark:border-white/15"
          >
            <span className="font-mono text-[10.5px] uppercase tracking-[0.05em] text-soft">
              {detail?.availability ?? (isLightRender ? "CAD Platform" : "Field Prototype")}
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={(e) => onOpenQuickView(idx, e.currentTarget)}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-black/15 bg-paper px-4 font-mono text-[11px] uppercase tracking-[0.05em] text-ink transition-[border-color,background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-white focus-visible:ring-2 focus-visible:ring-focus"
              >
                Quick View
              </button>
              <Link
                href={`/capabilities/${item.slug}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-ink px-4 font-mono text-[11px] uppercase tracking-[0.05em] text-white transition-[background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:bg-accent [@media(hover:hover)]:hover:text-ink focus-visible:ring-2 focus-visible:ring-focus"
              >
                Open Specs <ArrowUpRight className="size-3.5" aria-hidden />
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
  const [compareOpen, setCompareOpen] = useState(false);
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

  const handleCompareFocus = useCallback(
    (fullIdx: number) => {
      if (activeFilter !== "all") {
        setActiveFilter("all");
        requestAnimationFrame(() => selectItemIndex(fullIdx, true));
      } else {
        selectItemIndex(fullIdx, true);
      }
    },
    [activeFilter, selectItemIndex],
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

  const openCompare = useCallback((trigger?: HTMLElement | null) => {
    lastFocusRef.current = trigger ?? (document.activeElement as HTMLElement | null);
    setCompareOpen(true);
  }, []);

  const closeCompare = useCallback(() => {
    setCompareOpen(false);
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
       * TOP CONTROL BAR: Domain Filter Pills + System Comparison Trigger
       * =================================================================== */}
      <div className="container-x flex flex-wrap items-center justify-between gap-3 pb-6 pt-1 md:pb-8">
        <div
          role="tablist"
          aria-label="Filter product systems"
          className="flex flex-wrap items-center gap-1.5 md:gap-2"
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
                  "inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.04em] whitespace-nowrap transition-[background-color,border-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:ring-2 focus-visible:ring-focus md:min-h-[44px] md:gap-2 md:px-4 md:text-[11px]",
                  selected
                    ? "border-ink bg-ink text-white"
                    : "border-black/10 bg-surface text-soft [@media(hover:hover)]:hover:border-ink/30 [@media(hover:hover)]:hover:text-ink",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-1.5 shrink-0 rounded-full transition-colors duration-[160ms]",
                    selected ? "bg-accent" : "bg-black/25",
                  )}
                />
                <span>{opt.label}</span>
                <span className={cn("tabular-nums", selected ? "text-white/75" : "text-soft")}>
                  ({opt.count})
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={(e) => openCompare(e.currentTarget)}
          className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-surface px-3.5 font-mono text-[10px] uppercase tracking-[0.04em] text-ink transition-[background-color,border-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-white focus-visible:ring-2 focus-visible:ring-focus md:min-h-[44px] md:px-4 md:text-[11px]"
        >
          Compare Systems
          <span className="font-mono text-[10px] text-inherit/75 tabular-nums">
            [{items.length}]
          </span>
        </button>
      </div>

      {/* ===================================================================
       * MOBILE STICKY QUICK-JUMPER BAR (< 810px)
       * =================================================================== */}
      <div className="sticky top-[82px] z-20 mb-5 bg-paper/65 px-5 py-2.5 backdrop-blur-xl md:hidden">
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
                  "inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.04em] transition-[border-color,background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:ring-2 focus-visible:ring-focus",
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
      </div>

      {/* ===================================================================
       * UNIFIED SHOWCASE: Sticky Desktop Product Index + Scrollable 3D Cards
       * =================================================================== */}
      <div
        role="region"
        aria-label="Products showcase"
        className="container-x grid gap-8 md:grid-cols-[minmax(250px,360px)_minmax(0,1fr)] md:gap-12 xl:gap-16"
      >
        <nav
          aria-label="Product index"
          data-vg-control="nav"
          className="hidden md:sticky md:top-28 md:flex md:flex-col md:items-start md:self-start md:py-4"
        >
          <ul className="flex w-full flex-col gap-1.5">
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
                      "group/row flex w-full cursor-pointer items-center gap-2.5 py-1.5 text-left outline-none transition-[color,opacity,transform] duration-[200ms] ease-[var(--ease-out)] focus-visible:ring-2 focus-visible:ring-focus",
                      isCurrent
                        ? "min-h-[44px] text-ink"
                        : "min-h-[36px] text-soft [@media(hover:hover)]:hover:translate-x-1 [@media(hover:hover)]:hover:text-ink",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "inline-block size-1.5 shrink-0 rounded-full transition-[background-color,transform] duration-[200ms]",
                        isCurrent
                          ? "scale-100 bg-accent ring-1 ring-ink/30"
                          : "scale-75 bg-ink/20",
                      )}
                    />
                    <span className="w-6 shrink-0 font-mono text-[11px] uppercase tracking-[0.04em] text-soft tabular-nums">
                      {item.index}
                    </span>
                    <span
                      className={cn(
                        "truncate font-sans tracking-[-0.03em] transition-[font-size,font-weight] duration-[200ms]",
                        isCurrent
                          ? "text-[clamp(1.15rem,1.75vw,1.55rem)] font-medium text-ink"
                          : "text-[clamp(0.95rem,1.35vw,1.15rem)] font-normal text-soft",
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
                    <div className="overflow-hidden pl-10">
                      <p className="max-w-[34ch] pb-2 text-[12.5px] leading-[1.45] text-soft">
                        {briefText}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 flex flex-wrap items-center gap-2 pt-1">
            <Link
              href={`/capabilities/${activeItem.slug}`}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 font-mono text-[11px] uppercase tracking-[0.05em] text-white transition-[background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:bg-accent [@media(hover:hover)]:hover:text-ink focus-visible:ring-2 focus-visible:ring-focus"
            >
              Open Specs
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
            <button
              type="button"
              aria-label="Quick view active product specifications"
              onClick={(e) => openQuickViewForIndex(safeActiveIndex, e.currentTarget)}
              className="inline-flex h-10 cursor-pointer items-center rounded-full border border-black/15 bg-surface px-4 font-mono text-[11px] uppercase tracking-[0.05em] text-ink transition-[border-color,background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-white focus-visible:ring-2 focus-visible:ring-focus"
            >
              Quick View
            </button>
            {count > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous product"
                  onClick={() => moveBySteps(-1)}
                  className="grid size-10 cursor-pointer place-items-center rounded-full border border-black/15 bg-surface text-ink transition-[border-color,background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.95] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-white focus-visible:ring-2 focus-visible:ring-focus"
                >
                  <ArrowLeft className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="Next product"
                  onClick={() => moveBySteps(1)}
                  className="grid size-10 cursor-pointer place-items-center rounded-full border border-black/15 bg-surface text-ink transition-[border-color,background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.95] motion-reduce:active:scale-100 [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-white focus-visible:ring-2 focus-visible:ring-focus"
                >
                  <ArrowRight className="size-4" aria-hidden />
                </button>
              </>
            )}
          </div>
        </nav>

        {/* Scrollable vertical column of all product 3D cards */}
        <div
          ref={listRef}
          className="flex min-w-0 max-w-[780px] flex-col gap-6 pb-4 md:gap-8 md:justify-self-end md:w-full"
        >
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

      {/* Split Bento Quick-View Spec Sheet Modal — untouched when a product is clicked */}
      <SpecQuickViewDialog
        open={lightboxOpen}
        items={visibleItems}
        activeIndex={safeActiveIndex}
        details={details}
        reducedMotion={reducedMotion}
        onClose={closeLightbox}
        onStep={moveBySteps}
      />

      {/* Side-by-Side System Comparison Matrix Modal */}
      <SystemCompareDialog
        open={compareOpen}
        items={items}
        details={details}
        reducedMotion={reducedMotion}
        onClose={closeCompare}
        onInspectItem={handleCompareFocus}
      />
    </>
  );
}
