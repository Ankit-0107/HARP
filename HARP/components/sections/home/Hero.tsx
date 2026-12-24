"use client";
import Link from "next/link";
import { DotReveal } from "@/components/canvas/DotReveal";
import { AmbientLightCanvas } from "@/components/canvas/AmbientLightCanvas";
// HeroVideo paused for now — restore when ready to bring back background video:
// import { HeroVideo } from "@/components/media/HeroVideo";
import { PixelButton } from "@/components/ui/PixelButton";
import { ArrowUpRight } from "@/components/ui/Icons";
import { Reveal, RevealMask } from "@/components/ui/Reveal";
import { SplitText } from "@/components/ui/SplitText";
import type { SiteContent } from "@/content/types";

export function Hero({ c }: { c: SiteContent["home"]["hero"] }) {
  const headline = c.headline ?? c.lines.join(" ");

  return (
    <section
      className="relative isolate flex min-h-svh flex-col justify-between overflow-hidden bg-black pt-24 text-white md:pt-28"
      aria-labelledby="hero-title"
    >
      <AmbientLightCanvas className="-z-20" />
      {/* HeroVideo hidden for now:
      <HeroVideo
        videoId="home-hero-video"
        posterId="hero-poster"
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      */}
      <DotReveal className="-z-10 opacity-30" />

      {/* Subtle directional vignette keeps headline and bottom telemetry bar crisp */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/10 to-black/25"
      />

      {/* Primary Hero Content */}
      <div className="container-x my-auto flex flex-col justify-end py-10 md:py-14">
        <div className="max-w-[46rem]">
          {c.kicker && (
            <Reveal delay={0.2} className="mb-4">
              <p className="eyebrow text-white/85">{c.kicker}</p>
            </Reveal>
          )}
          <h1
            id="hero-title"
            className="text-balance text-[clamp(2.75rem,6.2vw,5.5rem)] font-medium leading-[0.94] tracking-[-0.055em] text-white"
          >
            <SplitText text={headline} by="words" trigger="mount" delay={0.35} stagger={0.045} />
          </h1>

          {c.summary && (
            <Reveal delay={0.75} className="mt-5">
              <p className="max-w-[46ch] text-[16px] leading-[1.45] text-white/80 md:text-[18px]">
                {c.summary}
              </p>
            </Reveal>
          )}

          {(c.primaryCta || c.secondaryCta) && (
            <Reveal delay={0.95} className="mt-8 flex flex-wrap items-center gap-3.5">
              {c.primaryCta && (
                <PixelButton href={c.primaryCta.href} variant="accent">
                  <span className="inline-flex items-center gap-2">
                    {c.primaryCta.label}
                    <ArrowUpRight className="size-4" />
                  </span>
                </PixelButton>
              )}
              {c.secondaryCta && (
                <Link
                  href={c.secondaryCta.href}
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-white/30 bg-black/40 px-6 text-[15px] font-medium tracking-[-0.01em] text-white backdrop-blur-md transition-colors duration-300 hover:border-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {c.secondaryCta.label}
                  <ArrowUpRight className="size-4 opacity-80" />
                </Link>
              )}
            </Reveal>
          )}
        </div>
      </div>

      {/* Bottom telemetry bar */}
      <div className="relative z-10 bg-gradient-to-t from-black via-black/80 to-transparent pt-8">
        <dl className="container-x grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pb-6 pt-5 font-[family-name:var(--font-space-mono)] text-[12px] uppercase md:grid-cols-4">
          {c.meta.map((m) => (
            <div key={m.label} className="md:last:text-right">
              <dt className="text-white/55">{m.label}</dt>
              <dd className="text-white"><RevealMask delay={1.15}>{m.value}</RevealMask></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

