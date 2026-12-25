import { VerticalProductGallery } from "./VerticalProductGallery";
import type { Capability, SiteContent } from "@/content/types";

/**
 * Editorial Vertical Product Gallery section for /capabilities.
 * Transparent background so the obsidian stage and ambient light pools flow seamlessly behind all cards.
 */
export function HexProductShowcase({
  items,
  details,
}: {
  items: Capability[];
  details?: SiteContent["capabilityDetails"];
}) {
  return (
    <section
      aria-label="Products"
      className="relative bg-transparent pb-6 text-white md:pb-10"
    >
      <VerticalProductGallery items={items} details={details} />
    </section>
  );
}
