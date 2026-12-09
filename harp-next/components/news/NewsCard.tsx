import Link from "next/link";
import { Img } from "@/components/media/Img";
import { ArrowUpRight } from "@/components/ui/Icons";
import type { NewsEntry } from "@/content/types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";

/** Workshop/Newsroom card with image zoom and direct registration/enquiry CTA. */
export function NewsCard({ entry, className, sizes = "(min-width:810px) 33vw, 80vw" }: { entry: NewsEntry; className?: string; sizes?: string }) {
  const isCompleted = entry.category === "Completed";
  const ctaTopic = isCompleted ? "custom-workshop" : "workshop";
  const ctaLabel = isCompleted ? "Enquire Similar" : "Register Now";
  const ctaHref = `/contact?topic=${ctaTopic}&item=${encodeURIComponent(entry.title)}`;

  return (
    <article className={cn("flex h-full flex-col justify-between", className)}>
      <Link href={`/newsroom/${entry.slug}`} className="group block">
        <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-surface-2">
          <div className="absolute inset-0 transition-transform duration-[900ms] ease-expo group-hover:[@media(hover:hover)]:scale-[1.04]">
            <Img assetId={entry.heroAssetId} alt="" sizes={sizes} />
          </div>
        </div>
        <p className="mt-4 flex items-center gap-3 font-mono text-[11px] uppercase text-soft">
          <span className="rounded-full border border-black/15 px-2.5 py-1">{entry.category}</span>
          <span>{formatDate(entry.date)}</span>
        </p>
        <h3 className="mt-3 max-w-[28ch] text-balance text-[22px] font-normal leading-[1.15] tracking-[-0.03em] transition-opacity [@media(hover:hover)]:group-hover:opacity-70">
          {entry.title}
        </h3>
      </Link>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-3.5">
        <Link
          href={ctaHref}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.04em] transition-[background-color,color,border-color,transform,scale,opacity] duration-[140ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:active:opacity-80 motion-reduce:duration-[120ms]",
            isCompleted
              ? "border border-black/20 text-ink [@media(hover:hover)]:hover:border-black [@media(hover:hover)]:hover:bg-surface"
              : "bg-ink text-white [@media(hover:hover)]:hover:bg-accent [@media(hover:hover)]:hover:text-ink"
          )}
        >
          {ctaLabel}
          <ArrowUpRight className="size-3.5" />
        </Link>
        <Link
          href={`/newsroom/${entry.slug}`}
          className="inline-flex items-center font-mono text-[11px] uppercase tracking-[0.04em] text-soft underline-offset-4 transition-[color,opacity,transform,scale] duration-[140ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:active:opacity-70 [@media(hover:hover)]:hover:text-ink [@media(hover:hover)]:hover:underline"
        >
          Details
        </Link>
      </div>
    </article>
  );
}
