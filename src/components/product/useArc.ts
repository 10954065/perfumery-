"use client";

import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { useClock } from "@/hooks/useClock";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { arcStepForWidth } from "@/lib/arcText";
import { smoothstep, wrap } from "@/lib/math";
import {
  INITIAL_RING,
  ringPointerDown,
  ringPointerMove,
  ringPointerUp,
  ringStep,
  type RingState,
} from "@/lib/ring";

/** Cards further than this from the centre (degrees) are hidden. */
export const ARC_CULL_DEG = 46;
export const DEG = Math.PI / 180;
const CLICK_THRESHOLD_PX = 8;
const FRICTION = 0.93;
const FADE_DEG = 12;
const MIN_SLOTS = 8;
/** Clear space between ribbon phrases, in pixels along the arc. */
const RIBBON_GAP_PX = 28;
const RIBBON_SPEED = 0.8;

interface ArcGeometry {
  perspective: number;
  radius: number;
}

/** Must match `perspective` on the arc stage in Arc.module.css. */
function geometryFor(viewportWidth: number): ArcGeometry {
  const perspective = Math.min(1100, Math.max(560, viewportWidth * 0.55));
  return { perspective, radius: perspective * 1.5 };
}

/** Angle (degrees) of item `index` on the arc; short lists still wrap off-screen. */
export function arcAngle(index: number, offset: number, count: number, stepDeg: number): number {
  const span = Math.max(count, MIN_SLOTS) * stepDeg;
  return wrap((index - offset) * stepDeg, -span / 2, span / 2);
}

function placeOnArc(element: HTMLElement, theta: number, geometry: ArcGeometry, lift = 0): void {
  const distance = Math.abs(theta);
  if (distance > ARC_CULL_DEG) {
    element.style.visibility = "hidden";
    return;
  }
  element.style.visibility = "visible";
  element.style.opacity = (1 - smoothstep(ARC_CULL_DEG - FADE_DEG, ARC_CULL_DEG, distance)).toFixed(3);
  element.style.transform =
    `translate(-50%, -50%) translateY(${lift}px) translateZ(${geometry.perspective}px) ` +
    `rotateY(${theta.toFixed(3)}deg) translateZ(${-geometry.radius}px)`;
}

interface Ribbon {
  items: RefObject<(HTMLElement | null)[]>;
  count: number;
  /** Smallest step between phrases; widened to fit the longest phrase. */
  stepDeg: number;
  /** Vertical offset of the ribbon below the cards, as a fraction of the stage height. */
  lift: number;
}

interface ArcOptions {
  stage: RefObject<HTMLElement | null>;
  items: RefObject<(HTMLElement | null)[]>;
  count: number;
  stepDeg: number;
  /** Idle drift in cards per second (paused on hover and for reduced motion). */
  autoSpeed: number;
  ribbon?: Ribbon;
}

export interface ArcControls {
  /** Current angle (degrees) of each item, updated every frame. */
  angles: RefObject<number[]>;
  /** True (once) if the last pointer gesture was a drag, so the click should be ignored. */
  consumeDrag: () => boolean;
  reset: () => void;
  handlers: {
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
    onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void;
    onPointerUp: () => void;
    onPointerCancel: () => void;
    onPointerEnter: () => void;
    onPointerLeave: () => void;
  };
}

/**
 * A draggable arc of cards on the inside of a cylinder (CSS 3D), with
 * momentum, idle drift and hover pause. Positions are written straight to the
 * DOM on the shared clock.
 */
export function useArc({ stage, items, count, stepDeg, autoSpeed, ribbon }: ArcOptions): ArcControls {
  const reduced = useReducedMotion();
  const ring = useRef<RingState>(INITIAL_RING);
  const hovering = useRef(false);
  const dragged = useRef(false);
  const geometry = useRef<ArcGeometry>({ perspective: 800, radius: 1200 });
  const angles = useRef<number[]>([]);
  const visible = useRef(false);
  const ribbonItems = ribbon?.items;
  const ribbonMinStep = ribbon?.stepDeg ?? 0;
  const ribbonStep = useRef(ribbonMinStep);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    let alive = true;
    const resize = () => {
      geometry.current = geometryFor(window.innerWidth);
      // Phrases differ in length: space them by the widest so none overlap.
      const widest = Math.max(0, ...(ribbonItems?.current ?? []).map((element) => element?.offsetWidth ?? 0));
      ribbonStep.current = arcStepForWidth(widest, RIBBON_GAP_PX, geometry.current.radius, ribbonMinStep);
    };
    resize();
    // Webfonts change the phrase widths once they load.
    document.fonts?.ready.then(() => alive && resize()).catch(() => undefined);
    window.addEventListener("resize", resize);
    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
    });
    io.observe(node);
    return () => {
      alive = false;
      window.removeEventListener("resize", resize);
      io.disconnect();
    };
  }, [stage, ribbonItems, ribbonMinStep]);

  useClock("update", (_time, dt) => {
    if (!visible.current) return;
    ring.current = ringStep(ring.current, dt, {
      friction: FRICTION,
      autoSpeed: reduced ? 0 : autoSpeed,
      paused: hovering.current,
    });
    const offset = ring.current.offset;
    const list = items.current ?? [];
    list.forEach((element, i) => {
      const theta = arcAngle(i, offset, count, stepDeg);
      angles.current[i] = theta;
      if (element) placeOnArc(element, theta, geometry.current);
    });
    if (ribbon) {
      const lift = (stage.current?.clientHeight ?? 0) * ribbon.lift;
      const step = ribbonStep.current;
      // The ribbon turns at 0.8x the cards' angular speed.
      const ribbonOffset = (offset * stepDeg * RIBBON_SPEED) / step;
      (ribbon.items.current ?? []).forEach((element, j) => {
        if (!element) return;
        placeOnArc(element, arcAngle(j, ribbonOffset, ribbon.count, step), geometry.current, lift);
      });
    }
  });

  const pixelsPerCard = () => geometry.current.perspective * Math.tan(stepDeg * DEG);

  const release = () => {
    if (!ring.current.dragging) return;
    const result = ringPointerUp(ring.current, CLICK_THRESHOLD_PX);
    ring.current = result.state;
    dragged.current = result.blockClick;
  };

  return {
    angles,
    consumeDrag: () => {
      const was = dragged.current;
      dragged.current = false;
      return was;
    },
    reset: () => {
      ring.current = INITIAL_RING;
    },
    handlers: {
      onPointerDown: (event) => {
        if (event.button !== 0) return;
        ring.current = ringPointerDown(ring.current, event.clientX);
        dragged.current = false;
      },
      onPointerMove: (event) => {
        if (!ring.current.dragging) return;
        ring.current = ringPointerMove(ring.current, event.clientX, -1 / pixelsPerCard());
        const node = stage.current;
        if (node && ring.current.travel > CLICK_THRESHOLD_PX && !node.hasPointerCapture(event.pointerId)) {
          node.setPointerCapture(event.pointerId);
        }
      },
      onPointerUp: release,
      onPointerCancel: release,
      onPointerEnter: () => {
        hovering.current = true;
      },
      onPointerLeave: () => {
        hovering.current = false;
      },
    },
  };
}
