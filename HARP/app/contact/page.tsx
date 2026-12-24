import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { ContactSection } from "@/components/sections/contact/ContactSection";

export const metadata = pageMetadata("contact", "/contact");

export default function ContactPage() {
  const c = getContent();
  return (
    <ContactSection
      content={c.contact}
      products={c.capabilities.items}
      headingLevel="h1"
    />
  );
}
