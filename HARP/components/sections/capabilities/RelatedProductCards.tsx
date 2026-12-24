"use client";
import Link from "next/link";
import { ArrowRight } from "@/components/ui/Icons";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import type { Capability } from "@/content/types";
import { cn } from "@/lib/utils";
import { GalleryPlate } from "./GalleryPlate";
import { HexBadge } from "./HexProductCard";

/**
 * Interactive Aceternity 3D perspective cards for related products on /capabilities/[slug].
 * Preserves light CAD render framing and field photography per item.mediaTone.
 */
export function RelatedProductCards({ items }: { items: Capability[] }) {
  return (
    <ul className="grid gap-5 md:grid-cols-3">
      {items.map((item, idx) => {
        const hasTag = Boolean(item.tag && item.tag !== "TBD");
        const isLightRender = item.mediaTone === "light";
        return (
          <li key={item.slug ?? item.index} className="min-w-0">
            <CardContainer containerClassName="py-0 block w-full h-full" className="block w-full h-full">
              <CardBody className="group/card relative flex h-full w-full flex-col justify-between rounded-xl border border-black/10 bg-surface p-5 transition-shadow duration-300 [@media(hover:hover)]:hover:border-black/25 [@media(hover:hover)]:hover:shadow-xl dark:border-white/[0.15] dark:bg-carbon dark:text-white">
                <Link
                  href={`/capabilities/${item.slug}`}
                  className="flex h-full flex-col justify-between gap-4 outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  <CardItem
                    translateZ="35"
                    className="flex w-full items-center justify-between gap-3"
                  >
                    <HexBadge
                      label={item.index}
                      className="text-ink transition-colors group-hover/card:text-black dark:text-white"
                    />
                    <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-soft dark:text-white/70">
                      {hasTag ? item.tag : `SYS-${item.index}`}
                    </span>
                  </CardItem>

                  <CardItem translateZ="50" className="w-full">
                    <h3 className="text-[19px] font-medium tracking-[-0.02em] text-ink dark:text-white">
                      {item.title}
                    </h3>
                  </CardItem>

                  <CardItem
                    translateZ="75"
                    className={cn(
                      "relative aspect-[16/10] w-full overflow-hidden rounded-lg group-hover/card:shadow-xl",
                      isLightRender && "border border-black/10 bg-paper",
                    )}
                  >
                    <GalleryPlate
                      item={item}
                      index={idx}
                      sizes="(min-width:810px) 28vw, 92vw"
                    />
                  </CardItem>

                  <CardItem
                    translateZ="25"
                    className="flex w-full items-center justify-between border-t border-black/10 pt-3 font-mono text-[11px] uppercase tracking-[0.05em] text-ink dark:border-white/15 dark:text-white"
                  >
                    <span>View Spec Page</span>
                    <ArrowRight
                      className="size-4 shrink-0 transition-transform duration-300 ease-[var(--ease-out)] group-hover/card:translate-x-1"
                      aria-hidden
                    />
                  </CardItem>
                </Link>
              </CardBody>
            </CardContainer>
          </li>
        );
      })}
    </ul>
  );
}
