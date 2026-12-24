import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PreFooterCta } from "@/components/layout/PreFooterCta";
import { Reveal } from "@/components/ui/Reveal";
import { SplitText } from "@/components/ui/SplitText";
import { HexProductShowcase } from "@/components/sections/capabilities/HexProductShowcase";
// IndustriesIndex hidden for now; backup preserved in components/archive/IndustriesIndex.tsx
// import { IndustriesIndex } from "@/components/sections/capabilities/IndustriesIndex";

export const metadata = pageMetadata("capabilities", "/capabilities");

export default function CapabilitiesPage() {
  const c = getContent();
  const k = c.capabilities;
  return (
    <>
      <section className={`container-x flex flex-col justify-between pb-6 md:pb-8 ${k.intro ? "min-h-[42svh] pt-24 md:pt-28" : "pt-24 md:pt-28"}`}>
        {k.intro ? (
          <Reveal delay={0.2} className="md:ml-auto"><p className="max-w-[40ch] text-[17px] font-medium leading-[1.3]">{k.intro}</p></Reveal>
        ) : null}
        <div>
          {k.eyebrow ? <p className="eyebrow mb-4">{k.eyebrow}</p> : null}
          <h1 className="h-display text-[clamp(3rem,8vw,8rem)] font-light"><SplitText text={k.title} trigger="mount" delay={0.2} stagger={0.035} /></h1>
        </div>
      </section>
      <HexProductShowcase items={k.items} details={c.capabilityDetails} />
      {/* IndustriesIndex hidden for now:
      <IndustriesIndex c={k.industries} />
      */}
      <PreFooterCta
        eyebrow="Custom Engineering"
        heading="Need a custom robotics or additive manufacturing setup?"
        button="Request Product Consultation"
        href="/contact?topic=products"
        secondaryCta={{ label: "Enquire 3D Printing", href: "/contact?topic=3d-printing" }}
      />
    </>
  );
}
