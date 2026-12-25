/**
 * Pure scroll-progress mapping helpers for the scroll-driven
 * expanding/collapsing Core Systems cards on product detail pages.
 */

export interface SystemScrollState {
  activeIndex: number;
  segmentProgress: number;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Splits normalized scroll progress [0..1] evenly across `count` cards.
 * Returns the active expanded card index and how far (0..1) the user has
 * scrolled through that card's progress slice.
 */
export function getSystemScrollState(progress: number, count: number): SystemScrollState {
  if (count <= 1) {
    return { activeIndex: 0, segmentProgress: clamp01(progress) };
  }
  const p = clamp01(progress);
  const scaled = p * count;
  const activeIndex = Math.min(count - 1, Math.floor(scaled));
  const rawSegment = scaled - activeIndex;
  // At exact progress === 1, keep the final card bar filled at 100%.
  const segmentProgress = p >= 1 ? 1 : clamp01(rawSegment);
  return { activeIndex, segmentProgress };
}

/**
 * Computes scroll progress [0..1] that lands inside card `index`'s slice
 * when a user clicks a collapsed card or triggers it via keyboard.
 */
export function getSystemJumpProgress(index: number, count: number): number {
  if (count <= 1) return 0;
  const clamped = Math.max(0, Math.min(count - 1, Math.round(index)));
  // Land slightly inside the slice so rounding always activates the clicked card.
  return clamp01((clamped + 0.15) / count);
}
