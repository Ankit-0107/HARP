import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { CATEGORY_SLUGS, getEntries, type CategorySlug } from "@/lib/news";
import { NewsCard } from "@/components/news/NewsCard";
import { WorkshopEmptyState } from "@/components/news/WorkshopEmptyState";
import { PreFooterCta } from "@/components/layout/PreFooterCta";
import { PixelButton } from "@/components/ui/PixelButton";
import { ArrowUpRight } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";

type Params = { category: string };
export const dynamicParams = false;
export const generateStaticParams = (): Params[] => Object.keys(CATEGORY_SLUGS).map((category) => ({ category }));

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { category } = await params; const c = getContent();
  if (!(category in CATEGORY_SLUGS)) return {};
  const label = CATEGORY_SLUGS[category as CategorySlug];
  return { title: `${label} — Workshops — ${c.brand.name}`, description: c.seo.newsroom.description, alternates: { canonical: `/newsroom/filters/${category}` },
    robots: c.source === "reference" ? { index: false, follow: false } : undefined };
}

export default async function NewsroomFilterPage({ params }: { params: Promise<Params> }) {
  const { category } = await params;
  if (!(category in CATEGORY_SLUGS)) notFound();
  const label = CATEGORY_SLUGS[category as CategorySlug];
  const all = await getEntries(); const entries = all.filter((e) => e.category === label);
  return (
    <>
      <section className="container-x pb-14 md:pb-20" aria-live="polite">
        {entries.length === 0 ? (
          <WorkshopEmptyState label={label} />
        ) : (
          <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
            {entries.map((e, i) => <li key={e.slug} className="h-full"><Reveal delay={(i % 3) * 0.08} className="h-full"><NewsCard entry={e} sizes="(min-width:1200px) 33vw, (min-width:640px) 50vw, 92vw" /></Reveal></li>)}
          </ul>
        )}
      </section>

      {/* Strategic institutional/corporate workshop CTA banner */}
      <section id="custom-workshop" className="container-x pb-10 md:pb-16" aria-labelledby="custom-ws-title">
        <div className="relative overflow-hidden rounded-sm bg-black p-8 text-white md:p-14">
          <div className="grid items-center gap-8 md:grid-cols-[1.5fr_auto]">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">Teams · Universities · Enterprise</p>
              <h2 id="custom-ws-title" className="mt-3 max-w-[24ch] text-balance text-[clamp(1.75rem,3vw,2.6rem)] font-light leading-[1.1] tracking-[-0.04em]">
                Bring HARP Robotics workshops directly to your campus or facility.
              </h2>
              <p className="mt-4 max-w-[52ch] text-[15px] leading-[1.5] text-white/75">
                Custom hands-on sessions tailored around autonomous mobility, mechanical assembly, and additive manufacturing workflows.
              </p>
            </div>
            <div className="flex flex-col items-start gap-3 md:items-end">
              <PixelButton href="/contact?topic=custom-workshop" variant="accent">
                <span className="inline-flex items-center gap-2">
                  Request Custom Workshop
                  <ArrowUpRight className="size-4" />
                </span>
              </PixelButton>
              <span className="font-mono text-[11px] uppercase text-white/55">Fast response via our training desk</span>
            </div>
          </div>
        </div>
      </section>

      <PreFooterCta
        eyebrow="Workshops & Training"
        heading="Ready to reserve seats or customize a robotics workshop?"
        button="Register or Enquire"
        href="/contact?topic=workshop"
        secondaryCta={{ label: "Explore Products", href: "/capabilities" }}
      />
    </>
  );
}
