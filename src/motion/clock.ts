/**
 * One clock for the whole site. A single GSAP ticker listener runs three
 * phases in order every frame, so scroll position, page motion and the WebGL
 * render always agree on the same frame:
 *
 *   scroll  -> Lenis advances and ScrollTrigger updates
 *   update  -> page tickers (carousel, arcs, marquee, intro) read scroll/time
 *   render  -> the persistent R3F canvas draws once
 */
import { gsap } from "gsap";

export type ClockPhase = "scroll" | "update" | "render";

/** time: seconds since the ticker started; dt: seconds since last frame. */
export type ClockCallback = (time: number, dt: number) => void;

const PHASES: readonly ClockPhase[] = ["scroll", "update", "render"];
const MAX_DT = 1 / 20;

const listeners: Record<ClockPhase, Set<ClockCallback>> = {
  scroll: new Set(),
  update: new Set(),
  render: new Set(),
};

let attached = false;

function tick(time: number, deltaMs: number): void {
  const dt = Math.min(Math.max(deltaMs / 1000, 0), MAX_DT);
  for (const phase of PHASES) {
    for (const callback of listeners[phase]) callback(time, dt);
  }
}

function attach(): void {
  if (attached) return;
  attached = true;
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(tick);
}

function detachIfIdle(): void {
  if (!attached) return;
  const idle = PHASES.every((phase) => listeners[phase].size === 0);
  if (!idle) return;
  gsap.ticker.remove(tick);
  attached = false;
}

/** Runs `callback` every frame in `phase`. Returns an unsubscribe function. */
export function addToClock(phase: ClockPhase, callback: ClockCallback): () => void {
  listeners[phase].add(callback);
  attach();
  return () => {
    listeners[phase].delete(callback);
    detachIfIdle();
  };
}
