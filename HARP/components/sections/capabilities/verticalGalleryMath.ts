/**
 * Pure geometry, row-list layout, and scroll/drag interpolation math for the Vertical Product Gallery
 * (adapted from the cmsverticalgallery Framer physics contract).
 *
 * Keeps visible whitespace between adjacent clipped frames constant while the active
 * center frame smoothly expands from inset(20.1% 18.5%) -> inset(0px), shifts internal
 * parallax media and flanking index labels across the active transition, and breathes
 * the left index list continuously with the active spring coordinate.
 */

export const GALLERY_CARD_ASPECT = 2.07; // 601.4 / 290.53 editorial landscape proportion
export const MOBILE_GALLERY_CARD_ASPECT = 1.85; // Slightly taller editorial ratio for compact mobile frames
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
  cardStepPx: number;
  stackHeight: number;
  leftColumnLeft: number;
  leftColumnMaxWidth: number;
  isMobile: boolean;
  isTablet: boolean;
}

export interface ProjectedGallerySlot {
  slotIndex: number;
  itemIndex: number;
  relDelta: number;
  activeWeight: number;
  visible: boolean;
  cardOpacity: number;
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

export interface ProjectedIndexRow {
  itemIndex: number;
  weight: number;
  scale: number;
  height: number;
  y: number;
  rowOpacity: number;
  restOpacity: number;
  focusOpacity: number;
}

export interface IndexRowLayout {
  rows: ProjectedIndexRow[];
  totalHeight: number;
  focusRowHeight: number;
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
 * Computes the shortest integer target along the infinite cyclic track
 * from `currentPos` to `targetItemIdx`.
 */
export function shortestCyclicTarget(
  currentPos: number,
  targetItemIdx: number,
  itemCount: number,
): number {
  if (itemCount <= 1) return 0;
  const snappedBase = Math.round(currentPos);
  const currentItem = positiveMod(snappedBase, itemCount);
  const delta = wrappedDelta(positiveMod(targetItemIdx, itemCount), currentItem, itemCount);
  return snappedBase + delta;
}

/**
 * Repeats catalog entries into enough cyclic slots so desktop viewports render at least 12
 * frames along the vertical track without blank ends, while keeping small filtered sets unique.
 */
export function getGallerySlotCount(itemCount: number, minSlots = 12): number {
  if (itemCount <= 0) return 0;
  if (itemCount <= 2) return itemCount;
  const cycles = Math.max(2, Math.ceil(minSlots / itemCount));
  return itemCount * cycles;
}

export interface GalleryFilterOption {
  id: string;
  label: string;
  count: number;
}

/** Derives honest UI filter pills from verified catalog tags or contiguous slot series. */
export function buildGalleryFilterOptions(
  items: ReadonlyArray<{ index: string; tag?: string }>,
): { mode: "tag" | "slot"; options: GalleryFilterOption[] } {
  const tags = Array.from(
    new Set(
      items
        .map((it) => it.tag?.trim() ?? "")
        .filter((tag) => tag.length > 0 && tag.toUpperCase() !== "TBD"),
    ),
  );

  if (tags.length > 1) {
    return {
      mode: "tag",
      options: [
        { id: "all", label: "All Systems", count: items.length },
        ...tags.map((tag) => ({
          id: `tag:${tag}`,
          label: tag,
          count: items.filter((it) => (it.tag?.trim() ?? "") === tag).length,
        })),
      ],
    };
  }

  if (items.length <= 2) {
    return {
      mode: "slot",
      options: [{ id: "all", label: "All Systems", count: items.length }],
    };
  }

  const mid = Math.ceil(items.length / 2);
  return {
    mode: "slot",
    options: [
      { id: "all", label: "All Systems", count: items.length },
      { id: `range:0-${mid}`, label: `Series 01–${String(mid).padStart(2, "0")}`, count: mid },
      {
        id: `range:${mid}-${items.length}`,
        label: `Series ${String(mid + 1).padStart(2, "0")}–${String(items.length).padStart(2, "0")}`,
        count: items.length - mid,
      },
    ],
  };
}

export function computeGalleryMetrics(stageWidth: number, stageHeight: number): GalleryMetrics {
  const safeW = Math.max(320, stageWidth);
  const safeH = Math.max(320, stageHeight);

  const isMobile = safeW < 810;
  const isTablet = safeW >= 810 && safeW < 1100;

  if (isMobile) {
    const horizontalMargin = Math.max(16, Math.min(28, safeW * 0.045));
    const cardWidth = Math.max(230, Math.min(safeW - horizontalMargin * 2 - 44, 520));
    const cardHeight = cardWidth / MOBILE_GALLERY_CARD_ASPECT;
    const inactiveInsetY = cardHeight * 0.19;
    const inactiveInsetX = cardWidth * 0.145;
    const cardGap = Math.max(10, cardHeight * 0.06);
    const inactiveVisibleH = cardHeight - 2 * inactiveInsetY;
    const cardStepPx = inactiveVisibleH + cardGap;
    const stackHeight = Math.min(safeH, cardHeight + 2 * (inactiveVisibleH + cardGap));

    return {
      stageWidth: safeW,
      stageHeight: safeH,
      cardWidth,
      cardHeight,
      galleryCenterX: safeW * 0.5,
      galleryCenterY: safeH * 0.5,
      inactiveInsetY,
      inactiveInsetX,
      cardGap,
      cardStepPx,
      stackHeight,
      leftColumnLeft: horizontalMargin,
      leftColumnMaxWidth: safeW - horizontalMargin * 2,
      isMobile: true,
      isTablet: false,
    };
  }

  if (isTablet) {
    const leftBlockWidth = 248;
    const minGap = 48;
    const cardWidth = Math.max(
      340,
      Math.min(safeW - leftBlockWidth - minGap, safeH * 0.54 * GALLERY_CARD_ASPECT, 560),
    );
    const cardHeight = cardWidth / GALLERY_CARD_ASPECT;
    const outerMargin = Math.max(0, Math.round((safeW - (leftBlockWidth + minGap + cardWidth)) / 2));
    const leftColumnLeft = outerMargin;
    const galleryCenterX = safeW - outerMargin - cardWidth / 2;
    const inactiveInsetY = cardHeight * 0.201;
    const inactiveInsetX = cardWidth * 0.185;
    const cardGap = Math.max(12, cardHeight * 0.055);
    const inactiveVisibleH = cardHeight - 2 * inactiveInsetY;
    const cardStepPx = inactiveVisibleH + cardGap;
    const stackHeight = Math.min(safeH, cardHeight + 2 * (inactiveVisibleH + cardGap));
    const activeLeftEdge = galleryCenterX - cardWidth / 2;

    return {
      stageWidth: safeW,
      stageHeight: safeH,
      cardWidth,
      cardHeight,
      galleryCenterX,
      galleryCenterY: safeH * 0.5,
      inactiveInsetY,
      inactiveInsetX,
      cardGap,
      cardStepPx,
      stackHeight,
      leftColumnLeft,
      leftColumnMaxWidth: Math.min(leftBlockWidth, Math.max(200, activeLeftEdge - leftColumnLeft - 44)),
      isMobile: false,
      isTablet: true,
    };
  }

  // Desktop (>= 1100px): fill container-x generously with equal left & right outer margins
  const leftBlockWidth = safeW >= 1320 ? 390 : 340;
  const minGap = safeW >= 1320 ? 72 : 56;
  const maxByHeight = Math.min(920, safeH * 0.58 * GALLERY_CARD_ASPECT);
  const cardWidth = Math.max(460, Math.min(safeW - leftBlockWidth - minGap, maxByHeight));
  const cardHeight = cardWidth / GALLERY_CARD_ASPECT;

  const outerMargin = Math.max(0, Math.round((safeW - (leftBlockWidth + minGap + cardWidth)) / 2));
  const leftColumnLeft = outerMargin;
  const galleryCenterX = safeW - outerMargin - cardWidth / 2;
  const inactiveInsetY = cardHeight * 0.201;
  const inactiveInsetX = cardWidth * 0.185;
  const cardGap = Math.max(14, cardHeight * 0.055);
  const inactiveVisibleH = cardHeight - 2 * inactiveInsetY;
  const cardStepPx = inactiveVisibleH + cardGap;
  const stackHeight = Math.min(safeH, cardHeight + 2 * (inactiveVisibleH + cardGap));

  const activeLeftEdge = galleryCenterX - cardWidth / 2;
  const leftColumnMaxWidth = Math.min(leftBlockWidth, Math.max(245, activeLeftEdge - leftColumnLeft - 48));

  return {
    stageWidth: safeW,
    stageHeight: safeH,
    cardWidth,
    cardHeight,
    galleryCenterX,
    galleryCenterY: safeH * 0.5,
    inactiveInsetY,
    inactiveInsetX,
    cardGap,
    cardStepPx,
    stackHeight,
    leftColumnLeft,
    leftColumnMaxWidth,
    isMobile: false,
    isTablet: false,
  };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Projects an individual cyclic slot along the vertical track:
 * computes card center offset, smooth clip-path inset, subtle outer opacity fade,
 * internal parallax Y, and cross-fading left/right ordinal labels.
 */
export function projectGallerySlot(
  slotIndex: number,
  pos: number,
  totalSlots: number,
  itemCount: number,
  metrics: GalleryMetrics,
  reducedMotion = false,
): ProjectedGallerySlot {
  const rel = itemCount <= 2 ? slotIndex - pos : wrappedDelta(slotIndex, pos, totalSlots);
  const absRel = Math.abs(rel);

  // Smooth transition weight [0..1] peaking sharply when centered on the active row
  const activeWeight = smoothstep(0.85, 0, absRel);
  const inactiveWeight = 1 - activeWeight;

  const curInsetY = metrics.inactiveInsetY * inactiveWeight;
  const curInsetX = metrics.inactiveInsetX * inactiveWeight;

  // Constant visible gap between neighboring card edges even as active card unclips
  const baseStep = metrics.cardStepPx;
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

  // Imperceptible perimeter fade so outer frames recede smoothly without harsh white bars
  const cardOpacity = Number((1 - smoothstep(1.15, 2.35, absRel)).toFixed(3));
  const visible =
    cardOpacity > 0.01 &&
    Math.abs(cardY) < metrics.stageHeight * 0.5 + metrics.cardHeight * 0.9;

  // Symmetric corner numerals track the clipped frame bottom corners smoothly
  const numeralGap = metrics.isMobile ? 8 : 12;
  const leftNumeralX = -(metrics.cardWidth / 2 - curInsetX + numeralGap);
  const leftNumeralY = metrics.cardHeight / 2 - curInsetY;
  const rightNumeralX = metrics.cardWidth / 2 - curInsetX + numeralGap;
  const rightNumeralY = metrics.cardHeight / 2 - curInsetY;

  return {
    slotIndex,
    itemIndex: positiveMod(slotIndex, itemCount),
    relDelta: rel,
    activeWeight,
    visible,
    cardOpacity,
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

/**
 * Computes continuous Framer-style per-row scale, height, Y offset, distance fade,
 * and rest/focus cross-fade opacities so the left index breathes smoothly with `pos`.
 */
export function computeIndexRowLayout(
  itemCount: number,
  pos: number,
  availableHeight = 320,
  restScale = 0.8,
): IndexRowLayout {
  if (itemCount <= 0) return { rows: [], totalHeight: 0, focusRowHeight: 40 };

  const activeFloat = positiveMod(pos, itemCount);
  const rowGap = itemCount > 6 ? 3 : 6;
  const maxFocusH = 42;
  const rawPerItemBudget =
    (availableHeight - rowGap * Math.max(0, itemCount - 1)) /
    Math.max(1, itemCount * restScale + (1 - restScale));
  const focusRowHeight = Math.max(24, Math.min(maxFocusH, rawPerItemBudget));

  const interim = Array.from({ length: itemCount }, (_, idx) => {
    const delta = itemCount > 1 ? wrappedDelta(idx, activeFloat, itemCount) : 0;
    const absDelta = Math.abs(delta);
    const weight = itemCount === 1 ? 1 : smoothstep(0.85, 0, absDelta);
    const scale = restScale + (1 - restScale) * weight;
    const height = focusRowHeight * scale;
    const rowOpacity =
      itemCount <= 1 ? 1 : Number((1 - smoothstep(0.55, 2.8, absDelta) * 0.42).toFixed(3));
    return {
      itemIndex: idx,
      weight,
      scale,
      height,
      rowOpacity,
      restOpacity: Number((1 - weight).toFixed(3)),
      focusOpacity: Number(weight.toFixed(3)),
    };
  });

  const totalHeight =
    interim.reduce((sum, r) => sum + r.height, 0) + rowGap * Math.max(0, itemCount - 1);

  let cursorY = 0;
  const rows: ProjectedIndexRow[] = interim.map((r) => {
    const y = cursorY;
    cursorY += r.height + rowGap;
    return { ...r, y };
  });

  return { rows, totalHeight, focusRowHeight };
}
