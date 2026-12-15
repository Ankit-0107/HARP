import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { PreFooterCta } from "@/components/layout/PreFooterCta";
import { GridDrift } from "@/components/canvas/GridDrift";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import { PixelButton } from "@/components/ui/PixelButton";
import { HexBadge } from "@/components/sections/capabilities/HexProductCard";
import { ProductMediaExplorer } from "@/components/sections/capabilities/ProductMediaExplorer";
import { DrawLine, Reveal } from "@/components/ui/Reveal";
import { SplitText } from "@/components/ui/SplitText";
import { FramedPanel } from "@/components/ui/FramedPanel";
import { ArrowDown, ArrowRight } from "@/components/ui/Icons";

type Params = { slug: string };
export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return Object.keys(getContent().capabilityDetails).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const c = getContent();
  const d = c.capabilityDetails[slug];
  if (!d) return {};
  return {
    title: `${d.title} — ${c.brand.name}`,
    description: d.status === "published" ? d.intro : `${d.title} — page content pending.`,
    alternates: { canonical: `/capabilities/${slug}` },
    robots:
      d.status === "placeholder" || c.source === "reference"
        ? { index: false, follow: false }
        : undefined,
  };
}

export default async function CapabilityPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const c = getContent();
  const d = c.capabilityDetails[slug];
  if (!d) notFound();
  const item = c.capabilities.items.find((i) => i.slug === slug)!;
  const others = c.capabilities.items.filter((i) => i.slug !== slug);
  const quoteLabel = d.ctaLabel ?? "Enquire About This Product";
  const quoteHref = `/contact?topic=products&item=${encodeURIComponent(d.title)}`;

  return (
    <>
      <section className="container-x pb-10 pt-28 md:pb-14">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <p className="eyebrow">
            {item.tag && item.tag !== "TBD" ? `${item.index} — ${item.tag}` : item.index}
          </p>
          {d.availability && (
            <span className="inline-flex items-center rounded-full border border-black/15 bg-surface px-3 py-1 font-mono text-[10px] uppercase tracking-[0.05em] text-soft">
              {d.availability}
            </span>
          )}
          {!d.sequence && d.patentNotice && (
            <span className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-surface px-3 py-1 font-mono text-[10px] uppercase tracking-[0.05em] text-ink">
              <span className="size-1.5 rounded-full bg-accent ring-1 ring-ink/30" aria-hidden />
              {d.patentNotice}
            </span>
          )}
        </div>

        <h1 className="h-display text-[clamp(2.75rem,8vw,7.5rem)] font-light">
          <SplitText text={d.title} trigger="mount" delay={0.2} stagger={0.035} />
        </h1>

        {d.status === "published" && (
          <Reveal delay={0.45} className="mt-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <p className="max-w-[44ch] text-[18px] leading-[1.35] text-ink/90 md:text-[20px]">
              {d.intro}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <PixelButton href={quoteHref} variant="dark">
                {quoteLabel}
              </PixelButton>
              {d.specs && d.specs.length > 0 && (
                <a
                  href="#specifications"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-black/20 px-5 font-mono text-[11px] uppercase tracking-[0.05em] text-ink transition-colors hover:border-ink hover:bg-surface"
                >
                  Specs <ArrowDown className="size-3.5" aria-hidden />
                </a>
              )}
            </div>
          </Reveal>
        )}
      </section>

      <section className="container-x pb-6" aria-hidden>
        <ParallaxImage
          assetId={item.assetId}
          src={item.src}
          alt={d.title}
          tone={item.mediaTone ?? "dark"}
          fit={item.mediaFit ?? "cover"}
          className="h-[58svh] min-h-[320px] md:h-[68svh]"
        />
      </section>

      {d.status === "placeholder" ? (
        <section className="container-x py-16 md:py-24" aria-labelledby="pending">
          <FramedPanel inset={8} className="px-6 py-16 md:px-[10%] md:py-24">
            <p className="eyebrow mb-5">Content pending</p>
            <h2
              id="pending"
              className="max-w-[22ch] text-balance text-[clamp(1.75rem,3vw,2.5rem)] font-light tracking-[-0.04em]"
            >
              This product page is a designed placeholder.
            </h2>
            <p className="mt-5 max-w-[56ch] text-[15px] leading-[1.5] text-soft">
              No description, services or technical claims have been written or verified for this page yet. The layout below shows where each block will appear once
              {c.source === "harp"
                ? " HARP supplies and approves the content."
                : " content is supplied (the original export did not include this page)."}
            </p>
            <div className="mt-10 grid gap-3 md:grid-cols-3">
              {["Overview", "Services (up to 6)", "Systems (up to 4)"].map((b, idx) => (
                <div
                  key={b}
                  className="tbd flex flex-col justify-between rounded-sm border border-dashed border-black/25 p-5"
                >
                  <div className="flex items-center justify-between">
                    <HexBadge label={`0${idx + 1}`} className="text-ink" />
                    <p className="font-mono text-[11px] uppercase">[TBD]</p>
                  </div>
                  <p className="mt-6 text-[15px] font-medium">{b}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <PixelButton href={quoteHref} variant="dark">
                Enquire About This Product
              </PixelButton>
              <Link
                href="/capabilities"
                className="font-mono text-[11px] uppercase underline underline-offset-4 hover:opacity-65"
              >
                Back to all products
              </Link>
            </div>
          </FramedPanel>
        </section>
      ) : (
        <>
          {/* Overview + 6 Capabilities */}
          <section className="container-x py-14 md:py-24" aria-labelledby="overview">
            <DrawLine className="text-black/15" />
            <div className="grid gap-8 pt-10 md:grid-cols-[1fr_2fr]">
              <h2
                id="overview"
                className="text-[clamp(1.5rem,2.4vw,2rem)] font-light tracking-[-0.04em]"
              >
                Overview
              </h2>
              <Reveal>
                <p className="max-w-[54ch] text-[16px] leading-[1.55] text-[#222]">
                  {d.overview}
                </p>
              </Reveal>
            </div>

            <h3 className="h-section mt-24 max-w-[20ch] text-balance text-[clamp(2rem,3.8vw,3.5rem)]">
              <SplitText text={d.heading} by="words" />
            </h3>
            <ol
              className={`mt-14 grid gap-x-8 ${
                d.services.length === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3"
              }`}
            >
              {d.services.map((s, i) => (
                <li key={s.title}>
                  <DrawLine className="text-black/15" delay={(i % (d.services.length === 4 ? 4 : 3)) * 0.06} />
                  <Reveal className="py-6 pb-10">
                    <p className="mb-6 font-mono text-[11px] text-mute">
                      [{String(i + 1).padStart(2, "0")}]
                    </p>
                    <h4 className="text-[17px] font-medium leading-[1.25] tracking-[-0.02em]">
                      {s.title}
                    </h4>
                    <p className="mt-2 max-w-[30ch] text-[14px] leading-[1.45] text-soft">
                      {s.body}
                    </p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </section>

          {/* Interactive Field Sequence ("One robot, two modes") + Hardware/CAD Gallery */}
          {(d.sequence || d.gallery) && (
            <ProductMediaExplorer
              sequence={d.sequence}
              patentNotice={d.patentNotice}
              gallery={d.gallery}
            />
          )}

          {/* Technical Specifications Band */}
          <section
            id="specifications"
            className="relative isolate overflow-hidden bg-black py-16 text-white md:py-24"
            aria-labelledby="systems-title"
          >
            <GridDrift className="-z-10" />
            <div className="container-x">
              <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-8 md:flex-row md:items-end">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
                    Technical Specifications
                  </p>
                  <h2
                    id="systems-title"
                    className="mt-3 flex items-center gap-3 text-[clamp(1.65rem,2.8vw,2.5rem)] font-medium tracking-[-0.03em]"
                  >
                    <ArrowDown className="size-6 text-accent" aria-hidden />
                    {d.systemsLabel}
                  </h2>
                </div>
                {d.availability && (
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-white/65">
                    {d.availability}
                  </p>
                )}
              </div>

              {d.specs && d.specs.length > 0 && (
                <dl className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-white/15 bg-white/15 sm:grid-cols-2 lg:grid-cols-5">
                  {d.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex flex-col justify-between gap-4 bg-[#0b0b0d] p-5 md:p-6"
                    >
                      <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-white/55">
                        {spec.label}
                      </dt>
                      <dd className="text-[clamp(1.15rem,1.6vw,1.5rem)] font-medium leading-[1.2] tracking-[-0.02em] tabular-nums text-white">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </section>

          {/* Core Systems Breakdown */}
          <section className="container-x py-12 md:py-20" aria-label="Systems">
            <ol>
              {d.systems.map((s, i) => (
                <li key={s.title}>
                  <DrawLine className="text-black/15" />
                  <Reveal className="grid gap-4 py-8 md:grid-cols-[1fr_2fr]">
                    <p className="font-mono text-[11px] text-mute">
                      [{String(i + 1).padStart(2, "0")}]
                    </p>
                    <div>
                      <h3 className="text-[clamp(1.4rem,2.2vw,1.9rem)] font-light tracking-[-0.04em]">
                        {s.title}
                      </h3>
                      <p className="mt-2 max-w-[52ch] text-[14px] leading-[1.5] text-soft">
                        {s.body}
                      </p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </section>

          {/* Target Industries & Use Cases */}
          {d.applications && d.applications.length > 0 && (
            <section
              className="container-x pb-12 pt-4 md:pb-20"
              aria-labelledby="applications-title"
            >
              <DrawLine className="text-black/15" />
              <div className="pt-10">
                <p className="eyebrow mb-3">Applications</p>
                <h2
                  id="applications-title"
                  className="h-section text-[clamp(1.75rem,3vw,2.75rem)]"
                >
                  Target industries &amp; use cases
                </h2>
                <ol
                  className={`mt-8 grid gap-3 sm:grid-cols-2 ${
                    d.applications.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"
                  }`}
                >
                  {d.applications.map((app, idx) => (
                    <li
                      key={app}
                      className="flex flex-col justify-between rounded-sm border border-black/10 bg-surface p-5 md:p-6"
                    >
                      <span className="font-mono text-[11px] text-mute">
                        [{String(idx + 1).padStart(2, "0")}]
                      </span>
                      <p className="mt-6 text-[17px] font-medium leading-[1.25] tracking-[-0.02em] text-ink">
                        {app}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          )}
        </>
      )}

      <nav aria-label="Other products" className="container-x py-10">
        <p className="eyebrow mb-4">More products</p>
        <ul className="grid gap-3 md:grid-cols-3">
          {others.map((o) => (
            <li key={o.slug}>
              <Link
                href={`/capabilities/${o.slug}`}
                className="group flex min-h-[84px] items-center justify-between rounded-sm border border-black/10 bg-surface p-5 transition-colors hover:border-black hover:bg-surface-2"
              >
                <span className="flex items-center gap-4">
                  <HexBadge
                    label={o.index}
                    className="text-ink transition-colors group-hover:text-black"
                  />
                  <span>
                    {o.tag && o.tag !== "TBD" && (
                      <span className="block font-mono text-[11px] text-mute">{o.tag}</span>
                    )}
                    <span className="block text-[17px] font-medium tracking-[-0.02em]">
                      {o.title}
                    </span>
                  </span>
                </span>
                <ArrowRight className="size-5 shrink-0 transition-transform duration-500 ease-expo group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <PreFooterCta
        eyebrow="Quote Only"
        heading={`Interested in deploying ${d.title}?`}
        button={quoteLabel}
        href={quoteHref}
        secondaryCta={{ label: "All Products", href: "/capabilities" }}
      />
    </>
  );
}
