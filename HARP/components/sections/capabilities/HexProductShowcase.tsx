import { VerticalProductGallery } from "./VerticalProductGallery";
import type { Capability } from "@/content/types";

/**
 * Editorial Vertical Product Gallery section for /capabilities.
 * Keeps the showcase minimal and uncluttered ahead of the PreFooterCta.
 */
export function HexProductShowcase({ items }: { items: Capability[] }) {
  return (
    <section
      aria-label="Products"
      className="relative bg-paper pb-6 text-ink md:pb-10"
    >
      <VerticalProductGallery items={items} />
    </section>
  );
}
