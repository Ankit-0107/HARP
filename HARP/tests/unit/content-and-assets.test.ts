import { describe, expect, it } from "vitest";
import { getContent, isTbd } from "@/lib/content";
import { getAsset, resolveMedia } from "@/lib/assets";
import { formatDate } from "@/lib/format";
import { harp } from "@/content/harp";
import { reference } from "@/content/reference";
import catalog from "@/assets/asset-catalog.json";

describe("Content Separation & Parity", () => {
  it("default getContent returns harp content", () => {
    const c = getContent();
    expect(c.source).toBe("harp");
    expect(c.brand.name).toBe("HARP Robotics");
    expect(c.brand.legalLine).toBe("© 2026 HARP Robotics. All rights reserved.");
  });

  it("harp content contains zero leaks of template vendor terms", () => {
    const serialized = JSON.stringify(harp).toLowerCase();
    expect(serialized).not.toContain("flowit");
    expect(serialized).not.toContain("polar.sh");
    expect(serialized).not.toContain("buy now");
    expect(serialized).not.toContain("$99");
    expect(serialized).not.toContain("precpet");
    expect(serialized).not.toContain("realtions");
  });

  it("all 4 capabilities are defined in both datasets", () => {
    expect(harp.capabilities.items).toHaveLength(4);
    expect(reference.capabilities.items).toHaveLength(4);
    const harpSlugs = harp.capabilities.items.map((i) => i.slug);
    const refSlugs = reference.capabilities.items.map((i) => i.slug);
    expect(harpSlugs).toEqual(refSlugs);
    for (const slug of harpSlugs) {
      expect(harp.capabilityDetails[slug!]).toBeDefined();
      expect(reference.capabilityDetails[slug!]).toBeDefined();
    }
  });

  it("all 8 newsroom stories are defined in both datasets", () => {
    expect(harp.newsroom.entries).toHaveLength(8);
    expect(reference.newsroom.entries).toHaveLength(8);
    const harpSlugs = harp.newsroom.entries.map((e) => e.slug);
    const refSlugs = reference.newsroom.entries.map((e) => e.slug);
    expect(harpSlugs).toEqual(refSlugs);
  });

  it("HARP verified homepage stats/tags and remaining placeholders are properly marked", () => {
    expect(harp.home.hero.kicker).toBe("One-stop solution for custom robotics");
    expect(harp.home.hero.headline).toBe("Custom robots that fly, drive and float.");
    expect(harp.home.hero.primaryCta).toEqual({ label: "Explore", href: "/capabilities" });
    expect(harp.home.hero.secondaryCta).toEqual({ label: "Start a Project", href: "/contact?topic=general" });
    expect(harp.home.stats.items.map((s) => [s.tag, s.value])).toEqual([
      ["MODELS", 4],
      ["MODES", 3],
      ["PAYLOAD", 3.5],
      ["PATENT", 1],
    ]);
    expect(harp.home.hero.meta).toEqual([
      { label: "Made in:", value: "India" },
      { label: "Built for:", value: "Surveillance & Defence" },
      { label: "Designed and built:", value: "In-house" },
      { label: "Operating:", value: "Air, ground & water" },
    ]);
    expect(harp.home.slider[0]?.src).toBe("/assets/harp/homepage/proudct.png");
    expect(harp.home.slider[2]?.videoSrc).toBe("/assets/harp/homepage/Card-03_3D-Printing.mp4");
    expect(harp.careers.positionsCount).toBeNull();
    expect(harp.privacy.status).toBe("placeholder");
    for (const loc of harp.about.locations.locations) {
      expect(loc.email).toBe("");
    }
  });

  it("HARP Product 1 (BiMorph BM-30T) is published with verified specs and assets", () => {
    const p1 = harp.capabilities.items[0]!;
    const d1 = harp.capabilityDetails[p1.slug!]!;
    expect(p1.title).toBe("BiMorph BM-30T");
    expect(p1.tag).toBe("Air and ground");
    expect(p1.src).toBe("/assets/harp/products/BM-30T_photo_low-angle.jpg");
    expect(d1.status).toBe("published");
    expect(d1.services).toHaveLength(6);
    expect(d1.specs?.map((s) => [s.label, s.value])).toEqual([
      ["Weight", "4.8 kg"],
      ["Payload", "2 kg"],
      ["Motor", "3115, 900 KV"],
      ["Battery", "6S, 5200 mAh"],
      ["Signature feature", "Thicker tyres with rubberised grip"],
    ]);
    expect(d1.applications).toHaveLength(4);
    expect(d1.sequence?.title).toBe("One robot, two modes");
    expect(d1.sequence?.steps).toHaveLength(4);
    expect(d1.gallery).toHaveLength(4);
  });
});

describe("Asset Catalog & Resolution", () => {
  const catalogIds = new Set(catalog.entries.map((e) => e.id));

  it("every asset id used in reference content is in asset-catalog.json", () => {
    const checkId = (id: string) => {
      expect(catalogIds.has(id)).toBe(true);
      expect(() => getAsset(id)).not.toThrow();
    };

    reference.home.slider.forEach((s) => checkId(s.assetId));
    reference.home.industries.forEach((s) => checkId(s.assetId));
    reference.about.timeline.items.forEach((t) => checkId(t.assetId));
    reference.about.leadership.people.forEach((p) => checkId(p.assetId));
    reference.about.locations.locations.forEach((l) => checkId(l.assetId));
    reference.capabilities.items.forEach((c) => checkId(c.assetId));
    reference.newsroom.entries.forEach((e) => {
      checkId(e.heroAssetId);
      if (e.authorAssetId) checkId(e.authorAssetId);
    });
  });

  it("HARP mode resolves to null for missing assets without leaking reference assets", () => {
    const res = resolveMedia("hero-poster");
    expect(res.mode).toBe("harp");
    // Unless a user placed a file in public/assets/harp/hero-poster.*, src must be null
    expect(res.src).toBeNull();
  });

  it("throws error on unknown asset id", () => {
    expect(() => getAsset("non-existent-asset-12345")).toThrow(/Unknown asset id/);
  });
});

describe("Formatting & Helpers", () => {
  it("formatDate handles null and valid ISO dates", () => {
    expect(formatDate(null)).toBe("[TBD] date");
    expect(formatDate("2026-03-15")).toContain("2026");
    expect(formatDate("2026-03-15")).toContain("March");
  });

  it("isTbd helper detects placeholders accurately", () => {
    expect(isTbd(null)).toBe(true);
    expect(isTbd("")).toBe(true);
    expect(isTbd("TBD")).toBe(true);
    expect(isTbd("[TBD] something")).toBe(true);
    expect(isTbd("Verified content")).toBe(false);
  });
});
