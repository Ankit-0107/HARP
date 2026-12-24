import { ImageResponse } from "next/og";
import { getContent } from "@/lib/content";

export const alt = "HARP Robotics";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Open Graph artwork for HARP Robotics. */
export default function OgImage() {
  const name = getContent().brand.wordmark;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#000", color: "#fff", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72 }}>
        <div style={{ width: 64, height: 8, background: "#c8fa00" }} />
        <div style={{ fontSize: 120, letterSpacing: -5, lineHeight: 0.95, fontWeight: 500 }}>{name}</div>
        <div style={{ fontSize: 28, opacity: 0.65 }}>Custom robots that fly, drive and float.</div>
      </div>
    ),
    size,
  );
}
