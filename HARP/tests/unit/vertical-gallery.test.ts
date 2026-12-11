import { describe, expect, it } from "vitest";
import {
  GALLERY_CARD_ASPECT,
  GALLERY_STICKY_TOP_PX,
  computeGalleryMetrics,
  computeTrackScrollBounds,
  getGallerySlotCount,
  positiveMod,
  projectGallerySlot,
  scrollProgressForY,
  wrappedDelta,
} from "@/components/sections/capabilities/verticalGalleryMath";

describe("Vertical Product Gallery Math", () => {
  it("tiles 4 products into at least 12 cyclic vertical slots", () => {
    expect(getGallerySlotCount(4, 12)).toBe(12);
    expect(getGallerySlotCount(0, 12)).toBe(0);
    expect(getGallerySlotCount(7, 12)).toBe(14);
  });

  it("wraps cyclic slot indices and shortest signed deltas seamlessly", () => {
    expect(positiveMod(-1, 4)).toBe(3);
    expect(positiveMod(13, 4)).toBe(1);
    expect(wrappedDelta(11, 0, 12)).toBe(-1);
    expect(wrappedDelta(1, 11, 12)).toBe(2);
  });

  it("computes asymmetric 2-column metrics without left-title vs card collision", () => {
    const m = computeGalleryMetrics(1440, 720);
    expect(m.cardWidth / m.cardHeight).toBeCloseTo(GALLERY_CARD_ASPECT, 3);
    const activeLeftEdge = m.galleryCenterX - m.cardWidth / 2;
    expect(m.leftColumnLeft + m.leftColumnMaxWidth).toBeLessThan(activeLeftEdge);
  });

  it("unclips active center card cleanly while clipping & offsetting inactive neighbors", () => {
    const m = computeGalleryMetrics(1200, 680);
    const active = projectGallerySlot(0, 0, 12, 4, m, false);
    const next1 = projectGallerySlot(1, 0, 12, 4, m, false);
    const prev1 = projectGallerySlot(11, 0, 12, 4, m, false);
    const nextReduced = projectGallerySlot(1, 0, 12, 4, m, true);

    expect(active.clipPath).toBe("inset(0.00px 0.00px)");
    expect(active.mediaScale).toBeCloseTo(1, 4);
    expect(active.mediaShiftY).toBe(0);
    expect(active.leftNumeralOpacity).toBe(1);
    expect(active.rightNumeralOpacity).toBe(0);

    expect(next1.clipPath).not.toBe("inset(0.00px 0.00px)");
    expect(next1.mediaScale).toBeCloseTo(1.09, 2);
    expect(next1.cardY).toBeGreaterThan(0);
    expect(prev1.cardY).toBeLessThan(0);
    expect(next1.rightNumeralOpacity).toBe(1);
    expect(next1.leftNumeralOpacity).toBe(0);

    expect(nextReduced.mediaScale).toBe(1);
    expect(nextReduced.mediaShiftY).toBe(0);
    expect(active.zIndex).toBeLessThan(50);
    expect(next1.zIndex).toBeLessThan(50);
  });

  it("computes single-scroll sticky runway bounds and normalized progress without navbar overlap", () => {
    const bounds = computeTrackScrollBounds(264, 1828, 900, GALLERY_STICKY_TOP_PX);
    expect(bounds.startY).toBe(172);
    expect(bounds.endY).toBe(1192);
    expect(bounds.range).toBe(1020);

    expect(scrollProgressForY(0, bounds.startY, bounds.range)).toBe(0);
    expect(scrollProgressForY(172, bounds.startY, bounds.range)).toBe(0);
    expect(scrollProgressForY(512, bounds.startY, bounds.range)).toBeCloseTo(1 / 3, 5);
    expect(scrollProgressForY(1192, bounds.startY, bounds.range)).toBe(1);
    expect(scrollProgressForY(2000, bounds.startY, bounds.range)).toBe(1);
  });
});
