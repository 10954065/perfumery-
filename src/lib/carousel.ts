/**
 * Home carousel geometry: ten bottles on a diagonal arc that rises from
 * bottom-left to top-right. `u` is the continuous carousel offset measured in
 * bottle slots; bottle `i` is centred when u === i (mod count).
 */
import { clamp, wrap } from "./math";

export interface CarouselLayout {
  spacingX: number;
  rise: number;
  bow: number;
  centerX: number;
  centerY: number;
  baseHeight: number;
}

export interface SlotPose {
  x: number;
  y: number;
  height: number;
  rotY: number;
  rotZ: number;
  depth: number;
  visible: boolean;
}

const VISIBLE_RANGE = 3.2;
const MOBILE_BREAKPOINT = 760;

/** Signed distance (in slots) of bottle `index` from the centre, wrapped. */
export function wrappedOffset(index: number, u: number, count: number): number {
  return wrap(index - u, -count / 2, count / 2);
}

/** Size falloff away from the centre: 1 at the centre, ~0.62 far out. */
export function falloff(distance: number): number {
  return 0.62 + 0.38 * Math.exp(-Math.abs(distance) * 1.35);
}

export function slotPose(d: number, layout: CarouselLayout): SlotPose {
  const distance = Math.abs(d);
  return {
    x: layout.centerX + d * layout.spacingX,
    y: layout.centerY - d * layout.rise + d * d * layout.bow,
    height: layout.baseHeight * falloff(distance),
    rotY: clamp(d, -2.5, 2.5) * 0.55,
    rotZ: -clamp(d, -3, 3) * 0.05,
    depth: distance,
    visible: distance < VISIBLE_RANGE,
  };
}

/** Index of the bottle closest to the centre for offset `u`. */
export function nearestIndex(u: number, count: number): number {
  return wrap(Math.round(u), 0, count);
}

/** The offset value nearest to `u` that centres bottle `index`. */
export function offsetForIndex(index: number, u: number, count: number): number {
  return u + wrappedOffset(index, u, count);
}

export function layoutFor(viewportWidth: number, viewportHeight: number): CarouselLayout {
  if (viewportWidth < MOBILE_BREAKPOINT) {
    return {
      spacingX: viewportWidth * 0.62,
      rise: viewportHeight * 0.07,
      bow: 0,
      centerX: viewportWidth / 2,
      centerY: viewportHeight * 0.43,
      baseHeight: viewportHeight * 0.36,
    };
  }
  return {
    spacingX: viewportWidth * 0.29,
    rise: viewportHeight * 0.15,
    bow: viewportHeight * 0.004,
    centerX: viewportWidth / 2,
    centerY: viewportHeight * 0.47,
    baseHeight: viewportHeight * 0.5,
  };
}
