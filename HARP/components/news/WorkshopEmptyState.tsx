"use client";
import { motion, useReducedMotion } from "motion/react";
import { PixelButton } from "@/components/ui/PixelButton";
import { ease } from "@/lib/motion";

export function WorkshopEmptyState({ label }: { label: string }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(10px) scale(0.985)" }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, transform: "translateY(0px) scale(1)" }}
      transition={reduce ? { duration: 0.16 } : { duration: 0.28, ease }}
      className="rounded-sm border border-black/10 bg-surface p-8 md:p-12"
    >
      <p className="text-[18px] font-medium tracking-[-0.02em]">
        No workshops currently listed under {label}.
      </p>
      <p className="mt-2 max-w-[48ch] text-[15px] text-soft">
        Join our upcoming session waitlist or request a dedicated robotics training program for your team.
      </p>
      <div className="mt-6">
        <PixelButton href="/contact?topic=workshop" variant="dark">
          Request Session Updates
        </PixelButton>
      </div>
    </motion.div>
  );
}
