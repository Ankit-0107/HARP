"use client";
import { Img } from "@/components/media/Img";
import type { Capability } from "@/content/types";
import { resolveMedia } from "@/lib/assets";
import { cn } from "@/lib/utils";

const PLATE_THEMES = [
  {
    bg: "radial-gradient(circle at 62% 38%, rgba(200, 250, 0, 0.14), transparent 60%), linear-gradient(155deg, #161816 0%, #090a09 100%)",
    motif: "reticle",
  },
  {
    bg: "radial-gradient(circle at 38% 36%, rgba(145, 195, 255, 0.14), transparent 60%), linear-gradient(155deg, #15181e 0%, #090a0d 100%)",
    motif: "aperture",
  },
  {
    bg: "radial-gradient(circle at 60% 62%, rgba(200, 250, 0, 0.18), transparent 62%), linear-gradient(155deg, #191a15 0%, #0a0b09 100%)",
    motif: "axis",
  },
  {
    bg: "radial-gradient(circle at 40% 58%, rgba(255, 200, 125, 0.13), transparent 60%), linear-gradient(155deg, #191615 0%, #0a0909 100%)",
    motif: "grid",
  },
] as const;

export type GalleryPlateViewMode = "plate" | "schematic" | "envelope";

/**
 * Shared architectural media plate used across the product gallery, mobile cards, and Quick-View tabs.
 * Renders real hardware photography/CAD renders when available in item.src/assets, with tone-aware
 * registration marks and high-contrast overlay badges on both light CAD renders and darkroom frames.
 */
