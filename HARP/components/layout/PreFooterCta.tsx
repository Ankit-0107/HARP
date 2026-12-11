import Link from "next/link";
import { FramedPanel } from "@/components/ui/FramedPanel";
import { PixelButton } from "@/components/ui/PixelButton";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowUpRight } from "@/components/ui/Icons";

export function PreFooterCta({
  heading,
  button,
  href = "/contact",
  eyebrow,
  secondaryCta,
  interactive = true,
  inset = 7,
  bg = "bg-transparent",
}: {
  heading: string;
  button: string;
  href?: string;
  eyebrow?: string;
  secondaryCta?: { label: string; href: string };
  interactive?: boolean;
  inset?: number;
  bg?: string;
}) {
  return (
    <section className="container-x py-6 md:py-10">
      <FramedPanel
        inset={inset}
        bg={bg}
        interactive={interactive}
        className="grid min-h-[340px] place-items-center px-6 py-16 text-center md:min-h-[420px]"
      >
        <Reveal className="flex flex-col items-center gap-6">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 className="max-w-[20ch] text-balance text-[clamp(1.75rem,3vw,2.5rem)] font-light tracking-[-0.04em]">{heading}</h2>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <PixelButton href={href}>{button}</PixelButton>
            {secondaryCta && (
              <Link
                href={secondaryCta.href}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-black/20 px-6 font-mono text-[12px] uppercase tracking-[0.04em] text-ink transition-colors hover:border-black hover:bg-surface"
              >
                {secondaryCta.label}
                <ArrowUpRight className="size-4" />
              </Link>
            )}
          </div>
        </Reveal>
      </FramedPanel>
    </section>
  );
}
