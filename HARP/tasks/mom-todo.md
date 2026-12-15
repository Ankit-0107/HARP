# MoM Implementation Checklist (Items 4, 5, 6, 7 & 8)

## Phase 1: Funnel, Types & Button Foundations
- [x] **Task 1 (S):** Extend `content/types.ts` for Hero CTA/copy props and Slide `ctaLabel`/`secondaryCta`.
- [x] **Task 2 (S):** Add `accent` variant to `PixelButton.tsx` and optional `href`/`eyebrow`/`secondaryCta` props to `PreFooterCta.tsx`.
- [x] **Task 3 (S):** Upgrade `lib/validators.ts`, `app/api/contact/route.ts`, and `ContactForm.tsx` to support URL-driven enquiry topic & item pre-selection cleanly.

### Checkpoint 1
- [x] Unit tests (`vitest run`) pass without breaking validator/API route contracts.

---

## Phase 2: Homepage Impact & Slideshow CTAs (MoM #4 & #7)
- [x] **Task 4 (M):** Rework `Hero.tsx` + `content/harp/index.ts` `home.hero` with visible `<h1>`, concise positioning copy, and prominent primary + secondary CTAs above telemetry bar.
- [x] **Task 5 (M):** Upgrade `ProductSlider.tsx` & `content/harp/index.ts` `home.slider` with prominent embedded CTAs for Products, Workshops, and 3D Printing + quick slide tab labels.
- [x] **Task 6 (XS):** Update `NewsroomExpandCards.tsx` Card 3 (`"3D Printing"`) link from `/404` to `/contact?topic=3d-printing` and tune CTA labels.

### Checkpoint 2
- [x] `tsc --noEmit`, `eslint .` clean; verified Home Hero + Slideshow layout visually.

---

## Phase 3: Hexagonal Product Design (MoM #6)
- [x] **Task 7 (M):** Build `components/sections/capabilities/HexProductCard.tsx` & `HexProductShowcase.tsx` with crisp SVG hex frame, clipped background photography/texture, safe central typography zone, hover accent border trace, and keyboard focus support.
- [x] **Task 8 (S):** Update `app/capabilities/page.tsx` and `app/capabilities/[slug]/page.tsx` with hexagonal honeycomb product grid, hex framing on detail placeholder/related cards, and conversion CTAs.

### Checkpoint 3
- [x] `tsc --noEmit`, `eslint .` clean; zero clipped text or horizontal overflow at desktop/mobile.

---

## Phase 4: Workshops & Funnel Polish (MoM #5 & #8)
- [x] **Task 9 (M):** Upgrade `app/newsroom/filters/[category]/page.tsx` & `NewsCard.tsx` with header action bar, category-aware register/enquire card CTAs, custom workshop banner, and Workshops `PreFooterCta`.
- [x] **Task 10 (S):** Add sticky sidebar registration CTA and post-content CTA box in `app/newsroom/[slug]/page.tsx`.
- [x] **Task 11 (S):** Make job cards in `CareersSections.tsx` link cleanly to `/contact?topic=careers&item=...`, update `PreFooterCta` props across routes, align verification scripts (`verify-harp-mode.py`, `verify-build-artifacts.mjs`) with updated filter slugs, and add unit tests for topic validation & XSS escaping.

### Checkpoint 4 (Final)
- [x] `npm --prefix harp-next run typecheck` passes (0 errors)
- [x] `npm --prefix harp-next run lint` passes (0 warnings/errors)
- [x] `npm --prefix harp-next test` passes (36/36 tests)
- [x] `npm --prefix harp-next run build` (`BypassSandbox: true`) succeeds cleanly across all 30 routes
- [x] `node scripts/verify-build-artifacts.mjs` passes (24/24 checks)
- [x] Headless browser inspection (desktop `1440×900` & mobile `390×844`) confirms contrast, layout, responsiveness, and CTAs across Home, Products, Workshops, Careers, and Contact.
