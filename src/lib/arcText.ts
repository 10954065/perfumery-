/** Fitting text to circles and arcs: the home seal's rings and the arc ribbons. */

const DEG_PER_RAD = 180 / Math.PI;
/** Leave a hair of the circle for SVG textLength to even out, never to squeeze. */
const RING_FILL = 0.97;

export interface RingType {
  /** Preferred font size, in the ring's units. */
  size: number;
  /** Smallest and largest size the ring may use to close the circle. */
  min: number;
  max: number;
  /** Measured average advance per character, as a fraction of font size. */
  advance: number;
}

export interface RingText {
  text: string;
  fontSize: number;
}

/**
 * Repeats `text` a whole number of times around a circle of radius `radius`,
 * then sizes the type so the copies close the circle: letters keep their
 * natural tracking instead of being stretched apart or squeezed together.
 */
export function fitTextToCircle(text: string, radius: number, type: RingType): RingText {
  const target = Math.PI * 2 * radius * RING_FILL;
  const perCopy = Math.max(1, text.length) * type.advance;
  const times = Math.max(1, Math.round(target / (perCopy * type.size)));
  const fitted = target / (perCopy * times);
  const fontSize = Math.min(type.max, Math.max(type.min, fitted));
  return { text: text.repeat(times).toUpperCase(), fontSize: Number(fontSize.toFixed(2)) };
}

/**
 * Angular step (degrees) between items on an arc of radius `radiusPx` so the
 * widest item plus `gapPx` fits between neighbours; never below `minDeg`.
 */
export function arcStepForWidth(widestPx: number, gapPx: number, radiusPx: number, minDeg: number): number {
  if (radiusPx <= 0) return minDeg;
  return Math.max(minDeg, ((widestPx + gapPx) / radiusPx) * DEG_PER_RAD);
}
