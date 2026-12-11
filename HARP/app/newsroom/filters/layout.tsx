import { getContent } from "@/lib/content";
import { CATEGORY_SLUGS } from "@/lib/news";
import { PixelButton } from "@/components/ui/PixelButton";
import { ArrowUpRight } from "@/components/ui/Icons";
import { SplitText } from "@/components/ui/SplitText";
import { WorkshopCategoryTabs } from "@/components/news/WorkshopCategoryTabs";

export default function WorkshopsFilterLayout({ children }: { children: React.ReactNode }) {
  const c = getContent();
  const tabs = Object.entries(CATEGORY_SLUGS).map(([slug, label]) => ({
    slug,
    href: `/newsroom/filters/${slug}`,
    label,
  }));

  return (
    <>
      <section className="container-x pb-8 pt-28 md:pb-12">
        <p className="eyebrow mb-4">{c.newsroom.eyebrow}</p>
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <h1 className="h-display text-[clamp(3rem,8vw,8rem)] font-light">
            <SplitText text={c.newsroom.title} trigger="mount" delay={0.2} />
          </h1>
          <div className="flex flex-col items-start gap-4 md:max-w-[38ch] md:pb-2">
            <p className="text-[15px] leading-[1.45] text-soft">
              Practical robotics engineering, hybrid locomotion, and rapid fabrication workshops for technical teams and institutions.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <PixelButton href="/contact?topic=workshop" variant="accent">
                <span className="inline-flex items-center gap-2">
                  Register or Enquire
                  <ArrowUpRight className="size-4" />
                </span>
              </PixelButton>
              <a
                href="#custom-workshop"
                className="inline-flex h-12 items-center rounded-full border border-black/20 px-5 font-mono text-[11px] uppercase tracking-[0.04em] text-ink transition-[border-color,background-color,transform,scale,opacity] duration-[150ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:active:opacity-80 motion-reduce:duration-[120ms] [@media(hover:hover)]:hover:border-black [@media(hover:hover)]:hover:bg-surface"
              >
                Host a Workshop
              </a>
            </div>
          </div>
        </div>
        <WorkshopCategoryTabs tabs={tabs} />
      </section>
      {children}
    </>
  );
}
