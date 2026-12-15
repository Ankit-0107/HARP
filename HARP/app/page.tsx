import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { BootCurtain } from "@/components/layout/BootCurtain";
import { PreFooterCta } from "@/components/layout/PreFooterCta";
import { Hero } from "@/components/sections/home/Hero";
import { AboutIntro } from "@/components/sections/home/AboutIntro";
import { ProductSlider } from "@/components/sections/home/ProductSlider";
// CapableIndustries, NewsroomExpandCards (Categories/Explore), Testimonials, and ClientsTicker
// are archived in components/archive/; uncomment when ready to restore:
// import { CapableIndustries } from "@/components/sections/home/CapableIndustries";
// import { NewsroomExpandCards } from "@/components/archive/NewsroomExpandCards";
// import { Testimonials } from "@/components/archive/Testimonials";
// import { ClientsTicker } from "@/components/archive/ClientsTicker";
import { Stats } from "@/components/sections/home/Stats";

export const metadata = pageMetadata("home", "/");

export default function HomePage() {
  const c = getContent();
  const h = c.home;
  return (
    <>
      <BootCurtain />
      <Hero c={h.hero} />
      <AboutIntro c={h.about} />
      <ProductSlider slides={h.slider} />
      {/* Categories / Explore hidden and backed up in components/archive/NewsroomExpandCards.tsx:
      <NewsroomExpandCards eyebrow="Explore" title="Categories" entries={c.newsroom.entries} />
      */}
      {/* CapableIndustries hidden for now; uncomment when ready to use:
      <CapableIndustries slides={h.industries} />
      */}
      <Stats c={h.stats} />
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
