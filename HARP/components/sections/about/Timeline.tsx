"use client";
import Image from "next/image";
import { useState } from "react";
import { Img } from "@/components/media/Img";
import { DrawLine, Reveal, RevealMask } from "@/components/ui/Reveal";
import { SplitText } from "@/components/ui/SplitText";
import type { SiteContent, TimelineItem } from "@/content/types";
import { cn } from "@/lib/cn";

function MilestoneMedia({ item, index }: { item: TimelineItem; index: number }) {
  const mediaList = item.media ?? [];
  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const current = mediaList[activeMediaIdx];

  if (mediaList.length === 0) {
    return (
      <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-surface-2">
        <Img
          src={item.src ?? `/assets/harp/milestone${index + 1}.webp`}
          assetId={item.assetId}
          alt={item.year}
          sizes="(min-width:810px) 32vw, 92vw"
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-black/10 bg-graphite">
        {current?.kind === "video" ? (
          <video
            key={current.src}
            src={current.src}
            poster={current.poster}
            controls
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={current.alt}
            className="size-full object-cover"
          />
        ) : (
          current && (
            <Image
              src={current.src}
              alt={current.alt}
              fill
              sizes="(min-width:810px) 32vw, 92vw"
              className="object-cover"
            />
          )
        )}
      </div>

      {mediaList.length > 1 && (
        <div
          className="mt-2.5 flex flex-wrap gap-2"
          role="group"
          aria-label={`Media for ${item.year}`}
        >
          {mediaList.map((m, idx) => {
            const active = idx === activeMediaIdx;
            return (
              <button
                key={m.src}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveMediaIdx(idx)}
                className={cn(
                  "inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 font-mono text-[10.5px] uppercase tracking-[0.04em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-black/15 bg-paper text-soft hover:border-ink hover:text-ink",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-1.5 rounded-full",
                    active ? "bg-accent" : "bg-black/25",
                  )}
                />
                {m.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Timeline({ c }: { c: SiteContent["about"]["timeline"] }) {
  return (
    <section className="container-x py-16 md:py-28" aria-labelledby="timeline-title">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
        <h2 id="timeline-title" className="h-section text-[clamp(2.5rem,4.6vw,4.5rem)]">
          <SplitText text={c.title} by="words" />
        </h2>
        <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-mute">
          {String(c.items.length).padStart(2, "0")} Milestones
        </span>
      </div>
      <ol>
        {c.items.map((it, i) => (
          <li key={`${it.year}-${i}`}>
            <DrawLine className="text-black/15" />
            <div className="grid gap-6 py-8 md:grid-cols-[1fr_1.15fr_1.05fr] md:gap-10 md:py-10">
              <RevealMask>
                <p className="mb-1.5 font-mono text-[11px] text-mute">
                  [{String(i + 1).padStart(2, "0")}]
                </p>
                <h3 className="text-[clamp(1.45rem,2.1vw,1.9rem)] font-light tracking-[-0.04em]">
                  {it.year}
                </h3>
              </RevealMask>
              <Reveal delay={0.08}>
                <p className="max-w-[46ch] text-[15px] leading-[1.5] text-[#222] md:text-[16px]">
                  {it.body}
                </p>
              </Reveal>
              <Reveal delay={0.14}>
                <MilestoneMedia item={it} index={i} />
              </Reveal>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
