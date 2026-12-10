import { describe, expect, it } from "vitest";
import {
  falloff,
  layoutFor,
  nearestIndex,
  offsetForIndex,
  slotPose,
  wrappedOffset,
} from "./carousel";
import { INITIAL_RING, ringPointerDown, ringPointerMove, ringPointerUp, ringStep } from "./ring";
import { createTravel, isSettled, lerpTarget, resolveTravel, retarget, type Target } from "./travel";

const layout = layoutFor(1600, 900);

describe("carousel", () => {
  it("wraps offsets so every bottle is within half a turn", () => {
    expect(wrappedOffset(9, 0, 10)).toBe(-1);
    expect(wrappedOffset(1, 9.5, 10)).toBeCloseTo(1.5);
    expect(wrappedOffset(3, 3, 10)).toBe(0);
  });

  it("puts the centred bottle at the layout centre at full size", () => {
    const pose = slotPose(0, layout);
    expect(pose.x).toBe(layout.centerX);
    expect(pose.y).toBe(layout.centerY);
    expect(pose.height).toBeCloseTo(layout.baseHeight);
    expect(pose.visible).toBe(true);
  });

  it("rises from bottom-left to top-right", () => {
    const left = slotPose(-1, layout);
    const right = slotPose(1, layout);
    expect(left.x).toBeLessThan(right.x);
    expect(left.y).toBeGreaterThan(right.y);
    expect(left.height).toBeCloseTo(right.height);
    expect(slotPose(4, layout).visible).toBe(false);
  });

  it("shrinks bottles away from the centre", () => {
    expect(falloff(0)).toBeCloseTo(1);
    expect(falloff(1)).toBeLessThan(falloff(0));
    expect(falloff(3)).toBeGreaterThan(0.6);
  });

  it("finds the nearest index and the shortest path to any bottle", () => {
    expect(nearestIndex(9.6, 10)).toBe(0);
    expect(nearestIndex(-0.6, 10)).toBe(9);
    expect(offsetForIndex(0, 9.2, 10)).toBeCloseTo(10);
    expect(offsetForIndex(8, 0.4, 10)).toBeCloseTo(-2);
  });

  it("uses a tighter layout on phones", () => {
    const phone = layoutFor(390, 844);
    expect(phone.spacingX / 390).toBeGreaterThan(layout.spacingX / 1600);
    expect(phone.baseHeight).toBeLessThan(844 * 0.5);
  });
});

describe("ring", () => {
  it("drags, then glides with decaying velocity", () => {
    let state = ringPointerDown(INITIAL_RING, 100);
    state = ringPointerMove(state, 140, 0.01);
    expect(state.offset).toBeCloseTo(0.4);
    const release = ringPointerUp(state, 6);
    expect(release.blockClick).toBe(true);
    const glided = ringStep(release.state, 1 / 60, { friction: 0.9, autoSpeed: 0, paused: false });
    expect(glided.offset).toBeGreaterThan(state.offset);
    expect(Math.abs(glided.velocity)).toBeLessThan(Math.abs(state.velocity));
  });

  it("treats a tiny movement as a click", () => {
    const down = ringPointerDown(INITIAL_RING, 100);
    const moved = ringPointerMove(down, 102, 0.01);
    expect(ringPointerUp(moved, 6).blockClick).toBe(false);
  });

  it("ignores moves when not dragging and does not step while dragging", () => {
    expect(ringPointerMove(INITIAL_RING, 50, 1)).toBe(INITIAL_RING);
    const dragging = ringPointerDown(INITIAL_RING, 0);
    expect(ringStep(dragging, 1, { friction: 0.9, autoSpeed: 1, paused: false })).toBe(dragging);
  });

  it("auto-rotates when idle unless paused by hover", () => {
    const idle = ringStep(INITIAL_RING, 1, { friction: 0.9, autoSpeed: 0.5, paused: false });
    expect(idle.offset).toBeCloseTo(0.5);
    const paused = ringStep(INITIAL_RING, 1, { friction: 0.9, autoSpeed: 0.5, paused: true });
    expect(paused.offset).toBe(0);
  });
});

const slot: Target = { x: 500, y: 400, height: 300, rotX: 0, rotY: 0, rotZ: 0, scale: 1 };
const origin: Target = { x: 100, y: 100, height: 200, rotX: 0, rotY: 1, rotZ: 0, scale: 1 };

describe("travel", () => {
  it("interpolates every pose channel", () => {
    const mid = lerpTarget(origin, slot, 0.5);
    expect(mid.x).toBe(300);
    expect(mid.height).toBe(250);
    expect(mid.rotY).toBe(0.5);
  });

  it("flies in from a known pose and locks on arrival", () => {
    const state = retarget(createTravel(origin, 1), "hero", 0, null);
    const start = resolveTravel(state, slot, 0);
    expect(start.x).toBeCloseTo(origin.x);
    const end = resolveTravel(state, slot, 1);
    expect(end).toEqual(slot);
    expect(isSettled(state, 1)).toBe(true);
    expect(isSettled(state, 0.5)).toBe(false);
  });

  it("grows in from zero when there is no origin", () => {
    const state = retarget(createTravel(null, 1), "hero", 0, null);
    expect(resolveTravel(state, slot, 0).scale).toBeCloseTo(0);
    expect(resolveTravel(state, slot, 0.5).scale).toBeGreaterThan(0);
  });

  it("hands off from the last drawn pose when the slot changes", () => {
    const first = retarget(createTravel(null, 1), "hero", 0, null);
    expect(retarget(first, "hero", 5, slot)).toBe(first);
    const second = retarget(first, "story", 5, origin);
    expect(second.from).toEqual(origin);
    expect(second.growFromZero).toBe(false);
    expect(resolveTravel(second, slot, 5).x).toBeCloseTo(origin.x);
  });

  it("snaps when switching slots with no previous output", () => {
    const first = retarget(createTravel(null, 1), "hero", 0, null);
    const second = retarget(first, "story", 2, null);
    expect(resolveTravel(second, slot, 2)).toEqual(slot);
  });
});
