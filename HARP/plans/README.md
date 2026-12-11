# Animation Improvement Plans

Self-contained execution specs generated from the `/find-animation-opportunities` audit of HARP Robotics' **Products** (hexagonal card/badge showcase) and **Workshops** pages at commit `7218516`.

## Plans

| # | Plan | Severity | Area | Target files | Status |
| --- | --- | --- | --- | --- | --- |
| 001 | [001-tactile-cta-press-feedback.md](./001-tactile-cta-press-feedback.md) | HIGH | Global CTAs & Workshops | `PixelButton.tsx`, `NewsCard.tsx` | DONE |
| 002 | [002-hex-card-and-specs-press-feedback.md](./002-hex-card-and-specs-press-feedback.md) | MEDIUM | Products (Hexagons) | `HexProductCard.tsx`, `HexProductShowcase.tsx` | DONE |
| 003 | [003-workshops-filter-pill-transition.md](./003-workshops-filter-pill-transition.md) | MEDIUM | Workshops Filters | `app/newsroom/filters/layout.tsx`, `WorkshopCategoryTabs.tsx`, `filters/[category]/page.tsx` | DONE |
| 004 | [004-hex-honeycomb-staggered-entrance.md](./004-hex-honeycomb-staggered-entrance.md) | LOW | Products (Hexagons) | `HexProductCard.tsx`, `HexProductShowcase.tsx` | DONE |
| 005 | [005-workshops-empty-state-entrance.md](./005-workshops-empty-state-entrance.md) | LOW | Workshops Empty State | `WorkshopEmptyState.tsx`, `filters/[category]/page.tsx` | DONE |

## Recommended Execution Order & Dependencies

Execute sequentially or in conflict-free batches as noted below:

1. **First — `001` & `002` (independent or back-to-back):**
   - `001` touches `PixelButton.tsx` and `NewsCard.tsx`.
   - `002` touches `HexProductCard.tsx` and `HexProductShowcase.tsx`.
   - *No overlapping files between `001` and `002`*, so they can run in parallel cleanly.
2. **Next — `003` (before `005`):**
   - `003` refactors the top header out of `app/newsroom/filters/[category]/page.tsx` into `app/newsroom/filters/layout.tsx`. Running `003` first avoids merge drift against line numbers in `005`.
3. **Next — `004` (depends on `002` line stabilization in `HexProductCard.tsx` / `HexProductShowcase.tsx`):**
   - Execute `004` after `002` lands since both edit `HexProductCard.tsx` and `HexProductShowcase.tsx`.
4. **Last — `005` (depends on `003` finishing `[category]/page.tsx` cleanup):**
   - Adds `WorkshopEmptyState.tsx` cleanly onto the streamlined `[category]/page.tsx`.