export function GalleryPlate({
  item,
  index,
  sizes,
  viewMode = "plate",
  compactBadge = false,
  showCaptionOverlay = false,
}: {
  item: Capability;
  index: number;
  sizes: string;
  viewMode?: GalleryPlateViewMode;
  compactBadge?: boolean;
  showCaptionOverlay?: boolean;
}) {
  const resolved = resolveMedia(item.assetId);
  const directSrc = item.src ?? resolved.src;
  const hasRealMedia = Boolean(directSrc) && viewMode === "plate";
  const isLightRender = hasRealMedia && item.mediaTone === "light";
  const isContained = item.mediaFit === "contain";
  const theme = PLATE_THEMES[index % PLATE_THEMES.length]!;
  const hasVerifiedTag = Boolean(item.tag && item.tag !== "TBD");
  const codeLabel = hasVerifiedTag ? item.tag : `SYS-${String(index + 1).padStart(2, "0")}`;

  return (
    <div
      className={cn(
        "relative size-full overflow-hidden",
        isLightRender ? "bg-paper" : "bg-[#101110]",
      )}
    >
      {hasRealMedia ? (
        <Img
          src={item.src}
          assetId={item.assetId}
          alt={item.title}
          tone={isLightRender ? "light" : "dark"}
          sizes={sizes}
          className={isContained ? "object-contain p-5 md:p-8" : "object-cover"}
        />
      ) : (
        <div
          aria-hidden
          className="absolute inset-0"
          style={{ backgroundImage: theme.bg }}
        >
          {/* Precision architectural grid lines matching industrial robotics photography feel */}
          <div
            className="absolute inset-0 opacity-[0.16]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)",
              backgroundSize: "56px 56px",
            }}
          />

          {/* Bespoke schematic SVG geometry per platform / view mode */}
          <svg
            viewBox="0 0 600 300"
            className="absolute inset-0 size-full text-white/20"
            fill="none"
          >
            {viewMode === "envelope" ? (
              <>
                <rect x="130" y="42" width="340" height="216" stroke="currentColor" strokeWidth="1" strokeDasharray="5 4" />
                <circle cx="300" cy="150" r="96" stroke="#c8fa00" strokeOpacity="0.45" strokeWidth="1.2" />
                <line x1="90" y1="150" x2="510" y2="150" stroke="currentColor" strokeWidth="1" />
                <line x1="300" y1="22" x2="300" y2="278" stroke="currentColor" strokeWidth="1" />
                <rect x="268" y="128" width="64" height="44" rx="3" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1" />
              </>
            ) : (
              <>
                {theme.motif === "reticle" && (
                  <>
                    <circle cx="380" cy="145" r="96" stroke="currentColor" strokeWidth="1" />
                    <circle cx="380" cy="145" r="56" stroke="#c8fa00" strokeOpacity="0.45" strokeWidth="1.1" />
                    <line x1="250" y1="145" x2="510" y2="145" stroke="currentColor" strokeWidth="1" />
                    <line x1="380" y1="30" x2="380" y2="260" stroke="currentColor" strokeWidth="1" />
                  </>
                )}
                {theme.motif === "aperture" && (
                  <>
                    <rect x="240" y="55" width="220" height="190" rx="8" stroke="currentColor" strokeWidth="1" />
                    <rect x="275" y="85" width="150" height="130" rx="6" stroke="#91c3ff" strokeOpacity="0.45" strokeWidth="1.1" />
                    <line x1="240" y1="150" x2="460" y2="150" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
                  </>
                )}
                {theme.motif === "axis" && (
                  <>
                    <path d="M160 220 L340 80 L480 200" stroke="#c8fa00" strokeOpacity="0.48" strokeWidth="1.25" />
                    <circle cx="340" cy="80" r="36" stroke="currentColor" strokeWidth="1" />
                    <circle cx="480" cy="200" r="24" stroke="currentColor" strokeWidth="1" />
                  </>
                )}
                {theme.motif === "grid" && (
                  <>
                    <polygon points="360,48 452,150 360,252 268,150" stroke="currentColor" strokeWidth="1" />
                    <circle cx="360" cy="150" r="68" stroke="rgba(255,200,125,0.45)" strokeWidth="1.1" />
                  </>
                )}
                {viewMode === "schematic" && (
                  <g stroke="#c8fa00" strokeOpacity="0.42" strokeWidth="1">
                    <line x1="110" y1="68" x2="110" y2="232" />
                    <line x1="104" y1="68" x2="116" y2="68" />
                    <line x1="104" y1="232" x2="116" y2="232" />
                    <circle cx="300" cy="150" r="8" />
                  </g>
                )}
              </>
            )}
          </svg>
        </div>
      )}

      {/* Chamfered registration frame + corner ticks (adapts contrast for light CAD renders vs dark photos) */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-3 border",
          isLightRender ? "border-black/[0.06]" : "border-white/[0.08]",
        )}
      >
        <span
          className={cn(
            "absolute -left-px -top-px size-2 border-l border-t",
            isLightRender ? "border-black/25" : "border-white/30",
          )}
        />
        <span
          className={cn(
            "absolute -right-px -top-px size-2 border-r border-t",
            isLightRender ? "border-black/25" : "border-white/30",
          )}
        />
        <span
          className={cn(
            "absolute -bottom-px -left-px size-2 border-b border-l",
            isLightRender ? "border-black/25" : "border-white/30",
          )}
        />
        <span
          className={cn(
            "absolute -bottom-px -right-px size-2 border-b border-r",
            isLightRender ? "border-black/25" : "border-white/30",
          )}
        />
      </div>

      {/* Subtle gradient vignette anchoring light copy cleanly on dark media */}
      {!isLightRender && (
        <div
          aria-hidden
          className={
            showCaptionOverlay
              ? "pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
              : "pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
          }
        />
      )}

      {compactBadge && !showCaptionOverlay && (
        <div
          className={cn(
            "pointer-events-none absolute bottom-3 left-3 z-10 inline-flex items-center gap-2 rounded-full border px-3 py-1 backdrop-blur-md",
            isLightRender
              ? "border-black/15 bg-paper/90 text-ink shadow-xs"
              : "border-white/15 bg-black/75 text-white",
          )}
        >
          <span className="size-1.5 rounded-full bg-accent ring-1 ring-ink/25" aria-hidden />
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] tabular-nums">
            {item.index} · {codeLabel}
          </span>
        </div>
      )}

      {showCaptionOverlay && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-5 text-white md:p-7">
          <div>
            <span className="block font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
              [{item.index}]
            </span>
            <p className="mt-1 text-[clamp(1.15rem,2vw,1.65rem)] font-medium leading-[1.15] tracking-[-0.03em] text-white">
              {item.title}
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-white/25 bg-black/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-white backdrop-blur-sm">
            {codeLabel}
          </span>
        </div>
      )}
    </div>
  );
}
