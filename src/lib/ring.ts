/**
 * Physics for the draggable arcs ("Other extraits", "Worn & wanted").
 * Pure state transitions: each function returns a new state object.
 * `offset` is in arbitrary ring units; velocity is offset per 1/60 s.
 */

export interface RingState {
  offset: number;
  velocity: number;
  dragging: boolean;
  lastX: number;
  travel: number;
}

export interface RingStepOptions {
  /** Fraction of velocity kept per 1/60 s while gliding (0..1). */
  friction: number;
  /** Idle auto-rotation in offset units per second. */
  autoSpeed: number;
  /** Hover pauses auto-rotation. */
  paused: boolean;
}

const REST_VELOCITY = 0.0001;

export const INITIAL_RING: RingState = {
  offset: 0,
  velocity: 0,
  dragging: false,
  lastX: 0,
  travel: 0,
};

export function ringPointerDown(state: RingState, x: number): RingState {
  return { ...state, dragging: true, lastX: x, travel: 0, velocity: 0 };
}

export function ringPointerMove(state: RingState, x: number, sensitivity: number): RingState {
  if (!state.dragging) return state;
  const dx = x - state.lastX;
  const delta = dx * sensitivity;
  return {
    ...state,
    offset: state.offset + delta,
    velocity: state.velocity * 0.4 + delta * 0.6,
    lastX: x,
    travel: state.travel + Math.abs(dx),
  };
}

export interface RingRelease {
  state: RingState;
  /** True when the pointer moved far enough that the release is a drag, not a click. */
  blockClick: boolean;
}

export function ringPointerUp(state: RingState, clickThreshold: number): RingRelease {
  return {
    state: { ...state, dragging: false },
    blockClick: state.travel > clickThreshold,
  };
}

export function ringStep(state: RingState, dt: number, options: RingStepOptions): RingState {
  if (state.dragging) return state;
  const frames = dt * 60;
  const glided = state.offset + state.velocity * frames;
  const decayed = state.velocity * Math.pow(options.friction, frames);
  const velocity = Math.abs(decayed) < REST_VELOCITY ? 0 : decayed;
  const auto = !options.paused && velocity === 0 ? options.autoSpeed * dt : 0;
  return { ...state, offset: glided + auto, velocity };
}
