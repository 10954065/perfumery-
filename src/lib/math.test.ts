import { describe, expect, it } from "vitest";
import {
  clamp,
  damp,
  easeInCubic,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  mapRange,
  smoothstep,
  wrap,
} from "./math";
import { hexToRgb, luminance, mixHex, rgbToHex } from "./color";
import { formatGhs, formatIndex, formatProgress, splitInitial } from "./format";

describe("math", () => {
  it("clamps values into range", () => {
    expect(clamp(5, 0, 1)).toBe(1);
    expect(clamp(-5, 0, 1)).toBe(0);
    expect(clamp(0.4, 0, 1)).toBe(0.4);
  });

  it("interpolates linearly", () => {
    expect(lerp(10, 20, 0.5)).toBe(15);
  });

  it("damps toward the target independent of frame rate", () => {
    const oneStep = damp(0, 100, 5, 0.1);
    const twoSteps = damp(damp(0, 100, 5, 0.05), 100, 5, 0.05);
    expect(oneStep).toBeCloseTo(twoSteps, 6);
    expect(oneStep).toBeGreaterThan(0);
    expect(oneStep).toBeLessThan(100);
  });

  it("wraps into a half-open range, including negatives", () => {
    expect(wrap(12, 0, 10)).toBe(2);
    expect(wrap(-1, 0, 10)).toBe(9);
    expect(wrap(5, -5, 5)).toBe(-5);
  });

  it("maps and clamps ranges", () => {
    expect(mapRange(5, 0, 10, 0, 100)).toBe(50);
    expect(mapRange(20, 0, 10, 0, 100)).toBe(100);
  });

  it("keeps easing curves anchored at 0 and 1", () => {
    for (const ease of [easeOutCubic, easeInCubic, easeInOutCubic]) {
      expect(ease(0)).toBeCloseTo(0);
      expect(ease(1)).toBeCloseTo(1);
    }
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5);
    expect(easeInOutCubic(0.75)).toBeGreaterThan(0.75);
  });

  it("smoothsteps between edges", () => {
    expect(smoothstep(0, 1, -1)).toBe(0);
    expect(smoothstep(0, 1, 2)).toBe(1);
    expect(smoothstep(0, 1, 0.5)).toBe(0.5);
  });
});

describe("color", () => {
  it("round-trips hex and rgb", () => {
    expect(hexToRgb("#6e1a1e")).toEqual({ r: 110, g: 26, b: 30 });
    expect(rgbToHex({ r: 110, g: 26, b: 30 })).toBe("#6e1a1e");
    expect(hexToRgb("C9A04E")).toEqual({ r: 201, g: 160, b: 78 });
  });

  it("rejects malformed colours", () => {
    expect(() => hexToRgb("#fff")).toThrow("Invalid hex colour");
  });

  it("mixes colours and clamps t", () => {
    expect(mixHex("#000000", "#ffffff", 0.5)).toBe("#808080");
    expect(mixHex("#000000", "#ffffff", 2)).toBe("#ffffff");
    expect(mixHex("#000000", "#ffffff", -1)).toBe("#000000");
  });

  it("computes WCAG luminance", () => {
    expect(luminance("#ffffff")).toBeCloseTo(1);
    expect(luminance("#000000")).toBeCloseTo(0);
    expect(luminance("#080808")).toBeGreaterThan(0);
  });
});

describe("format", () => {
  it("formats cedi prices with grouping", () => {
    expect(formatGhs(3950)).toBe("GHS 3,950");
    expect(formatGhs(12500.4)).toBe("GHS 12,500");
  });

  it("rejects invalid prices", () => {
    expect(() => formatGhs(-1)).toThrow("Invalid price");
    expect(() => formatGhs(Number.NaN)).toThrow("Invalid price");
  });

  it("pads catalogue numbers and progress counters", () => {
    expect(formatIndex(3)).toBe("03");
    expect(formatIndex(10)).toBe("10");
    expect(formatProgress(0.42)).toBe("042");
    expect(formatProgress(1.5)).toBe("100");
  });

  it("splits a story into its drop cap and the words that follow", () => {
    expect(splitInitial("The odum tree stands")).toEqual({
      initial: "T",
      words: ["he", "odum", "tree", "stands"],
    });
  });

  it("keeps the first word whole when it is the drop cap alone", () => {
    expect(splitInitial("A wood that remembers")).toEqual({
      initial: "A",
      words: ["wood", "that", "remembers"],
    });
  });

  it("ignores stray whitespace and treats an empty story as no words", () => {
    expect(splitInitial("  Sika   means gold ")).toEqual({
      initial: "S",
      words: ["ika", "means", "gold"],
    });
    expect(splitInitial("   ")).toEqual({ initial: "", words: [] });
  });
});
