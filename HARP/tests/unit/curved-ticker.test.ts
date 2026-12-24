import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  computeCardStrips,
  computeTickerMetrics,
  computeVisibleCards,
  decayVelocity,
  getActiveCardIndex,
  positiveMod,
  projectCylinderPoint,
  wrappedRingDelta,
} from "@/components/sections/home/curvedTickerMath";
import { HARP_TICKER_ITEMS } from "@/components/sections/home/curvedTickerData";

const PUBLIC_ROOT = path.resolve(import.meta.dirname, "../../public");

describe("Curved 3D Image Ticker Math", () => {
  it("wraps infinite ring deltas and computes active index cleanly", () => {
    expect(positiveMod(-1, 8)).toBe(7);
    expect(positiveMod(9.25, 8)).toBeCloseTo(1.25, 4);
    expect(wrappedRingDelta(7, 0, 8)).toBe(-1);
    expect(wrappedRingDelta(0, 7, 8)).toBe(1);
    expect(getActiveCardIndex(-0.2, 8)).toBe(0);
    expect(getActiveCardIndex(7.7, 8)).toBe(0);
    expect(getActiveCardIndex(2.4, 8)).toBe(2);
  });

  it("projects center card largest and bows flanking cards back along the cylinder", () => {
    const metrics = computeTickerMetrics(1440, 560);
    const center = projectCylinderPoint(0, metrics);
    const side = projectCylinderPoint(metrics.angleStepRad, metrics);

    expect(center.z).toBeCloseTo(0, 5);
    expect(center.scale).toBeCloseTo(1, 5);
    expect(side.z).toBeGreaterThan(0);
    expect(side.scale).toBeLessThan(1);
    expect(metrics.cardWidth / metrics.cardHeight).toBeCloseTo(4 / 5, 4);
    expect(Math.abs(side.x)).toBeGreaterThan(metrics.cardWidth * 0.5);
  });

  it("sorts visible cards back-to-front with zero shading on centered hero card", () => {
    const metrics = computeTickerMetrics(1440, 560);
    const visible = computeVisibleCards(8, 0, metrics);
    expect(visible.length).toBeGreaterThanOrEqual(3);
    expect(visible[visible.length - 1]?.itemIndex).toBe(0);
    expect(visible[visible.length - 1]?.shadeOpacity).toBe(0);
    for (let i = 1; i < visible.length; i++) {
      expect(visible[i]!.depthZ).toBeLessThanOrEqual(visible[i - 1]!.depthZ);
    }
  });

  it("generates monotonic perspective strips and decays velocity smoothly", () => {
    const metrics = computeTickerMetrics(1440, 560);
    const strips = computeCardStrips(0, metrics, 14);
    expect(strips).toHaveLength(14);
    for (let i = 1; i < strips.length; i++) {
      expect(strips[i]!.sx0).toBeGreaterThanOrEqual(strips[i - 1]!.sx0);
    }
    expect(decayVelocity(1.5, 0.25)).toBeLessThan(1.5);
    expect(decayVelocity(0.001, 0.1)).toBe(0);
  });

  it("keeps every HARP gallery item pointing to a real local asset", () => {
    expect(HARP_TICKER_ITEMS).toHaveLength(8);
    for (const item of HARP_TICKER_ITEMS) {
      const fullPath = path.join(PUBLIC_ROOT, item.src.replace(/^\//, ""));
      expect(fs.existsSync(fullPath)).toBe(true);
    }
  });
});
