"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface CategoryTab {
  slug: string;
  href: string;
  label: string;
}

export function WorkshopCategoryTabs({ tabs }: { tabs: CategoryTab[] }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();

  return (
    <nav aria-label="Workshops categories" className="mt-10 flex flex-wrap gap-2">
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.slug}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative inline-flex items-center rounded-full border px-4 py-2 font-mono text-[12px] uppercase outline-none transition-[border-color,color,transform,scale,opacity] duration-[150ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:active:opacity-80 motion-reduce:duration-[120ms]",
              active
                ? "border-transparent text-white"
                : "border-black/15 text-ink [@media(hover:hover)]:hover:border-black"
            )}
          >
            {active && (
              <motion.span
                layoutId={reduce ? undefined : "workshop-category-pill"}
                aria-hidden
                className="absolute inset-0 rounded-full bg-ink"
                initial={reduce ? { opacity: 0 } : false}
                animate={{ opacity: 1 }}
                transition={{ duration: reduce ? 0.12 : 0.22, ease }}
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
