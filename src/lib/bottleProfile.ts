/**
 * 2D silhouettes for lathed glass bottles. A profile is a list of
 * [radius, y] points from the bottom centre to the top centre.
 */

export type ProfilePoint = readonly [number, number];

const AXIS_EPSILON = 0.0001;

/**
 * Right half of a superellipse |x/a|^n + |(y-b)/b|^n = 1, giving rounded-box
 * silhouettes: n=2 is an ellipse, larger n gets squarer shoulders.
 */
export function superellipseProfile(
  a: number,
  b: number,
  n: number,
  segments: number,
): ProfilePoint[] {
  const points: ProfilePoint[] = [];
  for (let s = 0; s <= segments; s++) {
    const theta = -Math.PI / 2 + (Math.PI * s) / segments;
    const c = Math.cos(theta);
    const sn = Math.sin(theta);
    const r = a * Math.pow(Math.abs(c), 2 / n);
    const y = b + b * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / n);
    points.push([Math.max(AXIS_EPSILON, r), y]);
  }
  return points;
}

/** Straight-sided profile with chamfered shoulders (used for faceted glass). */
export function chamferedProfile(radius: number, height: number, chamfer: number): ProfilePoint[] {
  return [
    [AXIS_EPSILON, 0],
    [radius - chamfer, 0],
    [radius, chamfer],
    [radius, height - chamfer],
    [radius - chamfer, height],
    [AXIS_EPSILON, height],
  ];
}

export function profileHeight(profile: readonly ProfilePoint[]): number {
  return profile.reduce((max, [, y]) => Math.max(max, y), 0);
}

/** Scales a profile around the axis and shifts it vertically. */
export function scaleProfile(
  profile: readonly ProfilePoint[],
  radiusScale: number,
  heightScale: number,
  offsetY: number,
): ProfilePoint[] {
  return profile.map(([r, y]) => [Math.max(AXIS_EPSILON, r * radiusScale), y * heightScale + offsetY]);
}

/**
 * Cuts a profile at `maxY` (the liquid's fill line) and closes it with a flat
 * top, interpolating the exact crossing point.
 */
export function clipProfileAt(profile: readonly ProfilePoint[], maxY: number): ProfilePoint[] {
  const result: ProfilePoint[] = [];
  for (let i = 0; i < profile.length; i++) {
    const [r, y] = profile[i];
    if (y <= maxY) {
      result.push([r, y]);
      continue;
    }
    const prev = profile[i - 1];
    if (prev && prev[1] < maxY) {
      const t = (maxY - prev[1]) / (y - prev[1]);
      result.push([prev[0] + (r - prev[0]) * t, maxY]);
    }
    break;
  }
  result.push([AXIS_EPSILON, maxY]);
  return result;
}
