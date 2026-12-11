import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ICON_MONOGRAM_SCALE,
  ICON_RING,
  SEAL,
  SEAL_COLOURS,
  appleIconSvg,
  beadPositions,
  monogramPath,
  siteIconSvg,
  type MonogramWeight,
} from "./seal";

const WEIGHTS: MonogramWeight[] = ["display", "icon"];

/** Every point a path passes through: arc commands contribute only their end point. */
function pathPoints(d: string): [number, number][] {
  const points: [number, number][] = [];
  for (const [, command, args] of d.matchAll(/([MLQAZ])([^MLQAZ]*)/g)) {
    const numbers = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    const coordinates = command === "A" ? numbers.slice(-2) : numbers;
    for (let i = 0; i + 1 < coordinates.length; i += 2) points.push([coordinates[i], coordinates[i + 1]]);
  }
  return points;
}

function farthestFromCentre(d: string): number {
  return Math.max(...pathPoints(d).map(([x, y]) => Math.hypot(x, y)));
}

describe("seal", () => {
  it.each(WEIGHTS)("draws the %s É as two closed shapes, the letter and its accent", (weight) => {
    const d = monogramPath(weight);
    expect(d.match(/M/g)).toHaveLength(2);
    expect(d.match(/Z/g)).toHaveLength(2);
  });

  it("keeps the header É clear of the medallion's inner ring", () => {
    expect(farthestFromCentre(monogramPath("display"))).toBeLessThan(SEAL.innerRing - 3);
  });

  it("keeps the icon É clear of the roundel's ring", () => {
    expect(farthestFromCentre(monogramPath("icon", ICON_MONOGRAM_SCALE))).toBeLessThan(ICON_RING - 3);
  });

  it.each(WEIGHTS)("centres the %s É in the seal, within a unit", (weight) => {
    const points = pathPoints(monogramPath(weight));
    const middle = (values: number[]) => (Math.min(...values) + Math.max(...values)) / 2;
    expect(Math.abs(middle(points.map(([x]) => x)))).toBeLessThan(1);
    expect(Math.abs(middle(points.map(([, y]) => y)))).toBeLessThan(1);
  });

  it("rounds every coordinate to two decimals so server and browser print the same path", () => {
    for (const weight of WEIGHTS) {
      const decimals = monogramPath(weight).match(/\.\d+/g) ?? [];
      expect(decimals.every((part) => part.length <= 3)).toBe(true);
    }
  });

  it("spaces the beads evenly around their ring, starting at the top", () => {
    const beads = beadPositions(SEAL.beads, SEAL.beadRing);
    expect(beads).toHaveLength(18);
    expect(beads[0]).toEqual({ cx: 0, cy: -SEAL.beadRing });
    for (const bead of beads) expect(Math.hypot(bead.cx, bead.cy)).toBeCloseTo(SEAL.beadRing, 1);
    const gap = (a: (typeof beads)[number], b: (typeof beads)[number]) => Math.hypot(a.cx - b.cx, a.cy - b.cy);
    expect(gap(beads[0], beads[1])).toBeCloseTo(gap(beads[9], beads[10]), 1);
  });

  it("paints the icons in the site's own colour tokens", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    const token = (name: string) => css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i"))?.[1];
    expect(SEAL_COLOURS).toEqual({
      oxblood: token("oxblood"),
      red: token("red"),
      paper: token("paper"),
      goldSoft: token("gold-soft"),
    });
  });

  it("fills the iOS icon edge to edge and keeps the seal inside its safe area", () => {
    const svg = appleIconSvg();
    const [x = NaN, y = NaN, width = NaN, height = NaN] =
      svg.match(/viewBox="(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"/)?.slice(1).map(Number) ?? [];
    // iOS rounds the corners itself, so the ground must cover the whole square.
    expect(svg).toContain(`<rect x="${x}" y="${y}" width="${width}" height="${height}"`);
    expect((SEAL.outerRing * 2) / width).toBeLessThanOrEqual(0.8);
  });

  it("ships the generated site icon, so the tab matches the header seal (run npm run icons)", () => {
    expect(readFileSync("src/app/icon.svg", "utf8")).toBe(siteIconSvg());
  });
});
