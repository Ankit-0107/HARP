/**
 * Pure geometry, infinite-ring wrapping, momentum physics, and 3D cylindrical
 * perspective projection math for the CurvedImageTicker canvas carousel.
 */

export const TICKER_DEFAULT_STRIP_COUNT = 14;
export const TICKER_CARD_ASPECT_DESKTOP = 4 / 5;
export const TICKER_CARD_ASPECT_MOBILE = 4 / 5;
export const TICKER_AUTO_SPEED_ITEMS_PER_SEC = 0.22; // Calm gallery drift (~4.5s per frame)
export const TICKER_FRICTION_PER_SEC = 4.2; // Exponential drag momentum decay

export interface TickerLayoutMetrics {
  stageWidth: number;
  stageHeight: number;
  cardWidth: number;
  cardHeight: number;
  cornerRadius: number;
  cylinderRadius: number;
  focalLength: number;
  angleStepRad: number;
  halfArcRad: number;
  maxVisibleAngleRad: number;
}

export interface ProjectedCylinderPoint {
  x: number;
  z: number;
  scale: number;
  halfHeight: number;
}

export interface ProjectedTickerCard {
  itemIndex: number;
  wrappedDelta: number;
  centerAngleRad: number;
  depthZ: number;
  shadeOpacity: number;
  focusWeight: number;
}

