import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { DockedHeaderCard } from "@/components/layout/DockedHeaderCard";
import { PreFooterCta } from "@/components/layout/PreFooterCta";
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
      <DockedHeaderCard>
        <h1 className="h-display text-[clamp(3rem,7.2vw,7rem)] font-light">
          <SplitText text="PRODUCTS" trigger="mount" delay={0.2} stagger={0.035} />
        </h1>
      </DockedHeaderCard>

      {/* Obsidian dark stage matching CategoriesShowcase on the Home page */}
      <div className="relative isolate overflow-x-clip bg-[#0a0a0b] pb-16 pt-2 text-white md:pb-24 md:pt-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -left-24 top-8 size-[28rem] rounded-full bg-accent/[0.08] blur-3xl" />
          <div className="absolute -right-20 top-1/3 size-[26rem] rounded-full bg-white/[0.05] blur-3xl" />
          <div className="absolute bottom-24 left-1/4 size-[24rem] rounded-full bg-accent/[0.05] blur-3xl" />
          <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-b from-transparent to-[#0a0a0b]" />
        </div>

        <HexProductShowcase items={k.items} details={c.capabilityDetails} />
      </div>

      {/* IndustriesIndex hidden for now:
      <IndustriesIndex c={k.industries} />
      */}
      <PreFooterCta
        heading="Need a custom robotics or additive manufacturing setup?"
        button="Request Product Consultation"
        href="/contact?topic=products"
        secondaryCta={{ label: "Enquire 3D Printing", href: "/contact?topic=3d-printing" }}
      />
    </>
  );
}
