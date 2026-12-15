"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Img } from "@/components/media/Img";

function Word({ w, i, n, p }: { w: string; i: number; n: number; p: MotionValue<number> }) {
  const opacity = useTransform(p, [(i / n) * 0.8, (i / n) * 0.8 + 0.08], [0.18, 1]);
  return <motion.span style={{ opacity }} className="inline-block">{w}&nbsp;</motion.span>;
}

function Float({
  id,
  src,
  alt = "",
  from,
  to,
  className,
  p,
}: {
  id: string;
  src?: string;
  alt?: string;
  from: number;
  to: number;
  className: string;
  p: MotionValue<number>;
}) {
  const y = useTransform(p, [0, 1], [from, to]);
  return (
    <motion.div style={{ y }} className={className}>
      <div className="relative size-full overflow-hidden rounded-sm bg-surface-2">
        <Img assetId={id} src={src} alt={alt} sizes="30vw" />
      </div>
    </motion.div>
  );
}

/** A18/A20 — sticky scroll stage: the statement lights up word by word while photos drift at different speeds. */
export function ScrollStatement({
  text,
  gallery,
}: {
  text: string;
  gallery?: { src: string; alt: string }[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const words = text.split(" ");
  return (
    <div ref={ref} className="relative h-[220svh]" aria-label={text} role="group">
      <div aria-hidden className="sticky top-0 grid h-svh place-items-center overflow-hidden">
        <p className="container-x relative z-10 max-w-[820px] text-balance text-center text-[clamp(1.6rem,3.4vw,3rem)] font-light leading-[1.15] tracking-[-0.04em]">
          {words.map((w, i) => <Word key={i} w={w} i={i} n={words.length} p={p} />)}
        </p>
        <Float
          id="careers-hero"
          src={gallery?.[0]?.src}
          alt={gallery?.[0]?.alt}
          from={140}
          to={-220}
          p={p}
          className="absolute left-[3%] top-[12%] hidden h-[28svh] w-[20vw] opacity-85 md:block"
        />
        <Float
          id="careers-team-photo-1"
          src={gallery?.[1]?.src}
          alt={gallery?.[1]?.alt}
          from={280}
          to={-160}
          p={p}
          className="absolute right-[3%] top-[14%] h-[20svh] w-[38vw] opacity-25 md:h-[28svh] md:w-[20vw] md:opacity-85"
        />
        <Float
          id="careers-team-photo-2"
          src={gallery?.[2]?.src}
          alt={gallery?.[2]?.alt}
          from={360}
          to={-240}
          p={p}
          className="absolute bottom-[8%] left-[6%] h-[18svh] w-[42vw] opacity-25 md:left-[10%] md:h-[26svh] md:w-[19vw] md:opacity-85"
        />
      </div>
    </div>
  );
}
