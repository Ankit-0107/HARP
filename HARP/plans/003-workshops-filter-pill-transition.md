# 003 — Add shared-element pill transition to Workshops category tabs

- **Status**: DONE
- **Commit**: 7218516
- **Severity**: MEDIUM
- **Category**: Spatial consistency / State indication / Easing & duration
- **Estimated scope**: 3 files (new `app/newsroom/filters/layout.tsx`, new `components/news/WorkshopCategoryTabs.tsx`, edit `app/newsroom/filters/[category]/page.tsx`), medium

## Problem

On `/newsroom/filters/[category]`, the `Completed`, `Ongoing`, and `Upcoming` category pills animate color with `transition-colors duration-500` (500ms, exceeding the 300ms UI budget) and sit inside `[category]/page.tsx`. Because `[category]/page.tsx` remounts whenever the dynamic route segment changes (`/completed` → `/ongoing`), clicking a category swaps the active black pill instantaneously with zero spatial continuity.

```tsx
// app/newsroom/filters/[category]/page.tsx:57-64 — current
        <nav aria-label="Workshops categories" className="mt-10 flex flex-wrap gap-2">
          {(Object.entries(CATEGORY_SLUGS) as [CategorySlug, string][]).map(([slug, name]) => (
            <Link key={slug} href={`/newsroom/filters/${slug}`} aria-current={slug === category ? "page" : undefined}
              className={cn("rounded-full border px-4 py-2 font-mono text-[12px] uppercase transition-colors duration-500", slug === category ? "border-ink bg-ink text-white" : "border-black/15 hover:border-black")}>
              {name}
            </Link>
          ))}
        </nav>
```

Important architectural constraint: `lib/news.ts:1` has `import "server-only";`. Client components MUST NOT import `CATEGORY_SLUGS` from `@/lib/news`; the Server Component layout must pass the serialized tab array down as props.

## Target

- Extract the Workshops header section + `<nav aria-label="Workshops categories">` into a persistent Server Component `app/newsroom/filters/layout.tsx` wrapping `[category]/page.tsx`.
- Render the category pills inside a Client Component `components/news/WorkshopCategoryTabs.tsx` using Motion's `layoutId="workshop-category-pill"` for the solid `bg-ink` pill indicator, transitioning cleanly across routes in **`220ms`** with **`cubic-bezier(0.16, 1, 0.3, 1)`** (`ease` from `@/lib/motion`).
- Keep label color transitions crisp at `150ms cubic-bezier(0.16, 1, 0.3, 1)` (well under 300ms), add `:active` `scale(0.97)` press feedback (`140ms`), and gate hover borders with `[@media(hover:hover)]:`.
- Check `useReducedMotion()`: when true, skip `layoutId` spatial projection and fade active background via `opacity` over `120ms`.

## Repo conventions to follow

- Shared easing curve array in `lib/motion.ts:4`: `export const ease = [0.16, 1, 0.3, 1] as const;`
- Persistent client nav `layoutId` pill exemplar in `components/layout/DynamicIslandNav.tsx:325-329`:
  ```tsx
  {isExpanded && (
    <motion.div
      layoutId="dynamic-island-active-pill"
      transition={SPRING_TRANSITION}
      className="absolute inset-0 rounded-[24px] bg-white/[0.12] ..."
    />
  )}
  ```
- Pathname matching exemplar in `components/layout/SiteNav.tsx:98-107` via `usePathname()`.

## Steps

1. Create `harp-next/components/news/WorkshopCategoryTabs.tsx` as a `"use client"` component receiving `tabs: Array<{ slug: string; href: string; label: string }>` from the server layout (no imports from `@/lib/news`):
   ```tsx
   "use client";
   import Link from "next/link";
   import { usePathname } from "next/navigation";
   import { motion, useReducedMotion } from "motion/react";
   import { ease } from "@/lib/motion";
   import { cn } from "@/lib/cn";

   export interface CategoryTab {
     slug: string;
     href: string;
     label: string;
   }

   export function WorkshopCategoryTabs({ tabs }: { tabs: CategoryTab[] }) {
     const pathname = usePathname();
     const reduce = useReducedMotion();

     return (
       <nav aria-label="Workshops categories" className="mt-10 flex flex-wrap gap-2">
         {tabs.map((tab) => {
           const active = pathname === tab.href;
           return (
             <Link
               key={tab.slug}
               href={tab.href}
               aria-current={active ? "page" : undefined}
               className={cn(
                 "relative inline-flex items-center rounded-full border px-4 py-2 font-mono text-[12px] uppercase outline-none transition-[border-color,color,transform] duration-[150ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100",
                 active
                   ? "border-transparent text-white"
                   : "border-black/15 text-ink [@media(hover:hover)]:hover:border-black"
               )}
             >
               {active && (
                 <motion.span
                   layoutId={reduce ? undefined : "workshop-category-pill"}
                   aria-hidden
                   className="absolute inset-0 rounded-full bg-ink"
                   initial={reduce ? { opacity: 0 } : false}
                   animate={{ opacity: 1 }}
                   transition={{ duration: reduce ? 0.12 : 0.22, ease }}
                 />
               )}
               <span className="relative z-10">{tab.label}</span>
             </Link>
           );
         })}
       </nav>
     );
   }
   ```
