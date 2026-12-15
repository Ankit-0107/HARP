import { SplitText } from "@/components/ui/SplitText";
import { DrawLine, Reveal } from "@/components/ui/Reveal";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import type { SiteContent } from "@/content/types";

export function AboutHeader({ c }: { c: SiteContent["about"]["header"] }) {
  return (
    <>
      <section className="container-x flex min-h-[82svh] flex-col justify-between pb-10 pt-28 md:pb-16" aria-labelledby="about-title">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <p className="eyebrow">{c.eyebrow}</p>
          <Reveal delay={0.5}><p className="max-w-[34ch] text-[17px] leading-[1.35] md:text-[19px]">{c.body}</p></Reveal>
        </div>
        <h1 id="about-title" className="h-display mt-20 text-[clamp(3.25rem,11vw,11rem)] font-light">
          <SplitText text="ABOUT" trigger="mount" delay={0.3} stagger={0.035} />
          <br />
          <div className="font-medium">
            <SplitText text="HARP ROBOTICS" trigger="mount" delay={0.6} stagger={0.035} />
          </div>
        </h1>
      </section>

      <section className="container-x pb-6">
        <ParallaxImage
          assetId="about-fixed-image"
          src={c.heroSrc}
          alt={c.heroAlt ?? "HARP Robotics team"}
          imgClassName="object-[50%_22%]"
          className="aspect-[1852/907] max-h-[76svh] min-h-[260px] w-full"
        />
      </section>

      {c.story && (
        <section className="container-x py-14 md:py-24" aria-labelledby="about-story-title">
          <DrawLine className="text-black/15" />
          <div className="grid gap-8 pt-10 md:grid-cols-[1fr_2fr] md:gap-14">
            <div>
              <p className="eyebrow mb-3">Mission</p>
              <h2
                id="about-story-title"
                className="max-w-[18ch] text-[clamp(1.65rem,2.6vw,2.35rem)] font-light leading-[1.12] tracking-[-0.04em]"
              >
                {c.story.heading}
              </h2>
            </div>
            <div className="space-y-5">
              {c.story.paragraphs.map((p, idx) => (
                <Reveal key={idx} delay={idx * 0.08}>
                  <p className="max-w-[58ch] text-[16px] leading-[1.55] text-[#222] md:text-[17px]">
                    {p}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
