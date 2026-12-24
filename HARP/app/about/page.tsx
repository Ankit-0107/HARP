import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { AboutHeader } from "@/components/sections/about/AboutHeader";
import { Timeline } from "@/components/sections/about/Timeline";
import { Leadership } from "@/components/sections/about/Leadership";
// Locations hidden for now; uncomment when ready to use:
// import { Locations } from "@/components/sections/about/Locations";
import { ContactSection } from "@/components/sections/contact/ContactSection";

export const metadata = pageMetadata("about", "/about");

export default function AboutPage() {
  const c = getContent();
  return (
    <>
      <AboutHeader c={c.about.header} />
      <Timeline c={c.about.timeline} />
      <Leadership c={c.about.leadership} />
      {/* Locations hidden for now; uncomment when ready to use:
      <Locations eyebrow={c.about.locations.eyebrow} locations={c.about.locations.locations} />
      */}
      <ContactSection
        content={c.contact}
        products={c.capabilities.items}
        headingLevel="h2"
        id="about-contact-title"
        className="border-t border-black/10"
      />
    </>
  );
}
