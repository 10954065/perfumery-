import type { Ref } from "react";
import { BRAND } from "@/data/site";
import { fitTextToCircle, type RingType } from "@/lib/arcText";
import styles from "./HomeView.module.css";

const POINTS = 18;
const OUTER = 100;
const INNER = 84;
const TICKS = 120;
// Rings, outside in: star, rule (91), manifesto, notes, rule (65), ticks, dotted rule (56).
// The centre stays clear of text so the scent's title can sit inside it.
const RULE_OUTER_R = 91;
const MANIFESTO_R = 72;
const NOTES_R = 66.8;
const RULE_INNER_R = 65;
const TICK_INNER_R = 59;
const TICK_LONG_R = 57.8;
const TICK_OUTER_R = 63;
const RULE_DOTTED_R = 56;
// Advances measured in the browser: Cormorant Garamond 500 caps (manifesto), Jost 500 caps (notes).
const MANIFESTO_TYPE: RingType = { size: 11, min: 8.5, max: 12, advance: 0.515 };
const NOTES_TYPE: RingType = { size: 3.2, min: 2.8, max: 3.6, advance: 0.533 };

function starPath(): string {
  const steps = POINTS * 2;
  const parts: string[] = [];
  for (let k = 0; k < steps; k++) {
    const angle = (k * Math.PI) / POINTS - Math.PI / 2;
    const radius = k % 2 === 0 ? OUTER : INNER;
    const x = (Math.cos(angle) * radius).toFixed(2);
    const y = (Math.sin(angle) * radius).toFixed(2);
    parts.push(`${k === 0 ? "M" : "L"}${x} ${y}`);
  }
  return `${parts.join(" ")} Z`;
}

function circumference(r: number): number {
  return Math.PI * 2 * r;
}

function circlePath(r: number): string {
  return `M 0 ${-r} A ${r} ${r} 0 1 1 0 ${r} A ${r} ${r} 0 1 1 0 ${-r}`;
}

const STAR = starPath();
const TICK_LINES = Array.from({ length: TICKS }, (_, i) => {
  const angle = (i / TICKS) * Math.PI * 2;
  const long = i % 5 === 0;
  const r1 = long ? TICK_LONG_R : TICK_INNER_R;
  const r2 = TICK_OUTER_R;
  // Rounded so the server and the browser print identical attributes (no hydration mismatch).
  const round = (value: number) => Number(value.toFixed(3));
  return {
    x1: round(Math.cos(angle) * r1),
    y1: round(Math.sin(angle) * r1),
    x2: round(Math.cos(angle) * r2),
    y2: round(Math.sin(angle) * r2),
  };
});

interface StarSealProps {
  notes: readonly string[];
  manifestoRef: Ref<SVGGElement>;
  notesRef: Ref<SVGGElement>;
}

/** The star-shaped seal behind the home carousel, coloured by the current mood. */
export function StarSeal({ notes, manifestoRef, notesRef }: StarSealProps) {
  const manifesto = fitTextToCircle(BRAND.manifesto, MANIFESTO_R, MANIFESTO_TYPE);
  const notesRing = fitTextToCircle(`${notes.join(" · ")} · `, NOTES_R, NOTES_TYPE);

  return (
    <svg className={styles.seal} viewBox="-100 -100 200 200" aria-hidden="true">
      <defs>
        <path id="seal-manifesto" d={circlePath(MANIFESTO_R)} />
        <path id="seal-notes" d={circlePath(NOTES_R)} />
        <filter id="seal-grain">
          <feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="2" seed="4" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 0.85  0 0 0 0 0.7  0 0 0 0.18 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>

      <path d={STAR} className={styles.sealStar} />
      <path d={STAR} filter="url(#seal-grain)" fill="#fff" />
      <circle r={RULE_OUTER_R} className={styles.sealLine} />

      <g ref={manifestoRef}>
        <text className={styles.sealManifesto} style={{ fontSize: manifesto.fontSize }}>
          <textPath href="#seal-manifesto" textLength={circumference(MANIFESTO_R) - 1} lengthAdjust="spacing">
            {manifesto.text}
          </textPath>
        </text>
      </g>

      <circle r={RULE_INNER_R} className={styles.sealLine} />
      <g className={styles.sealTicks}>
        {TICK_LINES.map((tick, i) => (
          <line key={i} x1={tick.x1} y1={tick.y1} x2={tick.x2} y2={tick.y2} />
        ))}
      </g>

      <g ref={notesRef}>
        <text className={styles.sealNotes} style={{ fontSize: notesRing.fontSize }}>
          <textPath href="#seal-notes" textLength={circumference(NOTES_R) - 1} lengthAdjust="spacing">
            {notesRing.text}
          </textPath>
        </text>
      </g>
      <circle r={RULE_DOTTED_R} className={styles.sealLineFaint} />
    </svg>
  );
}
