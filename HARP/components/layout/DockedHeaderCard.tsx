import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Top-docked white editorial header card framed on an obsidian `#0a0a0b` stage
 * with uniform `20px` left/right side gutters and subtle atmospheric washes.
 */
export function DockedHeaderCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="relative isolate overflow-x-clip bg-[#0a0a0b] pb-8 md:pb-12">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-24 -top-24 size-96 rounded-full bg-[#22242d]/55 blur-3xl" />
        <div className="absolute right-0 top-1/2 size-96 -translate-y-1/2 rounded-full bg-[#1a1c24]/65 blur-3xl" />
      </div>

      <div className="relative z-10 w-full px-[20px]">
        <section
          className={cn(
            "rounded-b-[28px] rounded-t-none bg-paper px-6 pb-8 pt-28 text-ink shadow-[0_28px_64px_-24px_rgba(0,0,0,0.8)] md:px-10 md:pb-12 md:pt-32 xl:px-12",
            className,
          )}
        >
          {children}
        </section>
      </div>
    </div>
  );
}
