import Link from "next/link";
import { VerticalProductGallery } from "./VerticalProductGallery";
import { ArrowUpRight } from "@/components/ui/Icons";
import type { Capability } from "@/content/types";

/**
 * Editorial Vertical Product Gallery section for /capabilities.
 * Replaces the former showcase with a light-paper asymmetric vertical index + clipped
 * parallax gallery inspired by cmsverticalgallery.framer.website.
 */
export function HexProductShowcase({ items }: { items: Capability[] }) {
  return (
    <section
      aria-label="Products"
      className="relative bg-paper text-ink"
    >
      <VerticalProductGallery items={items} />

      <div className="container-x flex flex-col justify-between gap-4 py-8 md:flex-row md:items-center md:py-12">
        <p className="max-w-[52ch] text-[14px] leading-[1.5] text-soft">
          Select any robotics platform or manufacturing module to inspect visuals or review full technical specifications.
        </p>
        <Link
          href="/contact?topic=products"
          className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full border border-black/20 px-5 font-mono text-[11px] uppercase tracking-[0.05em] text-ink transition-[border-color,background-color,color,transform,scale,opacity] duration-[150ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:active:opacity-85 motion-reduce:duration-[120ms] [@media(hover:hover)]:hover:border-ink [@media(hover:hover)]:hover:bg-ink [@media(hover:hover)]:hover:text-white md:self-auto"
        >
          Request Custom Specs
          <ArrowUpRight className="size-3.5" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
