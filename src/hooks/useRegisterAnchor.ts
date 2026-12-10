"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import type { Target } from "@/lib/travel";
import { useSceneStore, type AnchorKind } from "@/store/sceneStore";

export type ResolveTarget = (now: number) => Target | null;

/**
 * Registers a 3D object with the persistent canvas for as long as the calling
 * component is mounted. `resolve` may change every render; the latest one is
 * always used without re-registering.
 */
export function useRegisterAnchor(
  id: string,
  kind: AnchorKind,
  slug: string,
  resolve: ResolveTarget,
  enabled = true,
): void {
  const resolveRef = useRef(resolve);
  const register = useSceneStore((state) => state.register);
  const unregister = useSceneStore((state) => state.unregister);

  useLayoutEffect(() => {
    resolveRef.current = resolve;
  });

  useEffect(() => {
    if (!enabled) return;
    register({ id, kind, slug, resolve: (now) => resolveRef.current(now) });
    return () => unregister(id);
  }, [id, kind, slug, enabled, register, unregister]);
}

export interface Pose {
  rotX?: number;
  rotY?: number;
  rotZ?: number;
  scale?: number;
  /** Fraction of the element's height the bottle should fill (default 1). */
  fill?: number;
}

const OFFSCREEN_MARGIN = 400;

/**
 * Pose centred in an element's box, sized to its height. Returns null when the
 * element is far outside the viewport, so off-screen anchors cost nothing.
 */
export function elementTarget(element: Element | null, pose: Pose = {}): Target | null {
  if (!element) return null;
  const rect = element.getBoundingClientRect();
  if (rect.height <= 0) return null;
  const viewportHeight = window.innerHeight;
  if (rect.bottom < -OFFSCREEN_MARGIN || rect.top > viewportHeight + OFFSCREEN_MARGIN) return null;
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
    height: rect.height * (pose.fill ?? 1),
    rotX: pose.rotX ?? 0,
    rotY: pose.rotY ?? 0,
    rotZ: pose.rotZ ?? 0,
    scale: pose.scale ?? 1,
  };
}
