import { describe, expect, it } from "vitest";
import {
  GALLERY_CARD_ASPECT,
  GALLERY_STICKY_TOP_PX,
  MOBILE_GALLERY_CARD_ASPECT,
  buildGalleryFilterOptions,
  computeGalleryMetrics,
  computeIndexRowLayout,
  computeTrackScrollBounds,
  getGallerySlotCount,
  positiveMod,
  projectGallerySlot,
  scrollProgressForY,
  shortestCyclicTarget,
  wrappedDelta,
} from "@/components/sections/capabilities/verticalGalleryMath";

describe("Vertical Product Gallery Math", () => {
  it("tiles >=3 products into at least 12 cyclic slots while keeping filtered 1-2 item sets unique", () => {
    expect(getGallerySlotCount(4, 12)).toBe(12);
    expect(getGallerySlotCount(2, 12)).toBe(2);
    expect(getGallerySlotCount(1, 12)).toBe(1);
    expect(getGallerySlotCount(0, 12)).toBe(0);
    expect(getGallerySlotCount(7, 12)).toBe(14);
  });

  it("derives honest domain filter pills from HARP product tags or slot series", () => {
    const tagFilters = buildGalleryFilterOptions([
      { index: "01", tag: "Air and ground" },
      { index: "02", tag: "Surveillance, air and ground" },
      { index: "03", tag: "Air, ground and water" },
      { index: "04", tag: "Air and ground" },
    ]);
    expect(tagFilters.mode).toBe("tag");
    expect(tagFilters.options).toEqual([
      { id: "all", label: "All Systems", count: 4 },
      { id: "tag:Air and ground", label: "Air and ground", count: 2 },
      { id: "tag:Surveillance, air and ground", label: "Surveillance, air and ground", count: 1 },
      { id: "tag:Air, ground and water", label: "Air, ground and water", count: 1 },
    ]);

    const slotFilters = buildGalleryFilterOptions([
      { index: "01", tag: "" },
      { index: "02", tag: "TBD" },
      { index: "03", tag: "" },
    ]);
    expect(slotFilters.mode).toBe("slot");
    expect(slotFilters.options[0]?.label).toBe("All Systems");
  });

  it("wraps cyclic slot indices, shortest signed deltas, and cyclic click targets", () => {
    expect(positiveMod(-1, 4)).toBe(3);
    expect(positiveMod(13, 4)).toBe(1);
    expect(wrappedDelta(11, 0, 12)).toBe(-1);
    expect(wrappedDelta(1, 11, 12)).toBe(2);
    expect(shortestCyclicTarget(0, 3, 4)).toBe(-1);
    expect(shortestCyclicTarget(3, 0, 4)).toBe(4);
    expect(shortestCyclicTarget(4.1, 1, 4)).toBe(5);
  });

  it("computes collision-free metrics across mobile, tablet, and desktop", () => {
    const desktop = computeGalleryMetrics(1440, 720);
    expect(desktop.isMobile).toBe(false);
    expect(desktop.isTablet).toBe(false);
    expect(desktop.cardWidth / desktop.cardHeight).toBeCloseTo(GALLERY_CARD_ASPECT, 3);
    const desktopActiveLeft = desktop.galleryCenterX - desktop.cardWidth / 2;
    const desktopRightMargin = desktop.stageWidth - (desktop.galleryCenterX + desktop.cardWidth / 2);
    expect(desktop.leftColumnLeft + desktop.leftColumnMaxWidth).toBeLessThan(desktopActiveLeft);
    expect(desktop.leftColumnLeft).toBeCloseTo(desktopRightMargin, 1);

    const tablet = computeGalleryMetrics(834, 620);
    expect(tablet.isMobile).toBe(false);
    expect(tablet.isTablet).toBe(true);
    expect(tablet.leftColumnMaxWidth).toBeGreaterThanOrEqual(200);
    const tabletActiveLeft = tablet.galleryCenterX - tablet.cardWidth / 2;
    const tabletRightMargin = tablet.stageWidth - (tablet.galleryCenterX + tablet.cardWidth / 2);
    expect(tablet.leftColumnLeft + tablet.leftColumnMaxWidth).toBeLessThan(tabletActiveLeft);
    expect(tablet.leftColumnLeft).toBeCloseTo(tabletRightMargin, 1);
    expect(desktop.cardWidth).toBeGreaterThanOrEqual(660);
    expect(desktop.stackHeight).toBeGreaterThan(desktop.cardHeight);

    const mobile = computeGalleryMetrics(390, 360);
    expect(mobile.isMobile).toBe(true);
    expect(mobile.cardWidth / mobile.cardHeight).toBeCloseTo(MOBILE_GALLERY_CARD_ASPECT, 3);
    expect(mobile.galleryCenterX).toBeCloseTo(195, 1);
    expect(mobile.cardWidth).toBeLessThan(390);
  });

  it("interpolates left index row layout smoothly with fractional and wrapped positions", () => {
    const atZero = computeIndexRowLayout(4, 0, 320, 0.72);
    expect(atZero.rows).toHaveLength(4);
    expect(atZero.rows[0]!.scale).toBeCloseTo(1, 4);
    expect(atZero.rows[0]!.focusOpacity).toBe(1);
    expect(atZero.rows[1]!.scale).toBeCloseTo(0.72, 4);
    expect(atZero.rows[1]!.restOpacity).toBe(1);

    // Mid-transition between item 3 and wrapped item 0
    const midWrap = computeIndexRowLayout(4, 3.5, 320, 0.72);
    expect(midWrap.rows[3]!.weight).toBeGreaterThan(0.2);
    expect(midWrap.rows[0]!.weight).toBeCloseTo(midWrap.rows[3]!.weight, 3);

    // Large catalog adapts row heights to stay inside available height
    const large = computeIndexRowLayout(10, 0, 280, 0.72);
    expect(large.totalHeight).toBeLessThanOrEqual(290);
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
