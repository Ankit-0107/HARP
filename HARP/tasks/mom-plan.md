# Implementation Plan: HARP Robotics MoM Items 4, 5, 6, 7 & 8

> **Scope:** Selected requirements from `HARP Robotics _ Meeting Minutes (MoM).docx` (Items **4, 5, 6, 7, 8**). Items 1 (full screenshots archive), 2 (dedicated 3D Printing page revision), and 3 (external document delivery) are out of current execution scope unless noted as dependencies.
> **Existing Plan Note:** `tasks/plan.md` and `tasks/todo.md` from the earlier UI Cleanup work remain intact and untouched.

---

## Overview

Elevate HARP Robotics' website around first-impression impact, hexagonal product visual identity, and clearer conversion pathways across the Homepage Hero (#7), Image Slideshow (#4), Products pages (#6), Workshops pages (#8), and Contact/Careers funnel (#5).

## Architecture & Design Decisions

1. **Extend existing editorial-industrial world (`#000` / `#fff` / `#f3f3f1` + `#c8fa00` accent):**
   - Preserve layout spacing (`container-x`), font hierarchy (`Geist Sans`, `PT Mono`, `Space Mono`, `Skywall`), `motion/react` `ease-expo` motion tokens, and symmetrical `DynamicIslandNav` geometry.
   - Add an `accent` variant (`bg-accent text-ink`) to `PixelButton` so primary high-priority CTAs visually pop against both dark imagery/video and light surfaces.
2. **Homepage Hero Redesign (#7):**
   - Replace the currently hidden `harp_logo.png` center slot in `Hero.tsx` with a high-impact asymmetrical hero lockup pairing HARP's drone footage (`home-hero-video.mp4` + `DotReveal`) with a visible editorial `<h1>`, concise HARP hybrid-robotics positioning, and primary/secondary CTAs above the 4-column telemetry strip.
3. **Slideshow Embedded CTAs (#4):**
   - Extend `Slide` in `content/types.ts` with `ctaLabel?: string` and `secondaryCta?: { label: string; href: string }`.
   - Map slides to real imagery (`/assets/harp/Products.webp`, `Workshops.webp`, `3D_Printing_Services.webp`) and embed prominent interactive CTAs routing to Products (`/capabilities`), Workshops (`/newsroom/filters/completed`), and 3D Printing enquiry (`/contact?topic=3d-printing`, avoiding a broken `/404` route while dedicated 3D Printing page #2 awaits confirmation).
4. **Hexagonal Product Visual Language (#6):**
   - Author reusable `HexProductCard` + `HexProductGrid` components using synchronized CSS `clip-path: polygon(...)` geometry paired with crisp SVG perimeter hairline/accent strokes so borders, hover states, and `:focus-visible` keyboard outlines are never clipped or obscured.
   - Apply hexagonal cards/honeycomb layout to `app/capabilities/page.tsx` and hexagonal visual framing to `"More products"` & capability detail previews in `app/capabilities/[slug]/page.tsx`, while retaining `CapabilityRow.tsx` in the codebase for reference/reversibility.
5. **Workshops Strategic CTAs (#8) & Site-Wide Conversion Funnel (#5):**
   - Add header CTA, category-aware card action footers (non-nested `<Link>` sibling structure), mid-page custom workshop banner, and sticky workshop-detail sidebar CTA across Workshops routes.
   - Support `?topic=` and `?item=` intent pre-selection in `ContactForm.tsx` + optional validated `topic` field in `lib/validators.ts` / `/api/contact`.
   - Fix dead-end `/404` link on `NewsroomExpandCards` Card 3 (`"3D Printing"`) and make Careers open-position cards link directly to `/contact?topic=careers&item=...`.

## Dependency Order

1. Shared Types & Form/Button Foundations (`content/types.ts`, `PixelButton.tsx`, `lib/validators.ts`, `api/contact`, `ContactForm.tsx`, `PreFooterCta.tsx`)
2. Homepage Hero & Slideshow CTAs (`content/harp/index.ts`, `Hero.tsx`, `ProductSlider.tsx`, `NewsroomExpandCards.tsx`)
3. Hexagonal Product Showcase (`HexProductCard.tsx`, `capabilities/page.tsx`, `capabilities/[slug]/page.tsx`)
4. Workshops & Careers Funnel (`NewsCard.tsx`, `newsroom/filters/[category]/page.tsx`, `newsroom/[slug]/page.tsx`, `CareersSections.tsx`)
5. Verification & Visual Review (`typecheck`, `lint`, `vitest`, `next build`, Playwright visual check)

## Risks & Mitigations

- **3D Printing route absent (MoM #2 deferred):** Route 3D Printing CTAs cleanly to `/contact?topic=3d-printing` so visitors convert immediately without hitting `/404`.
- **Hexagon CSS clip clipping text/focus:** Keep copy inside safe rectangular mid-band (`25%–75%` vertical zone) and render SVG perimeter + `focus-within` glow outside clipped layers.
- **Strict unit test contracts:** Maintain 4 capability slugs, 8 newsroom slugs, and `null` stat/position counts in `content/harp/index.ts` so `content-and-assets.test.ts` stays green.
