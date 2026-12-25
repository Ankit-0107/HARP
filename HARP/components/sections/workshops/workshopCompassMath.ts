/**
 * Pure polar geometry, tick path generation, active threshold, and orbiting
 * numeral math for the Precept-style WorkshopCompass scroll dial.
 */

export const COMPASS_STEP_DEG = 24;
export const COMPASS_RADIUS_VH_RATIO = 0.78;
export const COMPASS_APEX_DESKTOP_RATIO = 0.30;
export const COMPASS_APEX_MOBILE_RATIO = 0.10;
export const COMPASS_BRACKET_HALF_DEG = 12;

export interface CompassGeometry {
  width: number;
  height: number;
  isMobile: boolean;
  radius: number;
  apexX: number;
  cx: number;
  cy: number;
}

export interface OrbitNumeralPose {
  x: number;
  y: number;
  relativeDeg: number;
  tiltDeg: number;
  opacity: number;
  visible: boolean;
}

export interface DegreeMarkerPose {
  deg: number;
  x: number;
  y: number;
  label: string;
}

export function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Computes responsive compass circle center, radius, and apex reticle coordinates. */
export function computeCompassGeometry(width: number, height: number): CompassGeometry {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const isMobile = safeW < 640;
  const radius = safeH * COMPASS_RADIUS_VH_RATIO;
  const apexX = isMobile
    ? safeW * COMPASS_APEX_MOBILE_RATIO
    : Math.min(safeW * COMPASS_APEX_DESKTOP_RATIO, 440);
  const cy = safeH * 0.5;
  return {
    width: safeW,
    height: safeH,
    isMobile,
    radius,
    apexX,
    cx: apexX - radius,
    cy,
  };
}

/** Maps normalized scroll progress [0..1] to discrete active step index (0..count-1). */
export function getCompassActiveIndex(progress: number, count: number): number {
  if (count <= 1) return 0;
  const p = clamp(progress, 0, 1);
  return Math.min(count - 1, Math.max(0, Math.round(p * (count - 1))));
}

/** Computes target scroll progress [0..1] for stepping directly to index `k`. */
export function getStepProgress(index: number, count: number): number {
  if (count <= 1) return 0;
  return clamp(index / (count - 1), 0, 1);
}

/** Returns point `(x, y)` on circle of radius `r` at angle `deg` (0° = 3 o'clock apex). */
export function polarPoint(cx: number, cy: number, r: number, deg: number): { x: number; y: number } {
  const rad = degToRad(deg);
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

/**
 * Generates a single compound SVG path string of radial ticks across `[startDeg, endDeg]`
 * (minor 0.5° = 2.5px, mid 2.5° = 6px, major 5° = 12px) to keep DOM node count tiny.
 */
export function buildTickPath(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  endDeg: number,
): string {
  const parts: string[] = [];
  const startStep = Math.round(startDeg * 2);
  const endStep = Math.round(endDeg * 2);

  for (let s = startStep; s <= endStep; s++) {
    const deg = s / 2;
    const isMajor = s % 10 === 0;
    const isMid = !isMajor && s % 5 === 0;
    const len = isMajor ? 12 : isMid ? 6 : 2.5;
    const pOut = polarPoint(cx, cy, radius, deg);
    const pIn = polarPoint(cx, cy, radius - len, deg);
    parts.push(`M${pOut.x.toFixed(1)},${pOut.y.toFixed(1)}L${pIn.x.toFixed(1)},${pIn.y.toFixed(1)}`);
  }
  return parts.join("");
}

/** Generates an SVG circular arc path between `startDeg` and `endDeg`. */
export function buildArcPath(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  endDeg: number,
): string {
  if (Math.abs(endDeg - startDeg) < 0.05) return "";
  const p0 = polarPoint(cx, cy, radius, startDeg);
  const p1 = polarPoint(cx, cy, radius, endDeg);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  const sweep = endDeg > startDeg ? 1 : 0;
  return `M${p0.x.toFixed(1)},${p0.y.toFixed(1)}A${radius.toFixed(1)},${radius.toFixed(1)} 0 ${largeArc} ${sweep} ${p1.x.toFixed(1)},${p1.y.toFixed(1)}`;
}

/** Computes an SVG L-shaped reticle bracket positioned on the arc at `deg`. */
export function buildReticleBracketPath(
  cx: number,
  cy: number,
  radius: number,
  deg: number,
  isUpper: boolean,
): string {
  const dir = isUpper ? 1 : -1;
  const corner = polarPoint(cx, cy, radius + 4, deg);
  const rad = degToRad(deg);
  const tx = -Math.sin(rad) * dir;
  const ty = Math.cos(rad) * dir;
  const nx = -Math.cos(rad);
  const ny = -Math.sin(rad);
  const pVert = { x: corner.x + tx * 9, y: corner.y + ty * 9 };
  const pHoriz = { x: corner.x + nx * 16, y: corner.y + ny * 16 };
  return `M${pVert.x.toFixed(1)},${pVert.y.toFixed(1)}L${corner.x.toFixed(1)},${corner.y.toFixed(1)}L${pHoriz.x.toFixed(1)},${pHoriz.y.toFixed(1)}`;
}

/** Evaluates orbiting outer numeral position, half-angle tilt, and center fade-out opacity. */
export function computeOrbitNumeralPose(
  stepIndex: number,
  rotationDeg: number,
  geom: CompassGeometry,
  stepDeg = COMPASS_STEP_DEG,
): OrbitNumeralPose {
  const relativeDeg = stepIndex * stepDeg + rotationDeg;
  const absDeg = Math.abs(relativeDeg);
  const innerRadius = geom.radius - 66;
  const pt = polarPoint(geom.cx, geom.cy, innerRadius, relativeDeg);

  // Fade out smoothly inside ±8° as the numeral hands off to the center odometer drum.
  const fade = clamp((absDeg - 5) / 7, 0, 1);
  const opacity = absDeg > 58 ? 0 : fade * 0.48;

  return {
    x: pt.x,
    y: pt.y,
    relativeDeg,
    tiltDeg: relativeDeg * 0.5,
    opacity,
    visible: absDeg <= 62 && opacity > 0.01,
  };
}

/** Evaluates horizontal-reading degree label coordinates placed outside the arc at 25° intervals. */
export function computeDegreeMarkers(
  geom: CompassGeometry,
  degrees: number[] = [-25, 0, 25, 50, 75, 100],
): DegreeMarkerPose[] {
  const labelRadius = geom.radius + 26;
  return degrees.map((deg) => {
    const pt = polarPoint(geom.cx, geom.cy, labelRadius, deg);
    return {
      deg,
      x: pt.x,
      y: pt.y,
      label: `${Math.abs(deg)}°`,
    };
  });
}
