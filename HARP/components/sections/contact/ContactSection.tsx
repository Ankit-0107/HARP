import { Suspense } from "react";
import type { SiteContent } from "@/content/types";
import { ArrowRight, ArrowUpRight } from "@/components/ui/Icons";
import { EmailLink, HoverLink } from "@/components/ui/HoverLink";
import { DrawLine, Reveal } from "@/components/ui/Reveal";
import { SplitText } from "@/components/ui/SplitText";
import { ContactGrid } from "@/components/sections/contact/ContactGrid";
import type { ProductPreviewItem } from "@/components/sections/contact/ContactForm";
import { cn } from "@/lib/cn";

interface ContactSectionProps {
  content: SiteContent["contact"];
  products: ProductPreviewItem[];
  headingLevel?: "h1" | "h2";
  id?: string;
  className?: string;
}

export function ContactSection({
  content: k,
  products,
  headingLevel = "h1",
  id = "contact-title",
  className,
}: ContactSectionProps) {
  const isPageHero = headingLevel === "h1";

  const channelsSlot = (
    <ul>
      {k.channels.map((ch) => (
        <li key={ch.label}>
          <DrawLine className="text-black/15" />
          <div className="flex items-center justify-between py-6">
            <div>
              <p className="mb-2 font-mono text-[11px] uppercase text-mute">{ch.label}</p>
              <EmailLink email={ch.email} className="text-[17px] font-medium" />
            </div>
            <ArrowRight className="size-5 text-soft" />
          </div>
        </li>
      ))}
      <li>
        <DrawLine className="text-black/15" />
        <div className="py-6">
          <p className="mb-2 font-mono text-[11px] uppercase text-mute">{k.hq.label}</p>
          <address className="text-[17px] font-medium not-italic leading-[1.3]">
            {k.hq.lines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </address>
        </div>
      </li>
      {k.phones && k.phones.length > 0 && (
        <li>
          <DrawLine className="text-black/15" />
          <div className="flex items-start justify-between gap-4 py-6">
            <div>
              <p className="mb-2 font-mono text-[11px] uppercase text-mute">{k.phones[0]!.label}</p>
              <div className="flex flex-col items-start gap-1">
                {k.phones.map((ph) => (
                  <HoverLink
                    key={ph.href}
                    href={ph.href}
                    external
                    className="inline-flex min-h-[44px] items-center text-[17px] font-medium tabular-nums"
                  >
                    {ph.display}
                  </HoverLink>
                ))}
              </div>
            </div>
            <ArrowUpRight className="mt-1 size-5 shrink-0 text-soft" aria-hidden />
          </div>
        </li>
      )}
    </ul>
  );

  return (
    <div className={className}>
      <section
        className={cn(
          "container-x pb-10 md:pb-16",
          isPageHero ? "pt-28" : "pt-16 md:pt-24",
        )}
        aria-labelledby={id}
      >
        <p className="eyebrow mb-4">{k.eyebrow}</p>
        <div className="grid gap-8 md:grid-cols-2">
          {isPageHero ? (
            <h1 id={id} className="h-display text-[clamp(3rem,8vw,8rem)] font-light">
              <SplitText text={k.title} trigger="mount" delay={0.2} />
            </h1>
          ) : (
            <h2 id={id} className="h-section text-[clamp(2.5rem,4.6vw,4.5rem)]">
              <SplitText text={k.title} by="words" />
            </h2>
          )}
          {k.body && (
            <Reveal delay={isPageHero ? 0.5 : 0.15}>
              <p className="max-w-[34ch] text-[19px] leading-[1.3] md:mt-6">{k.body}</p>
            </Reveal>
          )}
        </div>
      </section>

      <section className="container-x pb-16 md:pb-24">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-sm bg-surface-2" />}>
          <ContactGrid
            channelsSlot={channelsSlot}
            formTitle={k.form.title}
            formLabels={k.form}
            defaultImage={k.image}
            products={products}
          />
        </Suspense>
      </section>
    </div>
  );
}
