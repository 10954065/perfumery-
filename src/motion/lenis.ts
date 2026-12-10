/** Holds the single Lenis smooth-scroll instance (null with reduced motion). */
import type Lenis from "lenis";

let instance: Lenis | null = null;

export function getLenis(): Lenis | null {
  return instance;
}

export function setLenis(lenis: Lenis | null): void {
  instance = lenis;
}

/** Locks or unlocks page scrolling (intro, menu, bag drawer). */
export function setScrollLocked(locked: boolean): void {
  if (instance) {
    if (locked) instance.stop();
    else instance.start();
  }
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("scroll-locked", locked);
  }
}

/** Current scroll velocity in px/frame (0 without smooth scroll). */
export function scrollVelocity(): number {
  return instance?.velocity ?? 0;
}