2. Create `harp-next/app/newsroom/filters/layout.tsx` (Server Component) holding the shared header section (`eyebrow`, `Workshops` `<h1>`, top CTA buttons, and `<WorkshopCategoryTabs>`) so navigation stays mounted across `[category]` changes:
   ```tsx
   import { getContent } from "@/lib/content";
   import { CATEGORY_SLUGS } from "@/lib/news";
   import { PixelButton } from "@/components/ui/PixelButton";
   import { ArrowUpRight } from "@/components/ui/Icons";
   import { SplitText } from "@/components/ui/SplitText";
   import { WorkshopCategoryTabs } from "@/components/news/WorkshopCategoryTabs";

   export default function WorkshopsFilterLayout({ children }: { children: React.ReactNode }) {
     const c = getContent();
     const tabs = Object.entries(CATEGORY_SLUGS).map(([slug, label]) => ({
       slug,
       href: `/newsroom/filters/${slug}`,
       label,
     }));

     return (
       <>
         <section className="container-x pb-8 pt-28 md:pb-12">
           <p className="eyebrow mb-4">{c.newsroom.eyebrow}</p>
           <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
             <h1 className="h-display text-[clamp(3rem,8vw,8rem)] font-light">
               <SplitText text={c.newsroom.title} trigger="mount" delay={0.2} />
             </h1>
             <div className="flex flex-col items-start gap-4 md:max-w-[38ch] md:pb-2">
               <p className="text-[15px] leading-[1.45] text-soft">
                 Practical robotics engineering, hybrid locomotion, and rapid fabrication workshops for technical teams and institutions.
               </p>
               <div className="flex flex-wrap items-center gap-3">
                 <PixelButton href="/contact?topic=workshop" variant="accent">
                   <span className="inline-flex items-center gap-2">
                     Register or Enquire
                     <ArrowUpRight className="size-4" />
                   </span>
                 </PixelButton>
                 <a
                   href="#custom-workshop"
                   className="inline-flex h-12 items-center rounded-full border border-black/20 px-5 font-mono text-[11px] uppercase tracking-[0.04em] text-ink transition-[border-color,background-color,transform] duration-[150ms] ease-expo active:scale-[0.97] [@media(hover:hover)]:hover:border-black [@media(hover:hover)]:hover:bg-surface"
                 >
                   Host a Workshop
                 </a>
               </div>
             </div>
           </div>
           <WorkshopCategoryTabs tabs={tabs} />
         </section>
         {children}
       </>
     );
   }
   ```
3. Update `harp-next/app/newsroom/filters/[category]/page.tsx`: remove the duplicate header `<section className="container-x pb-8 pt-28 md:pb-12">...</section>` (lines 33–65) and unused imports (`PixelButton` is still used in empty state & custom-workshop banner, `SplitText` and `cn` can be removed if unused; check `eslint`). Keep `dynamicParams`, `generateStaticParams`, `generateMetadata`, the cards `<section>`, `#custom-workshop`, and `<PreFooterCta>`.

## Boundaries

- Do NOT import `@/lib/news` inside `WorkshopCategoryTabs.tsx` (`server-only` will break client compilation).
- Do NOT break `verify-build-artifacts.mjs` structural check (`<h1>` must remain present in rendered HTML for `completed.html`, `ongoing.html`, `upcoming.html` — verified by placing `<h1>` inside `app/newsroom/filters/layout.tsx`).
- Do NOT touch `app/newsroom/[slug]/page.tsx` or `app/newsroom/page.tsx`.
- If `app/newsroom/filters/[category]/page.tsx` has drifted from `7218516`, STOP and report.

## Verification

- **Mechanical**:
  - `npm --prefix harp-next run typecheck` → exits `0`
  - `npm --prefix harp-next run lint` → exits `0` (no unused `SplitText`/`cn` imports in `[category]/page.tsx`)
  - `npm --prefix harp-next run build` → succeeds, generates `completed`, `ongoing`, `upcoming` routes
  - `node harp-next/scripts/verify-build-artifacts.mjs` → passes 24/24 checks (`hasH1: true` on all 3 category HTML files)
- **Feel check**:
  - Navigate to `/newsroom/filters/completed` and click rapidly between `Completed`, `Ongoing`, and `Upcoming`: confirm the black background pill glides smoothly from tab to tab in `220ms` instead of jumping, without re-triggering the `"Workshops"` `SplitText` heading entrance.
  - Set Chrome DevTools Animations panel to **10%** playback speed and inspect mid-glide click switching (e.g., click `Ongoing`, then immediately click `Upcoming`): verify the layout projection retargets smoothly from its current position rather than resetting to zero.
  - Toggle `prefers-reduced-motion: reduce`: verify pill movement drops and swaps cleanly with a quick `120ms` opacity fade.
- **Done when**: Mechanical checks and artifact audit pass, category header never re-animates on tab switch, and pill slides smoothly at `< 300ms`.