export interface ProjectedCardStrip {
  stripIndex: number;
  u0: number;
  u1: number;
  sx0: number;
  sx1: number;
  topY: number;
  botY: number;
  scale: number;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

/** Wraps an arbitrary floating index cleanly into [0, count). */
export function positiveMod(value: number, count: number): number {
  if (count <= 0 || !Number.isFinite(value)) return 0;
  return ((value % count) + count) % count;
}

/** Signed shortest wrapped delta from center to item in [-count/2, count/2). */
export function wrappedRingDelta(itemIndex: number, offset: number, count: number): number {
  if (count <= 0) return 0;
  let d = positiveMod(itemIndex - offset, count);
  if (d >= count / 2) d -= count;
  return d;
}

/** Computes responsive cylinder geometry fitted cleanly inside the stage bounds. */
export function computeTickerMetrics(stageWidth: number, stageHeight: number): TickerLayoutMetrics {
  const safeW = Math.max(1, stageWidth);
  const safeH = Math.max(1, stageHeight);
  const isMobile = safeW < 640;

  const aspect = isMobile ? TICKER_CARD_ASPECT_MOBILE : TICKER_CARD_ASPECT_DESKTOP;
  const maxCardW = isMobile ? safeW * 0.72 : safeW * 0.34;
  const rawCardH = isMobile ? clamp(safeH * 0.72, 260, 360) : clamp(safeH * 0.78, 300, 480);
  const cardWidth = Math.min(maxCardW, rawCardH * aspect);
  const cardHeight = cardWidth / aspect;
  const cornerRadius = isMobile ? 16 : 20;

  // Convex cylindrical arc bowing center card boldly forward and sweeping flanks back.
  const cylinderRadius = Math.max(isMobile ? safeW * 0.92 : safeW * 0.78, cardWidth * 2.5);
  const focalLength = cylinderRadius * 1.48;
  const gapMultiplier = isMobile ? 1.14 : 1.16;
  const angleStepRad = (cardWidth * gapMultiplier) / cylinderRadius;
  const halfArcRad = cardWidth / (2 * cylinderRadius);
  const maxVisibleAngleRad = Math.min(Math.PI * 0.46, Math.asin(clamp((safeW * 0.62) / cylinderRadius, 0.2, 0.98)) + halfArcRad * 2);

  return {
    stageWidth: safeW,
    stageHeight: safeH,
    cardWidth,
    cardHeight,
    cornerRadius,
    cylinderRadius,
    focalLength,
    angleStepRad,
    halfArcRad,
    maxVisibleAngleRad,
  };
}

/** Projects a cylinder angle `theta` (radians) onto 2D stage coordinates relative to center. */
export function projectCylinderPoint(
  theta: number,
  metrics: TickerLayoutMetrics,
): ProjectedCylinderPoint {
  const x3 = metrics.cylinderRadius * Math.sin(theta);
  const z3 = metrics.cylinderRadius * (1 - Math.cos(theta));
  const scale = metrics.focalLength / (metrics.focalLength + z3);
  return {
    x: x3 * scale,
    z: z3,
    scale,
    halfHeight: (metrics.cardHeight * 0.5) * scale,
  };
}

/** Returns visible cards sorted back-to-front (painter's order) around `offset`. */
export function computeVisibleCards(
  count: number,
  offset: number,
  metrics: TickerLayoutMetrics,
): ProjectedTickerCard[] {
  if (count <= 0) return [];
  const cards: ProjectedTickerCard[] = [];
  for (let i = 0; i < count; i++) {
    const delta = wrappedRingDelta(i, offset, count);
    const theta = delta * metrics.angleStepRad;
    if (Math.abs(theta) > metrics.maxVisibleAngleRad) continue;
    const depthZ = metrics.cylinderRadius * (1 - Math.cos(theta));
    const normTurn = clamp(1 - Math.cos(theta), 0, 1);
    const shadeOpacity = clamp(normTurn * 0.92, 0, 0.72);
    const focusWeight = clamp(1 - Math.abs(delta) / 1.25, 0, 1);
    cards.push({
      itemIndex: i,
      wrappedDelta: delta,
      centerAngleRad: theta,
      depthZ,
      shadeOpacity,
      focusWeight,
    });
  }
  cards.sort((a, b) => b.depthZ - a.depthZ);
  return cards;
}

/** Subdivides a single curved card into vertical perspective strips for smooth cylinder bending. */
export function computeCardStrips(
  centerAngleRad: number,
  metrics: TickerLayoutMetrics,
  stripCount = TICKER_DEFAULT_STRIP_COUNT,
): ProjectedCardStrip[] {
  const cx = metrics.stageWidth * 0.5;
  const cy = metrics.stageHeight * 0.48; // Slight upward optical balance clearing bottom caption bar
  const thStart = centerAngleRad - metrics.halfArcRad;
  const thEnd = centerAngleRad + metrics.halfArcRad;
  const strips: ProjectedCardStrip[] = [];

  for (let s = 0; s < stripCount; s++) {
    const u0 = s / stripCount;
    const u1 = (s + 1) / stripCount;
    const p0 = projectCylinderPoint(thStart + u0 * (thEnd - thStart), metrics);
    const p1 = projectCylinderPoint(thStart + u1 * (thEnd - thStart), metrics);
    const sx0 = cx + p0.x;
    const sx1 = cx + p1.x;
    if (sx1 <= sx0 || sx1 < -4 || sx0 > metrics.stageWidth + 4) continue;
    const avgHalfH = (p0.halfHeight + p1.halfHeight) * 0.5;
    strips.push({
      stripIndex: s,
      u0,
      u1,
      sx0,
      sx1,
      topY: cy - avgHalfH,
      botY: cy + avgHalfH,
      scale: (p0.scale + p1.scale) * 0.5,
    });
  }
  return strips;
}

/** Returns nearest discrete active index (0..count-1) for caption readout. */
export function getActiveCardIndex(offset: number, count: number): number {
  if (count <= 0) return 0;
  return positiveMod(Math.round(offset), count);
}

/** Applies exponential drag velocity decay for a single frame delta (seconds). */
export function decayVelocity(velocity: number, dtSec: number, friction = TICKER_FRICTION_PER_SEC): number {
  if (dtSec <= 0) return velocity;
  const next = velocity * Math.exp(-friction * dtSec);
  return Math.abs(next) < 0.002 ? 0 : next;
}
