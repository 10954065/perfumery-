"use client";

import { useEffect, useRef } from "react";
import type { Scent } from "@/data/scents";
import { useClock } from "@/hooks/useClock";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { clamp, damp } from "@/lib/math";
import { scrollVelocity } from "@/motion/lenis";
import styles from "./Marquee.module.css";

const BASE_SPEED = 60;
const VELOCITY_BOOST = 12;
const SKEW_PER_VELOCITY = 0.35;
const MAX_SKEW = 14;

interface Row {
  offset: number;
  half: number;
}

/**
 * Two rows of giant words drifting in opposite directions. Scroll velocity
 * speeds them up and leans them, so the page feels physical.
 */
export function Marquee({ scent }: { scent: Scent }) {
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const tracks = useRef<(HTMLDivElement | null)[]>([]);
  const rows = useRef<Row[]>([
    { offset: 0, half: 1 },
    { offset: 0, half: 1 },
  ]);
  const skew = useRef(0);
  const visible = useRef(false);

  const first = `${scent.name} ✦ Extrait de parfum ✦ ${scent.origin[0]} ✦ `;
  const second = `${scent.notes.top.notes[0]} · ${scent.notes.heart.notes[0]} · ${scent.notes.base.notes[0]} · `;

  useEffect(() => {
    const node = section.current;
    if (!node) return;
    const measure = () => {
      tracks.current.forEach((track, i) => {
        if (track) rows.current[i].half = Math.max(1, track.scrollWidth / 2);
      });
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(node);
    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
    });
    io.observe(node);
    return () => {
      resize.disconnect();
      io.disconnect();
    };
  }, []);

  useClock("update", (_time, dt) => {
    if (!visible.current || reduced) return;
    const velocity = scrollVelocity();
    const speed = BASE_SPEED + Math.abs(velocity) * VELOCITY_BOOST;
    skew.current = damp(skew.current, clamp(-velocity * SKEW_PER_VELOCITY, -MAX_SKEW, MAX_SKEW), 6, dt);
    rows.current.forEach((row, i) => {
      const track = tracks.current[i];
      if (!track) return;
      row.offset = (row.offset + speed * dt) % row.half;
      const x = i === 0 ? -row.offset : row.offset - row.half;
      track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) skewX(${skew.current.toFixed(2)}deg)`;
    });
  });

  const texts = [first, second];
  return (
    <section ref={section} className={styles.marquee} aria-label={`${scent.name} — extrait de parfum`}>
      {texts.map((text, i) => (
        <div key={i} className={styles.row} data-row={i} aria-hidden="true">
          <div
            ref={(node) => {
              tracks.current[i] = node;
            }}
            className={styles.track}
          >
            <span>{text.repeat(3)}</span>
            <span>{text.repeat(3)}</span>
          </div>
        </div>
      ))}
    </section>
  );
}
