import { VerticalProductGallery } from "./VerticalProductGallery";
import type { Capability, SiteContent } from "@/content/types";

/**
 * Editorial Vertical Product Gallery section for /capabilities.
 * Borderless layout blending seamlessly between page sections on light paper.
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
      className="relative bg-paper pb-6 text-ink md:pb-10"
    >
      <VerticalProductGallery items={items} details={details} />
    </section>
  );
}
