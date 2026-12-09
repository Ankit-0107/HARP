# 004 — Add staggered GPU-composited entrance to hexagonal product showcase

- **Status**: DONE
- **Commit**: 7218516
- **Severity**: LOW
- **Category**: Cohesion & tokens / Performance
- **Estimated scope**: 2 files (`components/sections/capabilities/HexProductCard.tsx`, `components/sections/capabilities/HexProductShowcase.tsx`), small

## Problem

While Workshop cards enter cleanly on scroll (`app/newsroom/filters/[category]/page.tsx:79` uses `<Reveal>`), all 4 interlocking hexagonal cards in `HexProductShowcase` render statically at full opacity immediately. Adding a brisk, tightly staggered entrance reinforces the staggered honeycomb layout when users scroll down `/capabilities` without blocking link interaction.

Per performance rules, new Framer/Motion entrances MUST animate explicit CSS `transform` strings (`transform: "translateY(16px) scale(0.97)"`) and `opacity` rather than Motion shorthand props (`y`, `scale`), which run on the main thread.

```tsx
// components/sections/capabilities/HexProductShowcase.tsx:48-57 — current
        {/* Interlocking staggered 2-column honeycomb grid */}
        <div className="mx-auto grid max-w-[980px] grid-cols-1 gap-8 md:grid-cols-2 md:gap-x-10 md:gap-y-4 md:pb-20">
          {items.map((item, idx) => (
            <div
              key={item.slug ?? item.index}
              className={idx % 2 === 1 ? "md:translate-y-16 lg:translate-y-20" : undefined}
            >
              <HexProductCard item={item} index={idx} />
            </div>
          ))}
        </div>
```

## Target

- Wrap each hex card inside a lightweight `"use client"` entrance wrapper `HexMotionSlot` (co-located in `HexProductCard.tsx`) so `HexProductShowcase.tsx` stays clean.
- Entrance properties (never `scale(0)`, compositor-only `transform` + `opacity`):
  - Initial: `opacity: 0; transform: "translateY(16px) scale(0.97)"`
  - Shown (`whileInView`, `viewport={{ once: true, amount: 0.15 }}`): `opacity: 1; transform: "translateY(0px) scale(1)"`
  - Transition: `duration: 0.45`, `delay: index * 0.055` (`55ms` stagger, within `30–80ms`), `ease: [0.16, 1, 0.3, 1]`
- Reduced motion (`useReducedMotion()`):
  - Initial: `{ opacity: 0 }`
  - Shown: `{ opacity: 1 }`
  - Transition: `{ duration: 0.2, delay: 0 }` (zero movement/scale, gentle `opacity` fade).
- Entrance wrapper sits cleanly inside the `md:translate-y-16 lg:translate-y-20` column offset wrapper so Motion's `transform` never fights Tailwind's staggered honeycomb vertical offset!

## Repo conventions to follow

- Shared easing curve array in `lib/motion.ts:4`: `export const ease = [0.16, 1, 0.3, 1] as const;`
- Reduced motion hook exemplar in `components/ui/PixelButton.tsx:25`: `const reduce = useReducedMotion();`
- Explicit transform string convention (avoid `Reveal.tsx` `fadeUp` shorthand `y: 25` and `1s` slow duration; match tight `55ms` stagger + composite-only `transform`).

## Steps

1. Open `harp-next/components/sections/capabilities/HexProductCard.tsx`. Import `motion` and `useReducedMotion` from `"motion/react"` and `ease` from `@/lib/motion`. Export a `HexMotionSlot` client wrapper right alongside `HexProductCard`:
   ```tsx
   import { motion, useReducedMotion } from "motion/react";
   import { ease } from "@/lib/motion";
   ```
   ```tsx
   export function HexMotionSlot({
     index,
     children,
   }: {
     index: number;
     children: React.ReactNode;
   }) {
     const reduce = useReducedMotion();

     return (
       <motion.div
         initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(16px) scale(0.97)" }}
         whileInView={reduce ? { opacity: 1 } : { opacity: 1, transform: "translateY(0px) scale(1)" }}
         viewport={{ once: true, amount: 0.15 }}
         transition={
           reduce
             ? { duration: 0.2 }
             : { duration: 0.45, delay: index * 0.055, ease }
         }
       >
         {children}
       </motion.div>
     );
   }
   ```
2. Open `harp-next/components/sections/capabilities/HexProductShowcase.tsx`. Import `HexMotionSlot` from `./HexProductCard`, and wrap `<HexProductCard>` inside the existing offset container (keeping `md:translate-y-16 lg:translate-y-20` on the outer `<div>` so Tailwind's stagger offset is preserved cleanly):
   ```tsx
   import { HexMotionSlot, HexProductCard } from "./HexProductCard";
   ```
   ```tsx
        {/* Interlocking staggered 2-column honeycomb grid */}
        <div className="mx-auto grid max-w-[980px] grid-cols-1 gap-8 md:grid-cols-2 md:gap-x-10 md:gap-y-4 md:pb-20">
          {items.map((item, idx) => (
            <div
              key={item.slug ?? item.index}
              className={idx % 2 === 1 ? "md:translate-y-16 lg:translate-y-20" : undefined}
            >
              <HexMotionSlot index={idx}>
                <HexProductCard item={item} index={idx} />
              </HexMotionSlot>
            </div>
          ))}
        </div>
   ```

## Boundaries

- Do NOT apply `whileInView` directly to the outer `<div>` carrying `md:translate-y-16 lg:translate-y-20` (inline `transform` from Motion would clobber Tailwind's vertical honeycomb offset).
- Do NOT use Motion shorthand `y` or `scale` props — keep explicit `transform` CSS string.
- Do NOT animate dot-grid background (`HexProductShowcase.tsx:18-26`) or block clicks during reveal.
- Do NOT alter `lib/motion.ts` (avoid touching `animations.test.ts` assertions).
- If `HexProductCard.tsx` or `HexProductShowcase.tsx` has drifted from `7218516`, STOP and report.

## Verification

- **Mechanical**:
  - `npm --prefix harp-next run typecheck` → exits `0`
  - `npm --prefix harp-next run lint` → exits `0`
  - `npm --prefix harp-next test` → all 36 tests pass
  - `npm --prefix harp-next run build` → builds cleanly
- **Feel check**:
  - Open `/capabilities` at `1440×900` and `390×844` and scroll into the honeycomb grid:
    - Confirm the 4 hex cards settle smoothly left-to-right with a crisp `55ms` stagger (`0ms`, `55ms`, `110ms`, `165ms`) and staggered vertical `md:translate-y-16` honeycomb alignment remains intact.
    - Confirm clicking a hex card immediately while mid-reveal still navigates without blocked pointer events.
    - Set Chrome DevTools Animations playback to **10%** and verify cards rise cleanly from `translateY(16px) scale(0.97)` without passing through `scale(0)` or flashing at opacity 1 before animating.
    - Toggle `prefers-reduced-motion: reduce`: verify cards fade in over `200ms` with zero translation or scaling.
- **Done when**: Mechanical checks pass, composite-only `transform` string is verified in source, and honeycomb grid enters crisply across desktop and mobile without clobbering column offsets.
