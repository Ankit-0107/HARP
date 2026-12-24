"use client";

import { PixelButton } from "@/components/ui/PixelButton";
import { ArrowUpRight } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

interface PinnedQuoteBarProps {
  title: string;
  label: string;
  href: string;
  eyebrow?: string;
}

/**
 * Sticky bottom-right quote action pill for individual product pages (/capabilities/[slug]).
 * Placed inside the product content wrapper so it stays pinned bottom-right while scrolling
 * through the product details, then docks naturally where the product section ends before
 * PreFooterCta and Footer begin.
 */
export function PinnedQuoteBar({
  title,
  label,
  href,
  eyebrow = "Quote",
}: PinnedQuoteBarProps) {
  return (
    <div className="pointer-events-none sticky bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-end px-5 pb-6 pt-2 md:bottom-6 md:px-10 md:pb-8">
      <div
        role="region"
        aria-label={`Request a quote for ${title}`}
        className={cn(
          "pointer-events-auto inline-flex max-w-full items-center gap-3 rounded-full border border-white/15 bg-[#0d0e10]/92 p-1.5 text-white",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_20px_50px_-16px_rgba(0,0,0,0.68)] backdrop-blur-xl",
          "sm:gap-4 sm:py-2 sm:pl-5 sm:pr-2",
        )}
      >
        <div className="hidden min-w-0 sm:block">
          <p className="font-mono text-[10px] uppercase leading-none tracking-[0.08em] text-accent">
            {eyebrow}
          </p>
          <p className="mt-1 truncate text-[13px] font-medium leading-tight tracking-[-0.015em] text-white">
            {title}
          </p>
        </div>

        <PixelButton
          href={href}
          variant="accent"
          className="h-11 shrink-0 px-5 text-[14px] font-semibold ring-1 ring-accent/50 shadow-[0_0_24px_-4px_rgba(200,250,0,0.5)] md:px-6"
        >
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            {label}
            <ArrowUpRight className="size-3.5 shrink-0" />
          </span>
        </PixelButton>
      </div>
    </div>
  );
}
