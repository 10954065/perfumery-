/**
 * The single product bottle travels between "slots" (hero plinth, story,
 * the "Yours" card, tunnel, composition). When the active slot changes, the
 * bottle eases from where it was last drawn to the live position of the new
 * slot, so hand-offs never jump and the bottle stays locked once arrived.
 */
import { clamp, easeInOutCubic, lerp } from "./math";

export interface Target {
  x: number;
  y: number;
  height: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
}

export interface TravelState {
  activeId: string | null;
  from: Target | null;
  startedAt: number;
  duration: number;
  growFromZero: boolean;
}

export function lerpTarget(a: Target, b: Target, t: number): Target {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    height: lerp(a.height, b.height, t),
    rotX: lerp(a.rotX, b.rotX, t),
    rotY: lerp(a.rotY, b.rotY, t),
    rotZ: lerp(a.rotZ, b.rotZ, t),
    scale: lerp(a.scale, b.scale, t),
  };
}

/** Starts a travel, optionally from a known pose (e.g. the carousel fly-in). */
export function createTravel(from: Target | null, duration: number): TravelState {
  return { activeId: null, from, startedAt: 0, duration, growFromZero: from === null };
}

/** Switches the active slot; the hand-off starts from the last drawn pose. */
export function retarget(
  state: TravelState,
  activeId: string,
  now: number,
  lastOutput: Target | null,
): TravelState {
  if (state.activeId === activeId) return state;
  const isFirst = state.activeId === null;
  return {
    ...state,
    activeId,
    from: isFirst ? state.from : lastOutput,
    startedAt: now,
    growFromZero: isFirst ? state.growFromZero : false,
  };
}

/** Pose to draw this frame, given the live pose of the active slot. */
export function resolveTravel(state: TravelState, target: Target, now: number): Target {
  const progress = clamp((now - state.startedAt) / state.duration, 0, 1);
  if (progress >= 1) return target;

  const from =
    state.from ??
    (state.growFromZero ? { ...target, scale: 0, rotY: target.rotY - 1.4 } : null);
  if (!from) return target;

  const eased = easeInOutCubic(progress);
  const blended = lerpTarget(from, target, eased);
  // A small swoop so long hand-offs read as a flight rather than a slide.
  const swoop = Math.sin(Math.PI * eased);
  return { ...blended, rotY: blended.rotY + swoop * 0.5, rotZ: blended.rotZ - swoop * 0.08 };
}

export function isSettled(state: TravelState, now: number): boolean {
  return now - state.startedAt >= state.duration;
}
