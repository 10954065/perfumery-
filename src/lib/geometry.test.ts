import { describe, expect, it } from "vitest";
import {
  chamferedProfile,
  clipProfileAt,
  profileHeight,
  scaleProfile,
  superellipseProfile,
} from "./bottleProfile";
import { arcStepForWidth, fitTextToCircle } from "./arcText";
import { createMist, emitMist, particleAlpha, particleSize, stepMist } from "./mist";

describe("bottle profiles", () => {
  it("runs a superellipse from the bottom axis to the top axis", () => {
    const profile = superellipseProfile(0.3, 0.25, 4, 32);
    expect(profile).toHaveLength(33);
    expect(profile[0][0]).toBeLessThan(0.001);
    expect(profile[0][1]).toBeCloseTo(0);
    expect(profile[32][1]).toBeCloseTo(0.5);
    expect(profile[16][0]).toBeCloseTo(0.3);
    expect(profileHeight(profile)).toBeCloseTo(0.5);
  });

  it("builds a chamfered straight-sided profile", () => {
    const profile = chamferedProfile(0.2, 0.5, 0.03);
    expect(profileHeight(profile)).toBe(0.5);
    expect(Math.max(...profile.map(([r]) => r))).toBe(0.2);
  });

  it("scales and offsets a profile", () => {
    const scaled = scaleProfile([[0.2, 0.5]], 0.5, 2, 0.1);
    expect(scaled[0][0]).toBeCloseTo(0.1);
    expect(scaled[0][1]).toBeCloseTo(1.1);
  });

  it("clips at the fill line with an interpolated crossing and flat top", () => {
    const clipped = clipProfileAt(
      [
        [0, 0],
        [0.2, 0],
        [0.2, 1],
        [0, 1],
      ],
      0.6,
    );
    expect(clipped[clipped.length - 2]).toEqual([0.2, 0.6]);
    expect(clipped[clipped.length - 1][1]).toBe(0.6);
    expect(profileHeight(clipped)).toBe(0.6);
  });
});

describe("mist", () => {
  const sequence = () => {
    let n = 0;
    return () => ((n = (n * 9301 + 49297) % 233280), n / 233280);
  };

  it("emits into a ring buffer and ages particles out", () => {
    const mist = createMist(8);
    emitMist(mist, { x: 100, y: 100, angle: -Math.PI / 2, spread: 0.5, speed: 200, size: 10, life: 1, count: 5 }, sequence());
    expect(stepMist(mist, 0.016, 0)).toBe(5);
    expect(mist.py[0]).toBeLessThan(100);
    expect(stepMist(mist, 5, 0.016)).toBe(0);
  });

  it("wraps the emit cursor when over capacity", () => {
    const mist = createMist(4);
    emitMist(mist, { x: 0, y: 0, angle: 0, spread: 0, speed: 10, size: 4, life: 2, count: 6 }, sequence());
    expect(mist.cursor).toBe(2);
    expect(stepMist(mist, 0.01, 0)).toBe(4);
  });

  it("fades in, then out, and blooms over its life", () => {
    expect(particleAlpha(0, 1)).toBe(0);
    expect(particleAlpha(0.2, 1)).toBeGreaterThan(particleAlpha(0.9, 1));
    expect(particleAlpha(1, 1)).toBe(0);
    expect(particleSize(10, 1, 1)).toBeCloseTo(34);
  });
});

describe("arc text", () => {
  const type = { size: 3, min: 2.5, max: 4, advance: 0.5 };
  const circumference = (r: number) => Math.PI * 2 * r;

  it("repeats short text so the copies close the circle at a size within range", () => {
    // One copy at the preferred size covers 10 * 0.5 * 3 = 15 units of a ~314 circle.
    const ring = fitTextToCircle("abcdefghij", 50, type);
    const copies = ring.text.length / 10;
    expect(Number.isInteger(copies)).toBe(true);
    expect(copies).toBeGreaterThan(1);
    expect(ring.text).toBe(ring.text.toUpperCase());
    expect(ring.fontSize).toBeGreaterThanOrEqual(type.min);
    expect(ring.fontSize).toBeLessThanOrEqual(type.max);
    const natural = ring.text.length * type.advance * ring.fontSize;
    expect(natural).toBeLessThanOrEqual(circumference(50));
    expect(natural).toBeGreaterThan(circumference(50) * 0.9);
  });

  it("keeps a single copy of long text and never sizes below the minimum", () => {
    const ring = fitTextToCircle("x".repeat(500), 10, type);
    expect(ring.text).toHaveLength(500);
    expect(ring.fontSize).toBe(type.min);
  });

  it("spaces arc items by the widest one plus the gap", () => {
    // 200px + 28px gap on a 1000px radius is ~13.06 degrees.
    expect(arcStepForWidth(200, 28, 1000, 5)).toBeCloseTo((228 / 1000) * (180 / Math.PI), 6);
  });

  it("never spaces arc items tighter than the minimum step", () => {
    expect(arcStepForWidth(10, 0, 1000, 11)).toBe(11);
    expect(arcStepForWidth(0, 0, 0, 11)).toBe(11);
  });
});
