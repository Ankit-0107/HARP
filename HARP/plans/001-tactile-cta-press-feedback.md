# 001 — Add tactile :active press feedback to PixelButton and Workshop card CTAs

- **Status**: DONE
- **Commit**: 7218516
- **Severity**: HIGH
- **Category**: Physicality & origin / Easing & duration
- **Estimated scope**: 2 files (`components/ui/PixelButton.tsx`, `components/news/NewsCard.tsx`), small

## Problem

Primary conversion CTAs (`PixelButton`) and Workshop card action links (`Register Now`, `Enquire Similar`, `Details`) provide hover color shifts or pixel sweeps on desktop pointers, but give zero `:active` press scale on pointer down or mobile touch. In addition, `PixelButton` currently animates `transform` over `duration-[550ms]`, which causes any transform state to lag far beyond the 100–160ms button press budget.

```tsx
// components/ui/PixelButton.tsx:52-56 — current
  const cls = cn(
    "group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full px-7 text-[15px] font-medium tracking-[-0.01em] transition-[background,color,transform] duration-[550ms] ease-expo",
    variant === "dark" && "bg-ink text-white hover:[@media(hover:hover)]:bg-graphite",
    variant === "light" && "bg-white text-black hover:[@media(hover:hover)]:bg-surface",
    variant === "accent" && "bg-accent text-ink hover:[@media(hover:hover)]:bg-white",
    "disabled:opacity-50", className,
  );
```

```tsx
// components/news/NewsCard.tsx:32-51 — current
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-3.5">
        <Link
          href={ctaHref}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.04em] transition-colors",
            isCompleted
              ? "border border-black/20 text-ink hover:border-black hover:bg-surface"
              : "bg-ink text-white hover:bg-accent hover:text-ink"
          )}
        >
          {ctaLabel}
          <ArrowUpRight className="size-3.5" />
        </Link>
        <Link
          href={`/newsroom/${entry.slug}`}
          className="font-mono text-[11px] uppercase tracking-[0.04em] text-soft underline-offset-4 hover:text-ink hover:underline"
        >
          Details
        </Link>
      </div>
```

## Target

Pressing any `PixelButton` or Workshop card action triggers an immediate, GPU-composited press detent (`scale(0.97)`) at `140ms` using the repo easing token `--ease-expo: cubic-bezier(0.16, 1, 0.3, 1)`. Hover color transitions are explicitly gated with `@media (hover: hover)` so touch taps never stick in hover state, and `prefers-reduced-motion: reduce` drops scale movement while retaining a crisp `120ms` opacity press response.

Exact target classes on `PixelButton`:

- Transform timing: `duration-[140ms]` (using `transition-[background-color,color,transform,opacity] duration-[140ms] ease-expo`, or keeping `background-color` smooth while `transform` settles in `140ms`).
- Active press: `active:scale-[0.97]` when not disabled (`disabled:active:scale-100`).
- Reduced motion: `motion-reduce:active:scale-100 motion-reduce:active:opacity-80 motion-reduce:duration-[120ms]`.

Exact target classes on `NewsCard`:

- Primary card CTA pill (`Register Now` / `Enquire Similar`): `transition-[background-color,color,border-color,transform,opacity] duration-[140ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:active:opacity-80 motion-reduce:duration-[120ms]` with hover colors gated behind `[@media(hover:hover)]:`.
- Secondary `Details` link: `inline-flex items-center transition-[color,opacity,transform] duration-[140ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:active:opacity-70`.

## Repo conventions to follow

- Shared easing curve token lives in `app/globals.css:28`:
  ```css
  --ease-expo: cubic-bezier(0.16, 1, 0.3, 1);
  ```
- Existing tactile press pattern exemplar in `components/layout/SiteNav.tsx:251`:
  ```tsx
  "flex items-center gap-2 h-12 px-1.5 rounded-[20px] text-white/56 select-none transition-colors duration-200 active:scale-[0.98]"
  ```
- Touch-safe hover gating exemplar in `components/sections/capabilities/CapabilityRow.tsx:12` uses `[@media(hover:hover)]:`.

## Steps

