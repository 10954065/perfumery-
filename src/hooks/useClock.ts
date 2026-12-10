"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { addToClock, type ClockCallback, type ClockPhase } from "@/motion/clock";

/**
 * Runs `callback` on the shared clock while mounted (and while `enabled`).
 * The latest callback is always used, so it can close over fresh props.
 */
export function useClock(phase: ClockPhase, callback: ClockCallback, enabled = true): void {
  const callbackRef = useRef(callback);

  useLayoutEffect(() => {
    callbackRef.current = callback;
  });

  useEffect(() => {
    if (!enabled) return;
    return addToClock(phase, (time, dt) => callbackRef.current(time, dt));
  }, [phase, enabled]);
}

/**
 * Scroll progress (0..1) of a tall section whose inner stage is sticky:
 * 0 when the section top reaches the viewport top, 1 when its bottom reaches
 * the viewport bottom.
 */
export function stickyProgress(section: Element | null): number {
  if (!section) return 0;
  const rect = section.getBoundingClientRect();
  const travel = rect.height - window.innerHeight;
  if (travel <= 0) return rect.top <= 0 ? 1 : 0;
  return Math.min(1, Math.max(0, -rect.top / travel));
}

/** True when the element straddles the viewport's horizontal middle line. */
export function containsViewportMiddle(element: Element | null): boolean {
  if (!element) return false;
  const rect = element.getBoundingClientRect();
  const middle = window.innerHeight / 2;
  return rect.top <= middle && rect.bottom >= middle;
}
