import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { HOME_CATEGORIES } from "@/components/sections/home/categoriesData";

const PUBLIC_ROOT = path.resolve(import.meta.dirname, "../../public");

describe("Homepage CategoriesShowcase Data Contract", () => {
  it("contains 3 staggered discipline cards matching HARP routes and diagonal grid layout", () => {
    expect(HOME_CATEGORIES).toHaveLength(3);
    expect(HOME_CATEGORIES.map((c) => c.index)).toEqual(["01", "02", "03"]);
    expect(HOME_CATEGORIES.map((c) => c.cta.href)).toEqual([
      "/capabilities",
      "/newsroom/filters/completed",
      "/contact?topic=3d-printing",
    ]);
    expect(HOME_CATEGORIES.map((c) => c.theme)).toEqual([
      "obsidian-glass",
      "slate-glass",
      "stone-glass",
    ]);
    expect(HOME_CATEGORIES[0]?.gridPlacementClass).toContain("lg:col-start-1");
    expect(HOME_CATEGORIES[1]?.gridPlacementClass).toContain("lg:col-start-4");
    expect(HOME_CATEGORIES[2]?.gridPlacementClass).toContain("lg:col-start-1");
  });

  it("references existing local HARP image assets and avoids mock vendor/unverified claims", () => {
    const serialized = JSON.stringify(HOME_CATEGORIES).toLowerCase();
    expect(serialized).not.toContain("apex robotics");
    expect(serialized).not.toContain("ros 2");
    expect(serialized).not.toContain("cf-nylon");
    expect(serialized).not.toContain("3-day sprints");
    expect(serialized).not.toContain("googleusercontent");

    for (const item of HOME_CATEGORIES) {
      const assetPath = path.join(PUBLIC_ROOT, item.imageSrc.replace(/^\//, ""));
      expect(fs.existsSync(assetPath)).toBe(true);
      expect(item.meta).toHaveLength(2);
      expect(item.tags.length).toBeGreaterThanOrEqual(4);
    }
  });
});
