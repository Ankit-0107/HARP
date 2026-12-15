# 005 — Add calm transition to Workshops empty category state

- **Status**: DONE
- **Commit**: 7218516
- **Severity**: LOW
- **Category**: Missed opportunities
- **Estimated scope**: 2 files (new `components/news/WorkshopEmptyState.tsx`, edit `app/newsroom/filters/[category]/page.tsx`), small

## Problem

Non-empty Workshop category tabs enter cards smoothly via `<Reveal>`, whereas switching to an empty category (`entries.length === 0`, such as an empty `Upcoming` tab) snaps the empty-state card and `Request Session Updates` CTA onto the screen statically with no bridge.

```tsx
// app/newsroom/filters/[category]/page.tsx:68-76 — current
        {entries.length === 0 ? (
          <div className="rounded-sm border border-black/10 bg-surface p-8 md:p-12">
            <p className="text-[18px] font-medium tracking-[-0.02em]">No workshops currently listed under {label}.</p>
            <p className="mt-2 max-w-[48ch] text-[15px] text-soft">
              Join our upcoming session waitlist or request a dedicated robotics training program for your team.
            </p>
            <div className="mt-6">
              <PixelButton href="/contact?topic=workshop" variant="dark">Request Session Updates</PixelButton>
            </div>
          </div>
        ) : (
```

## Target

Extract the empty-state box into a focused `"use client"` component `WorkshopEmptyState` wrapping a single explicit GPU-composited entrance:

- Initial: `opacity: 0; transform: "translateY(10px) scale(0.985)"`
- Final: `opacity: 1; transform: "translateY(0px) scale(1)"`
- Transition: `280ms cubic-bezier(0.16, 1, 0.3, 1)` (`duration: 0.28, ease`)
- Reduced motion (`useReducedMotion()`): fades `opacity: 0 → 1` over `160ms` with no transform shift.
- Uses explicit CSS `transform` strings instead of Motion `y`/`scale` shorthands to keep animation strictly off the main thread.

## Repo conventions to follow

- Shared easing curve array in `lib/motion.ts:4`: `export const ease = [0.16, 1, 0.3, 1] as const;`
- Surface styling and typography conventions preserved directly from `app/newsroom/filters/[category]/page.tsx:68-76` (`bg-surface border border-black/10 rounded-sm`, `<PixelButton href="/contact?topic=workshop" variant="dark">`).

## Steps

1. Create `harp-next/components/news/WorkshopEmptyState.tsx`:
   ```tsx
   "use client";
   import { motion, useReducedMotion } from "motion/react";
   import { PixelButton } from "@/components/ui/PixelButton";
   import { ease } from "@/lib/motion";

   export function WorkshopEmptyState({ label }: { label: string }) {
     const reduce = useReducedMotion();

     return (
       <motion.div
         initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(10px) scale(0.985)" }}
         animate={reduce ? { opacity: 1 } : { opacity: 1, transform: "translateY(0px) scale(1)" }}
         transition={reduce ? { duration: 0.16 } : { duration: 0.28, ease }}
         className="rounded-sm border border-black/10 bg-surface p-8 md:p-12"
       >
         <p className="text-[18px] font-medium tracking-[-0.02em]">
           No workshops currently listed under {label}.
         </p>
         <p className="mt-2 max-w-[48ch] text-[15px] text-soft">
           Join our upcoming session waitlist or request a dedicated robotics training program for your team.
         </p>
         <div className="mt-6">
           <PixelButton href="/contact?topic=workshop" variant="dark">
             Request Session Updates
           </PixelButton>
         </div>
       </motion.div>
     );
   }
   ```
2. Open `harp-next/app/newsroom/filters/[category]/page.tsx`. Import `WorkshopEmptyState` from `@/components/news/WorkshopEmptyState` and replace lines 68–76 with `<WorkshopEmptyState label={label} />`:
   ```tsx
        {entries.length === 0 ? (
          <WorkshopEmptyState label={label} />
        ) : (
   ```
   Check if `PixelButton` or `ArrowUpRight` imports in `[category]/page.tsx` are still used (after Plan `003` moves the header, `#custom-workshop` at line 98 still uses `PixelButton` and `ArrowUpRight`, so keep those imports intact).

## Boundaries

- Do NOT use `scale(0)` or Motion `y`/`scale` shorthand props.
- Do NOT animate `#custom-workshop` (`app/newsroom/filters/[category]/page.tsx:85-108`) or alter `NewsCard` `Reveal` wrappers (`line 79`).
- Do NOT add new npm dependencies.
- If `app/newsroom/filters/[category]/page.tsx` has drifted from `7218516`, STOP and report.

## Verification

- **Mechanical**:
  - `npm --prefix harp-next run typecheck` → exits `0`
  - `npm --prefix harp-next run lint` → exits `0`
  - `npm --prefix harp-next run build` → succeeds cleanly
- **Feel check**:
  - Temporarily test an empty category state (e.g. a category filter with zero entries) or inspect an empty filter tab:
    - Confirm the panel settles gently within `280ms` without jumping from invisibly small scale.
    - Set Chrome DevTools Animations playback to **10%** and verify smooth `translateY(10px) scale(0.985)` settling alongside crisp text.
    - Toggle `prefers-reduced-motion: reduce`: verify movement is dropped and only `160ms` opacity fade runs.
- **Done when**: Mechanical checks pass cleanly and empty category states bridge smoothly into view with zero layout shift.
