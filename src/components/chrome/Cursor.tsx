"use client";

import { useEffect, useRef, useState } from "react";
import { useClock } from "@/hooks/useClock";
import { useFinePointer, useReducedMotion } from "@/hooks/useReducedMotion";
import { damp } from "@/lib/math";
import styles from "./Cursor.module.css";

const FOLLOW = 18;

/**
 * A small ink dot that trails the pointer and opens into a label pill over
 * anything marked `data-cursor="Label"`. Mouse and trackpad only; the system
 * cursor stays visible underneath.
 */
export function Cursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const enabled = fine && !reduced;
  const node = useRef<HTMLDivElement>(null);
  const target = useRef({ x: -100, y: -100 });
  const position = useRef({ x: -100, y: -100 });
  const [label, setLabel] = useState<string | null>(null);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const onMove = (event: PointerEvent) => {
      target.current = { x: event.clientX, y: event.clientY };
    };
    const onOver = (event: PointerEvent) => {
      const element = event.target instanceof Element ? event.target.closest("[data-cursor]") : null;
      setLabel(element?.getAttribute("data-cursor") ?? null);
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [enabled]);

  useClock(
    "update",
    (_time, dt) => {
      const el = node.current;
      if (!el) return;
      const p = position.current;
      p.x = damp(p.x, target.current.x, FOLLOW, dt);
      p.y = damp(p.y, target.current.y, FOLLOW, dt);
      el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
    },
    enabled,
  );

  if (!enabled) return null;
  return (
    <div ref={node} className={styles.cursor} data-label={label !== null} data-pressed={pressed} aria-hidden="true">
      <span className={styles.pill}>{label}</span>
    </div>
  );
}
