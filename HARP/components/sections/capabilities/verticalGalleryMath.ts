/**
 * Pure geometry and scroll-linked interpolation math for the Vertical Product Gallery
 * (adapted from the cmsverticalgallery layout contract).
 *
 * Keeps visible whitespace between adjacent clipped frames constant while the active
 * center frame smoothly expands from inset(20% 18.5%) -> inset(0px), and shifts internal
 * parallax media and flanking index labels across the active transition.
 */

export const GALLERY_CARD_ASPECT = 2.07; // 601.4 / 290.53 editorial landscape proportion
export const GALLERY_STICKY_TOP_PX = 92; // Clears desktop SiteNav / DynamicIslandNav bottom edge (~82px + 10px breathing room)
export const GALLERY_STEP_SCROLL_PX = 340; // Single-scroll travel per product transition

export interface TrackScrollBounds {
  startY: number;
  endY: number;
  range: number;
}

/** Computes page scroll start/end bounds for a sticky vertical gallery runway. */
export function computeTrackScrollBounds(
  trackPageTop: number,
  trackHeight: number,
  viewportHeight: number,
  stickyTop = GALLERY_STICKY_TOP_PX,
): TrackScrollBounds {
  const startY = trackPageTop - stickyTop;
  const endY = trackPageTop + trackHeight - viewportHeight;
  const range = Math.max(0, endY - startY);
  return { startY, endY, range };
}

/** Maps current window scrollY into normalized [0, 1] gallery runway progress. */
export function scrollProgressForY(scrollY: number, startY: number, range: number): number {
  if (range <= 0) return 0;
  return Math.max(0, Math.min(1, (scrollY - startY) / range));
}

export interface GalleryMetrics {
  stageWidth: number;
  stageHeight: number;
  cardWidth: number;
  cardHeight: number;
  galleryCenterX: number;
  galleryCenterY: number;
  inactiveInsetY: number;
  inactiveInsetX: number;
  cardGap: number;
  leftColumnLeft: number;
  leftColumnMaxWidth: number;
}

export interface ProjectedGallerySlot {
  slotIndex: number;
  itemIndex: number;
  relDelta: number;
  activeWeight: number;
  visible: boolean;
  cardY: number;
  clipPath: string;
  mediaScale: number;
  mediaShiftY: number;
  leftNumeralX: number;
  leftNumeralY: number;
  leftNumeralOpacity: number;
  rightNumeralX: number;
  rightNumeralY: number;
  rightNumeralOpacity: number;
  zIndex: number;
}

export function positiveMod(value: number, mod: number): number {
  if (mod <= 0) return 0;
  return ((value % mod) + mod) % mod;
}

export function wrappedDelta(slotIndex: number, pos: number, totalSlots: number): number {
  let d = positiveMod(slotIndex - pos, totalSlots);
  if (d > totalSlots / 2) d -= totalSlots;
  return d;
}

/**
 * Repeats catalog entries into enough cyclic slots so desktop viewports render at least 9+
 * frames along the vertical track without blank ends during infinite wheel/drag wrap.
 */
export function getGallerySlotCount(itemCount: number, minSlots = 12): number {
  if (itemCount <= 0) return 0;
  const cycles = Math.max(2, Math.ceil(minSlots / itemCount));
  return itemCount * cycles;
}

