"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { addToClock } from "@/motion/clock";
import { getLenis, setLenis } from "@/motion/lenis";

/**
 * Lenis smooth scrolling, stepped by the shared clock's "scroll" phase so
 * every page ticker and the WebGL frame read the same scroll position.
 * Visitors who prefer reduced motion keep native scrolling.
 */
export function SmoothScroll() {
  const reduced = useReducedMotion();
  const pathname = usePathname();

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9, touchMultiplier: 1.3, autoRaf: false });
    setLenis(lenis);
    const stop = addToClock("scroll", (time) => lenis.raf(time * 1000));
    return () => {
      stop();
      lenis.destroy();
      setLenis(null);
    };
  }, [reduced]);

  useEffect(() => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
