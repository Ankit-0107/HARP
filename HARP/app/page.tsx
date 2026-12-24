import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { BootCurtain } from "@/components/layout/BootCurtain";
import { PreFooterCta } from "@/components/layout/PreFooterCta";
import { Hero } from "@/components/sections/home/Hero";
import { AboutIntro } from "@/components/sections/home/AboutIntro";
import { CategoriesShowcase } from "@/components/sections/home/CategoriesShowcase";
// ProductSlider, Stats, CapableIndustries, NewsroomExpandCards (archived Categories/Explore),
// Testimonials, and ClientsTicker are archived in components/archive/; uncomment when ready to restore:
// import { ProductSlider } from "@/components/archive/ProductSlider";
// import { Stats } from "@/components/archive/Stats";
// import { CapableIndustries } from "@/components/sections/home/CapableIndustries";
// import { NewsroomExpandCards } from "@/components/archive/NewsroomExpandCards";
// import { Testimonials } from "@/components/archive/Testimonials";
// import { ClientsTicker } from "@/components/archive/ClientsTicker";
import { CurvedImageTicker } from "@/components/sections/home/CurvedImageTicker";

export const metadata = pageMetadata("home", "/");

export default function HomePage() {
  const c = getContent();
  const h = c.home;
  return (
    <>
      <BootCurtain />
      <Hero c={h.hero} />
      <AboutIntro c={h.about} />
      {/* ProductSlider hidden and backed up in components/archive/ProductSlider.tsx:
      <ProductSlider slides={h.slider} />
      */}
      <CategoriesShowcase />
      {/* CapableIndustries hidden for now; uncomment when ready to use:
      <CapableIndustries slides={h.industries} />
      */}
      {/* Stats hidden and backed up in components/archive/Stats.tsx:
      <Stats c={h.stats} />
      */}
      <CurvedImageTicker />
      {/* Testimonials & Clients hidden and backed up in components/archive/:
      <Testimonials items={h.testimonials} />
      <ClientsTicker label={h.clients.label} names={h.clients.names} />
      */}
      <PreFooterCta
        eyebrow="Work With HARP"
        heading={c.nav.cta.heading}
        button={c.nav.cta.button}
        href="/contact?topic=general"
        secondaryCta={{ label: "Explore Products", href: "/capabilities" }}
      />
    </>
  );
}
