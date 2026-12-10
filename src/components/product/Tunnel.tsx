"use client";

import { useRef } from "react";
import type { Scent } from "@/data/scents";
import { printsFor } from "@/data/site";
import { stickyProgress, useClock } from "@/hooks/useClock";
import { elementTarget } from "@/hooks/useRegisterAnchor";
import { formatProgress } from "@/lib/format";
import { smoothstep } from "@/lib/math";
import { Polaroid } from "./CampaignArt";
import { useTravelSlot } from "./TravelSlots";
import styles from "./Tunnel.module.css";

const GOLDEN_ANGLE = 2.39996;
const Z_FAR = -2800;
const Z_NEAR = 640;
const LOOPS = 1.6;

/** Depth of item `i` of `count` for progress p: items stream toward the viewer and loop. */
function depthFor(p: number, i: number, count: number): number {
  const t = (p * LOOPS + i / count) % 1;
  return Z_FAR + t * (Z_NEAR - Z_FAR);
}

function fadeFor(z: number): number {
  return smoothstep(Z_FAR, Z_FAR + 900, z) * (1 - smoothstep(Z_NEAR - 420, Z_NEAR - 40, z));
}

/** "Into the scent": the bottle flies through a tunnel of its own notes. */
export function Tunnel({ scent }: { scent: Scent }) {
  const section = useRef<HTMLElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const floaters = useRef<(HTMLElement | null)[]>([]);
  const prints = printsFor(scent.slug, 5).slice(3, 5);
  const words = scent.tunnelWords;
  const total = words.length + prints.length;

  useTravelSlot("tunnel", section, (now) => {
    const p = stickyProgress(section.current);
    return elementTarget(slot.current, {
      rotX: 0.05,
      rotY: p * Math.PI * 3 + Math.sin(now * 0.5) * 0.1,
      rotZ: Math.sin(p * 9) * 0.06,
      scale: 0.82 + p * 0.3,
    });
  });

  useClock("update", () => {
    const node = section.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    const p = stickyProgress(node);
    if (counter.current) counter.current.textContent = formatProgress(p);
    const spread = window.innerWidth;
    floaters.current.forEach((element, i) => {
      if (!element) return;
      const angle = i * GOLDEN_ANGLE;
      const radius = spread * (0.22 + (i % 3) * 0.08);
      const z = depthFor(p, i, total);
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius * 0.55;
      element.style.opacity = fadeFor(z).toFixed(3);
      element.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px)`;
    });
  });

  return (
    <section ref={section} className={styles.tunnel} aria-labelledby="tunnel-title">
      <div className={styles.sticky}>
        <div className={styles.rings} aria-hidden="true" />
        <h2 id="tunnel-title" className={styles.title}>
          Into the <em>scent</em>
        </h2>
        <div className={styles.space} aria-hidden="true">
          {words.map((word, i) => (
            <span
              key={word}
              ref={(node) => {
                floaters.current[i] = node;
              }}
              className={styles.word}
              data-tone={i % 3}
            >
              {word}
            </span>
          ))}
          {prints.map((card, k) => (
            <div
              key={card.id}
              ref={(node) => {
                floaters.current[words.length + k] = node;
              }}
              className={styles.floatingPrint}
            >
              <Polaroid card={card} number={k + 5} />
            </div>
          ))}
        </div>
        <div ref={slot} className={styles.slot} aria-hidden="true" />
        <p className={styles.hint}>Into the scent — keep scrolling</p>
        <p className={styles.counter}>
          <span ref={counter}>000</span> <small>/ 100</small>
        </p>
        <p className="visually-hidden">Notes: {words.join(", ")}.</p>
      </div>
    </section>
  );
}
