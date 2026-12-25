import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  COMPASS_STEP_DEG,
  buildArcPath,
  buildTickPath,
  computeCompassGeometry,
  computeDegreeMarkers,
  computeOrbitNumeralPose,
  getCompassActiveIndex,
  getStepProgress,
} from "@/components/sections/workshops/workshopCompassMath";
import { WORKSHOP_COMPASS_STEPS } from "@/components/sections/workshops/workshopCompassData";

const PUBLIC_ROOT = path.resolve(import.meta.dirname, "../../public");

describe("WorkshopCompass Polar Geometry Math", () => {
  it("matches desktop and mobile reticle apex coordinates cleanly", () => {
    const desktop = computeCompassGeometry(1440, 900);
    expect(desktop.isMobile).toBe(false);
    expect(desktop.radius).toBeCloseTo(702, 1);
    expect(desktop.apexX).toBeCloseTo(432, 1);
    expect(desktop.cx).toBeCloseTo(desktop.apexX - desktop.radius, 3);

    const mobile = computeCompassGeometry(390, 844);
    expect(mobile.isMobile).toBe(true);
    expect(mobile.apexX).toBeCloseTo(39, 1);
    expect(mobile.cy).toBeCloseTo(422, 1);
  });

  it("maps scroll progress cleanly across the 3 workshop tracks", () => {
    expect(getCompassActiveIndex(0, 3)).toBe(0);
    expect(getCompassActiveIndex(0.24, 3)).toBe(0);
    expect(getCompassActiveIndex(0.5, 3)).toBe(1);
    expect(getCompassActiveIndex(0.76, 3)).toBe(2);
    expect(getCompassActiveIndex(1, 3)).toBe(2);
    expect(getStepProgress(1, 3)).toBe(0.5);
  });

  it("fades orbiting numerals out near apex and generates valid compound SVG paths", () => {
    const geom = computeCompassGeometry(1440, 900);
    const atApex = computeOrbitNumeralPose(0, 0, geom);
    const nextStep = computeOrbitNumeralPose(1, 0, geom);
    expect(atApex.opacity).toBe(0);
    expect(nextStep.visible).toBe(true);
    expect(nextStep.opacity).toBeGreaterThan(0.4);
    expect(nextStep.tiltDeg).toBeCloseTo(COMPASS_STEP_DEG * 0.5, 2);

    const ticks = buildTickPath(geom.cx, geom.cy, geom.radius, 0, COMPASS_STEP_DEG);
    expect(ticks.startsWith("M")).toBe(true);
    expect(buildArcPath(geom.cx, geom.cy, geom.radius, 0, COMPASS_STEP_DEG)).toContain("A");
    expect(buildArcPath(geom.cx, geom.cy, geom.radius, 0, 0)).toBe("");

    const markers = computeDegreeMarkers(geom, [25, 50, 75]);
    expect(markers.map((m) => m.label)).toEqual(["25°", "50°", "75°"]);
  });

  it("contains College, School, and Professional workshop tracks with valid local assets", () => {
    expect(WORKSHOP_COMPASS_STEPS.map((s) => s.title)).toEqual([
      "College",
      "School",
      "Professional",
    ]);
    for (const step of WORKSHOP_COMPASS_STEPS) {
      const fullPath = path.join(PUBLIC_ROOT, step.imageSrc.replace(/^\//, ""));
      expect(fs.existsSync(fullPath)).toBe(true);
      expect(step.highlights).toHaveLength(3);
      expect(step.ctaHref).toContain("/contact?topic=custom-workshop");
    }
  });
});