export function computeGalleryMetrics(stageWidth: number, stageHeight: number): GalleryMetrics {
  const safeW = Math.max(320, stageWidth);
  const safeH = Math.max(420, stageHeight);

  // Asymmetric 2-column geometry (desktop >= 810px): gallery column sits around ~61% X
  const cardWidth = Math.max(360, Math.min(safeW * 0.56, 660));
  const cardHeight = cardWidth / GALLERY_CARD_ASPECT;

  // Keep left title list comfortably left of the unclipped active card left edge
  const horizontalMargin = Math.max(24, Math.min(48, safeW * 0.03));
  const galleryCenterX = Math.max(safeW * 0.61, horizontalMargin + 220 + cardWidth / 2);
  const clampedCenterX = Math.min(galleryCenterX, safeW - cardWidth / 2 - horizontalMargin);
  const galleryCenterY = safeH * 0.5;

  const inactiveInsetY = cardHeight * 0.201;
  const inactiveInsetX = cardWidth * 0.185;
  const cardGap = Math.max(14, cardHeight * 0.055);

  const activeLeftEdge = clampedCenterX - cardWidth / 2;
  const leftColumnLeft = horizontalMargin;
  const leftColumnMaxWidth = Math.max(140, activeLeftEdge - leftColumnLeft - 52);

  return {
    stageWidth: safeW,
    stageHeight: safeH,
    cardWidth,
    cardHeight,
    galleryCenterX: clampedCenterX,
    galleryCenterY,
    inactiveInsetY,
    inactiveInsetX,
    cardGap,
    leftColumnLeft,
    leftColumnMaxWidth,
  };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Projects an individual cyclic slot along the vertical track:
 * computes card center offset, smooth clip-path inset, internal parallax Y,
 * and cross-fading left/right ordinal labels.
 */
export function projectGallerySlot(
  slotIndex: number,
  pos: number,
  totalSlots: number,
  itemCount: number,
  metrics: GalleryMetrics,
  reducedMotion = false,
): ProjectedGallerySlot {
  const rel = wrappedDelta(slotIndex, pos, totalSlots);
  const absRel = Math.abs(rel);

  // Smooth transition weight [0..1] peaking sharply when centered on the active row
  const activeWeight = smoothstep(0.85, 0, absRel);
  const inactiveWeight = 1 - activeWeight;

  const curInsetY = metrics.inactiveInsetY * inactiveWeight;
  const curInsetX = metrics.inactiveInsetX * inactiveWeight;

  // Constant visible gap between neighboring card edges even as active card unclips
  const inactiveVisibleH = metrics.cardHeight - 2 * metrics.inactiveInsetY;
  const baseStep = inactiveVisibleH + metrics.cardGap;
  const expandPush =
    (absRel < 1 ? Math.sin((rel * Math.PI) / 2) : rel < 0 ? -1 : 1) * metrics.inactiveInsetY;
  const cardY = rel * baseStep + expandPush;

  // Parallax media scale (1 -> 1.09) + distance Y shift inside clipped frame
  const mediaScale = reducedMotion ? 1 : 1 + 0.09 * inactiveWeight;
  const maxParallax = Math.min(26, metrics.cardHeight * 0.09);
  const rawShiftY = reducedMotion
    ? 0
    : Math.max(-maxParallax, Math.min(maxParallax, -rel * (metrics.cardHeight * 0.036)));
  const mediaShiftY = rawShiftY === 0 ? 0 : rawShiftY;

  const visible = Math.abs(cardY) < metrics.stageHeight * 0.5 + metrics.cardHeight * 0.9;

  // Active numeral sits outside bottom-left of unclipped frame; inactive sits outside bottom-right of clipped window
  const leftNumeralX = -(metrics.cardWidth / 2) - 12;
  const leftNumeralY = metrics.cardHeight / 2;
  const rightNumeralX = metrics.cardWidth / 2 - curInsetX + 12;
  const rightNumeralY = metrics.cardHeight / 2 - curInsetY;

  return {
    slotIndex,
    itemIndex: positiveMod(slotIndex, itemCount),
    relDelta: rel,
    activeWeight,
    visible,
    cardY,
    clipPath: `inset(${curInsetY.toFixed(2)}px ${curInsetX.toFixed(2)}px)`,
    mediaScale,
    mediaShiftY,
    leftNumeralX,
    leftNumeralY,
    leftNumeralOpacity: Number(smoothstep(0.35, 0.9, activeWeight).toFixed(3)),
    rightNumeralX,
    rightNumeralY,
    rightNumeralOpacity: Number(smoothstep(0.15, 0.75, inactiveWeight).toFixed(3)),
    zIndex: Math.round(5 + activeWeight * 15),
  };
}
