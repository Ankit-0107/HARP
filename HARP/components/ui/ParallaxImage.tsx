"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Img } from "@/components/media/Img";
import { cn } from "@/lib/cn";

/** A20 — scroll-linked parallax image (About "Fixed Image"): the picture drifts ±12% inside a clipped frame. */
export function ParallaxImage({
  assetId,
  src,
  alt = "",
  className,
  imgClassName,
  tone = "dark",
  fit = "cover",
}: {
  assetId?: string;
  src?: string;
  alt?: string;
  className?: string;
  imgClassName?: string;
  tone?: "light" | "dark";
  fit?: "cover" | "contain";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], fit === "contain" ? ["-4%", "4%"] : ["-8%", "8%"]);
  const isLight = tone === "light";

  return (
    <div
      ref={ref}
      className={cn(
        "relative overflow-hidden rounded-sm",
        isLight ? "border border-black/10 bg-paper" : "bg-surface-2",
        className,
      )}
    >
      <motion.div
        style={{ y }}
        className={cn("absolute inset-x-0", fit === "contain" ? "-inset-y-[5%]" : "-inset-y-[10%]")}
      >
        <Img
          assetId={assetId}
          src={src}
          alt={alt}
          tone={tone}
          sizes="100vw"
          className={cn(fit === "contain" ? "object-contain p-6 md:p-12" : "object-cover", imgClassName)}
        />
      </motion.div>
    </div>
  );
}
