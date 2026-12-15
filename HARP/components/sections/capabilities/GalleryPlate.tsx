"use client";
import { Img } from "@/components/media/Img";
import type { Capability } from "@/content/types";
import { resolveMedia } from "@/lib/assets";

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

/**
 * Shared architectural media plate used inside both the desktop vertical gallery track,
 * responsive mobile showcase cards, and lightbox detail preview.
 * Renders real product imagery via <Img> when wired in harp-images.json, or a stark
 * technical darkroom specimen plate with geometric schematic lines while media is TBD.
 */
export function GalleryPlate({
  item,
  index,
  sizes,
  showCaptionOverlay = false,
}: {
  item: Capability;
  index: number;
  sizes: string;
  showCaptionOverlay?: boolean;
}) {
  const resolved = resolveMedia(item.assetId);
  const directSrc = item.src ?? resolved.src;
  const hasRealMedia = Boolean(directSrc);
  const isLightRender = hasRealMedia && item.mediaTone === "light";
  const isContained = item.mediaFit === "contain";
  const theme = PLATE_THEMES[index % PLATE_THEMES.length]!;

  return (
    <div
      className={
        isLightRender
          ? "relative size-full overflow-hidden bg-paper"
          : "relative size-full overflow-hidden bg-[#101110]"
      }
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
            className="absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.18) 1px, transparent 1px)",
              backgroundSize: "56px 56px",
            }}
          />

          {/* Subtle bespoke SVG specimen geometry per product slot */}
          <svg
            viewBox="0 0 600 300"
            className="absolute inset-0 size-full text-white/15"
            fill="none"
          >
            {theme.motif === "reticle" && (
              <>
                <circle cx="380" cy="145" r="96" stroke="currentColor" strokeWidth="1" />
                <circle cx="380" cy="145" r="56" stroke="#c8fa00" strokeOpacity="0.35" strokeWidth="1" />
                <line x1="250" y1="145" x2="510" y2="145" stroke="currentColor" strokeWidth="1" />
                <line x1="380" y1="30" x2="380" y2="260" stroke="currentColor" strokeWidth="1" />
              </>
            )}
            {theme.motif === "aperture" && (
              <>
                <rect x="240" y="55" width="220" height="190" rx="8" stroke="currentColor" strokeWidth="1" />
                <rect x="275" y="85" width="150" height="130" rx="6" stroke="#91c3ff" strokeOpacity="0.35" strokeWidth="1" />
                <line x1="240" y1="150" x2="460" y2="150" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
              </>
            )}
            {theme.motif === "axis" && (
              <>
                <path d="M160 220 L340 80 L480 200" stroke="#c8fa00" strokeOpacity="0.38" strokeWidth="1.2" />
                <circle cx="340" cy="80" r="36" stroke="currentColor" strokeWidth="1" />
                <circle cx="480" cy="200" r="24" stroke="currentColor" strokeWidth="1" />
              </>
            )}
            {theme.motif === "grid" && (
              <>
                <polygon points="360,48 452,150 360,252 268,150" stroke="currentColor" strokeWidth="1" />
                <circle cx="360" cy="150" r="68" stroke="rgba(255,200,125,0.35)" strokeWidth="1" />
              </>
            )}
          </svg>
        </div>
      )}

      {/* Subtle gradient vignette anchoring light copy cleanly */}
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
          {item.tag && item.tag !== "TBD" ? (
            <span className="shrink-0 rounded-full border border-white/25 bg-black/50 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-white/85 backdrop-blur-sm">
              {item.tag}
            </span>
          ) : (
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.06em] text-white/55">
              SYS-{String(index + 1).padStart(2, "0")}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
