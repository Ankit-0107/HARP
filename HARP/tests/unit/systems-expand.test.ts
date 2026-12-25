import { describe, expect, it } from "vitest";
import {
  getSystemJumpProgress,
  getSystemScrollState,
} from "@/components/sections/capabilities/systemsExpandMath";
import { getContent } from "@/lib/content";

describe("SystemsExpandCards scroll progress math", () => {
  it("maps scroll progress evenly across 4 product system cards", () => {
    expect(getSystemScrollState(0, 4)).toEqual({ activeIndex: 0, segmentProgress: 0 });
    expect(getSystemScrollState(0.125, 4).activeIndex).toBe(0);
    expect(getSystemScrollState(0.125, 4).segmentProgress).toBeCloseTo(0.5, 4);
    expect(getSystemScrollState(0.375, 4).activeIndex).toBe(1);
    expect(getSystemScrollState(0.625, 4).activeIndex).toBe(2);
    expect(getSystemScrollState(0.875, 4).activeIndex).toBe(3);
    expect(getSystemScrollState(1, 4)).toEqual({ activeIndex: 3, segmentProgress: 1 });
  });

  it("clamps out-of-range progress cleanly", () => {
    expect(getSystemScrollState(-0.4, 4)).toEqual({ activeIndex: 0, segmentProgress: 0 });
    expect(getSystemScrollState(1.8, 4)).toEqual({ activeIndex: 3, segmentProgress: 1 });
    expect(getSystemScrollState(Number.NaN, 4)).toEqual({ activeIndex: 0, segmentProgress: 0 });
  });

  it("computes jump progress landing inside the clicked card slice", () => {
    for (let i = 0; i < 4; i++) {
      const p = getSystemJumpProgress(i, 4);
      expect(getSystemScrollState(p, 4).activeIndex).toBe(i);
    }
  });

  it("has 4 core system entries on every published HARP product", () => {
    const details = getContent().capabilityDetails;
    const published = Object.values(details).filter((d) => d.status === "published");
    expect(published.length).toBe(4);
    for (const d of published) {
      expect(d.systems).toHaveLength(4);
    }
  });
});
