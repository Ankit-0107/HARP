import Link from "next/link";
import { HexMotionSlot, HexProductCard } from "./HexProductCard";
import { ArrowUpRight } from "@/components/ui/Icons";
import type { Capability } from "@/content/types";

/**
 * Hexagonal honeycomb product grid for /capabilities (MoM #6).
 * Uses staggered offset columns on md+ viewports to evoke interlocking robotics modules
 * while falling back to a single clean column on narrow viewports.
 */
export function HexProductShowcase({ items }: { items: Capability[] }) {
  return (
    <section
      aria-label="Products"
      className="relative overflow-hidden bg-black py-16 text-white md:py-24"
    >
      {/* Subtle architectural honeycomb grid watermark */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="container-x relative z-10">
        <div className="mb-12 flex flex-col justify-between gap-4 border-b border-white/15 pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
              Modular Architecture · {String(items.length).padStart(2, "0")} Systems
            </p>
            <p className="mt-2 max-w-[48ch] text-[15px] leading-[1.45] text-white/70">
              Select a robotics platform or manufacturing module to view technical specifications, or submit a custom project brief.
            </p>
          </div>
          <Link
            href="/contact?topic=products"
            className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full border border-white/25 px-5 font-mono text-[11px] uppercase tracking-[0.05em] text-white transition-[border-color,background-color,color,transform,scale,opacity] duration-[150ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:active:opacity-85 motion-reduce:duration-[120ms] [@media(hover:hover)]:hover:border-accent [@media(hover:hover)]:hover:bg-accent [@media(hover:hover)]:hover:text-ink md:self-auto"
          >
            Request Custom Specs
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>

        {/* Interlocking staggered 2-column honeycomb grid */}
        <div className="mx-auto grid max-w-[980px] grid-cols-1 gap-8 md:grid-cols-2 md:gap-x-10 md:gap-y-4 md:pb-20">
          {items.map((item, idx) => (
            <div
              key={item.slug ?? item.index}
              className={idx % 2 === 1 ? "md:translate-y-16 lg:translate-y-20" : undefined}
            >
              <HexMotionSlot index={idx}>
                <HexProductCard item={item} index={idx} />
              </HexMotionSlot>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
