# 002 — Add tactile :active press feedback to HexProductCard and Request Custom Specs CTA

- **Status**: DONE
- **Commit**: 7218516
- **Severity**: MEDIUM
- **Category**: Physicality & origin / Accessibility
- **Estimated scope**: 2 files (`components/sections/capabilities/HexProductCard.tsx`, `components/sections/capabilities/HexProductShowcase.tsx`), small

## Problem

On `/capabilities` (Products), clicking or tapping a hexagonal product card (`HexProductCard`) or the `Request Custom Specs` CTA triggers navigation with zero `:active` press response. `HexProductCard` only animates its clipped inner container (`duration-700`) and image zoom (`duration-[1200ms]`) on hover; tapping on touchscreens or clicking on desktop gives no immediate tactile acknowledgment on the outer polygon frame.

```tsx
// components/sections/capabilities/HexProductCard.tsx:48-53 — current
  return (
    <div className={cn("relative w-full max-w-[430px] justify-self-center", className)}>
      <Link
        href={`/capabilities/${item.slug}`}
        className="group relative block aspect-[200/230] w-full outline-none"
        aria-label={`${item.index} — ${item.title}`}
      >
```

```tsx
// components/sections/capabilities/HexProductShowcase.tsx:38-44 — current
          <Link
            href="/contact?topic=products"
            className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full border border-white/25 px-5 font-mono text-[11px] uppercase tracking-[0.05em] text-white transition-colors hover:border-accent hover:bg-accent hover:text-ink md:self-auto"
          >
            Request Custom Specs
            <ArrowUpRight className="size-3.5" />
          </Link>
```

## Target

- Pressing a hexagonal `<Link>` depresses the entire card (both outer SVG stroke frame and clipped polygon face together) cleanly via `transform: scale(0.985)` over `150ms cubic-bezier(0.16, 1, 0.3, 1)` (`ease-expo`).
- Pressing `Request Custom Specs` depresses via `transform: scale(0.97)` over `150ms cubic-bezier(0.16, 1, 0.3, 1)`.
- Hover-only transforms/colors on `Request Custom Specs` and `HexProductCard` text underline/accent traces are guarded with `[@media(hover:hover)]:` to prevent sticky hover on mobile tap.
- Under `prefers-reduced-motion: reduce`, scale transitions become `scale(1)` with `active:opacity-85` over `120ms` (`motion-reduce:active:scale-100 motion-reduce:active:opacity-85 motion-reduce:duration-[120ms]`).

## Repo conventions to follow

- Shared easing curve token in `app/globals.css:28`: `--ease-expo: cubic-bezier(0.16, 1, 0.3, 1);` (`ease-expo` Tailwind utility).
- Touch-safe hover pattern in `components/sections/capabilities/HexProductCard.tsx:85`: `group-hover:[@media(hover:hover)]:scale-[0.985]`.
- Press feedback target range (`0.95–0.98` over `100–160ms`; full cards slightly subtler at `0.985` so large polygons don't jump visually).

## Steps

1. Open `harp-next/components/sections/capabilities/HexProductCard.tsx`. At line 51, add GPU-composited `:active` transform transition classes directly to `<Link>`:
   ```tsx
      <Link
        href={`/capabilities/${item.slug}`}
        className="group relative block aspect-[200/230] w-full outline-none transition-[transform,opacity] duration-[150ms] ease-expo active:scale-[0.985] motion-reduce:active:scale-100 motion-reduce:active:opacity-85 motion-reduce:duration-[120ms]"
        aria-label={`${item.index} — ${item.title}`}
      >
   ```
   Also gate the outer SVG stroke highlight and inner CTA color shift behind pointer-hover/focus (`group-focus-visible:` stays active for keyboard focus; prefix `group-hover:` on SVG/CTA hover classes with `group-hover:[@media(hover:hover)]:` if not already gated, at lines 64, 71, 95, 101, 105, 128, 130).
2. Open `harp-next/components/sections/capabilities/HexProductShowcase.tsx`. At lines 38–44, update `Request Custom Specs` `<Link>` classes to add `:active` detent and touch-safe hover gating:
   ```tsx
          <Link
            href="/contact?topic=products"
            className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full border border-white/25 px-5 font-mono text-[11px] uppercase tracking-[0.05em] text-white transition-[border-color,background-color,color,transform,opacity] duration-[150ms] ease-expo active:scale-[0.97] motion-reduce:active:scale-100 motion-reduce:active:opacity-85 motion-reduce:duration-[120ms] [@media(hover:hover)]:hover:border-accent [@media(hover:hover)]:hover:bg-accent [@media(hover:hover)]:hover:text-ink md:self-auto"
          >
            Request Custom Specs
            <ArrowUpRight className="size-3.5" />
          </Link>
   ```

## Boundaries

- Do NOT alter `HEX_CLIP` polygon coordinates or SVG `viewBox="0 0 200 230"` vertex geometry.
- Do NOT modify `HexBadge` (`HexProductCard.tsx:11-29`).
- Do NOT introduce stagger/entrance animations here (handled separately in Plan `004`).
- If lines in `HexProductCard.tsx` or `HexProductShowcase.tsx` have drifted from `7218516`, STOP and report.

## Verification

- **Mechanical**:
  - `npm --prefix harp-next run typecheck` → exits `0`
  - `npm --prefix harp-next run lint` → exits `0`
  - `npm --prefix harp-next run build` → succeeds cleanly
- **Feel check**:
  - Visit `/capabilities` at `1440×900` and `390×844`.
  - Press down on hex card `HEX-01` (`[TBD] Capability 1`): confirm both the SVG hex stroke and clipped polygon compress uniformly (`scale(0.985)`) with zero edge tear or clipping glitch inside `150ms`.
  - Press down on `Request Custom Specs`: confirm `scale(0.97)` response.
  - Set Chrome DevTools Animations playback to **10%** and verify smooth retargeting on rapid click/release.
  - Toggle `prefers-reduced-motion: reduce`: verify scale compression disables and gentle `opacity: 0.85` feedback triggers instead.
- **Done when**: Typecheck/lint/build pass and both hex cards and specs CTA provide clean `150ms` tactile feedback with zero sticky mobile hover.