1. Open `harp-next/components/ui/PixelButton.tsx`. At lines 52–56, update `cls` so transform settles in `140ms` with `ease-expo`, press scales down cleanly when enabled (`active:scale-[0.97] disabled:active:scale-100`), and `prefers-reduced-motion` trades scale for an `opacity` detent:
   ```tsx
   const cls = cn(
     "group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full px-7 text-[15px] font-medium tracking-[-0.01em] transition-[background-color,color,transform,opacity] duration-[140ms] ease-expo active:scale-[0.97] disabled:active:scale-100 motion-reduce:active:scale-100 motion-reduce:active:opacity-80 motion-reduce:duration-[120ms]",
     variant === "dark" && "bg-ink text-white [@media(hover:hover)]:hover:bg-graphite",
     variant === "light" && "bg-white text-black [@media(hover:hover)]:hover:bg-surface",
     variant === "accent" && "bg-accent text-ink [@media(hover:hover)]:hover:bg-white",
     "disabled:opacity-50", className,
   );
   ```
   (Note: in Tailwind v4, verify `duration-[140ms]` compiles cleanly; it emits `transition-duration: 140ms`, preserving a shared token feel with `ease-expo`.)
2. Open `harp-next/components/news/NewsCard.tsx`. At lines 32–51, update both CTA `<Link>` elements to add `140ms` `--ease-expo` press feedback, gate hover colors with `[@media(hover:hover)]:hover:...`, and preserve reduced-motion opacity feedback:
   ```tsx
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-3.5">
        <Link
          href={ctaHref}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.04em] transition-[background-color,color,border-color,transform,opacity] duration-[140ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:active:opacity-80 motion-reduce:duration-[120ms]",
            isCompleted
              ? "border border-black/20 text-ink [@media(hover:hover)]:hover:border-black [@media(hover:hover)]:hover:bg-surface"
              : "bg-ink text-white [@media(hover:hover)]:hover:bg-accent [@media(hover:hover)]:hover:text-ink"
          )}
        >
          {ctaLabel}
          <ArrowUpRight className="size-3.5" />
        </Link>
        <Link
          href={`/newsroom/${entry.slug}`}
          className="inline-flex items-center font-mono text-[11px] uppercase tracking-[0.04em] text-soft underline-offset-4 transition-[color,opacity,transform] duration-[140ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:active:opacity-70 [@media(hover:hover)]:hover:text-ink [@media(hover:hover)]:hover:underline"
        >
          Details
        </Link>
      </div>
   ```

## Boundaries

- Do NOT modify `PixelButton`'s canvas pixel-sweep effect (`play()` in `PixelButton.tsx:27-50`).
- Do NOT touch `NewsCard.tsx:17-30` (outer image/title card hover zoom).
- Do NOT add new npm dependencies or CSS files.
- If `PixelButton.tsx:52-56` or `NewsCard.tsx:32-51` has drifted since commit `7218516`, STOP and report before editing.

## Verification

- **Mechanical**:
  - `npm --prefix harp-next run typecheck` → exits `0`
  - `npm --prefix harp-next run lint` → exits `0`
  - `npm --prefix harp-next test` → all unit tests pass
  - `npm --prefix harp-next run build` → clean build, zero CSS/Tailwind errors
- **Feel check**:
  - Open `/newsroom/filters/completed` and `/`. Press and hold on `Register or Enquire` (`PixelButton`), `Enquire Similar` (`NewsCard`), and `Details`, then release before releasing drag/pointer out: confirm a crisp detent (`scale(0.97)`) hits immediately on pointer down (`<=140ms`) and snaps back cleanly without sluggish `550ms` drag.
  - Set Chrome DevTools Animations panel to **10%** playback speed and verify press-and-release retargets cleanly mid-press without jumping to frame 0.
  - Enable Chrome DevTools Rendering → `prefers-reduced-motion: reduce`: verify buttons no longer shrink on `:active` and still flash subtle opacity (`0.8`) cleanly.
  - Emulate a touch viewport (`390×844` in DevTools) and tap `Enquire Similar`: verify hover colors do not remain stuck after touch release.
- **Done when**: Mechanical checks pass and slow-motion press/release confirms tactile `scale(0.97)` feedback within `140ms`.
