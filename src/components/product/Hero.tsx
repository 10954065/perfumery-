"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SCENT_COUNT, type Scent } from "@/data/scents";
import { printsFor } from "@/data/site";
import { useClock } from "@/hooks/useClock";
import { elementTarget, useRegisterAnchor } from "@/hooks/useRegisterAnchor";
import { PLINTH_WIDTH } from "@/three/stillLifeSize";
import { BOTTLE_SIZES, type BottleSize } from "@/lib/bag";
import { formatGhs, formatIndex } from "@/lib/format";
import { clamp, easeOutCubic } from "@/lib/math";
import { useBagStore } from "@/store/bagStore";
import { useUiStore } from "@/store/uiStore";
import { Polaroid } from "./CampaignArt";
import { useTravelSlot } from "./TravelSlots";
import styles from "./Hero.module.css";

const PLINTH_RISE_SECONDS = 1.1;
/** The plinth never spans more than this share of the viewport width. */
const PLINTH_MAX_VIEWPORT = 0.9;

/** Deterministic pseudo-random in [0, 1) so server and client render the same letters. */
function seeded(i: number, k: number): number {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function BurstWord({ text, className, offset }: { text: string; className: string; offset: number }) {
  return (
    <span className={className} aria-hidden="true">
      {text.split("").map((char, i) => {
        const n = i + offset;
        const style = {
          "--dx": ((seeded(n, 1) - 0.5) * 760).toFixed(1),
          "--dy": ((seeded(n, 2) - 0.75) * 520).toFixed(1),
          "--dz": (seeded(n, 3) * 900).toFixed(1),
          "--r": ((seeded(n, 4) - 0.5) * 100).toFixed(1),
        } as CSSProperties;
        return (
          <span key={i} className={styles.letter} style={style}>
            {char === " " ? " " : char}
          </span>
        );
      })}
    </span>
  );
}

function LeafShadow({ className }: { className: string }) {
  const leaves = [
    [0, 0, -30],
    [40, -50, 10],
    [-46, -60, -60],
    [80, -110, 30],
    [-10, -130, -10],
    [120, -40, 60],
    [-90, -10, -80],
  ];
  return (
    <svg className={className} viewBox="-200 -260 400 400" aria-hidden="true">
      <path d="M-180 120 C -60 40 20 -40 160 -220" stroke="currentColor" strokeWidth="5" fill="none" />
      {leaves.map(([x, y, r]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="26" ry="62" transform={`rotate(${r} ${x} ${y})`} fill="currentColor" />
      ))}
    </svg>
  );
}

function SealStamp({ scent }: { scent: Scent }) {
  const text = `ÉCORCE · EXTRAIT DE PARFUM · Nº ${formatIndex(scent.index)} · ACCRA · `;
  return (
    <svg className={styles.stamp} viewBox="-50 -50 100 100" aria-hidden="true">
      <defs>
        <path id={`stamp-${scent.slug}`} d="M 0 -38 A 38 38 0 1 1 0 38 A 38 38 0 1 1 0 -38" />
      </defs>
      <g className={styles.stampRing}>
        <text>
          <textPath href={`#stamp-${scent.slug}`} textLength={Math.PI * 76 - 1} lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </g>
      <circle r="30" className={styles.stampDots} />
      <circle r="21" className={styles.stampCore} />
      <text className={styles.stampIndex} y="5" textAnchor="middle">
        {formatIndex(scent.index)}
      </text>
    </svg>
  );
}

function BuyBlock({ scent }: { scent: Scent }) {
  const [size, setSize] = useState<BottleSize>(50);
  const add = useBagStore((state) => state.add);
  const setBagOpen = useUiStore((state) => state.setBagOpen);

  return (
    <div className={styles.buy}>
      <div className={styles.sizes} role="radiogroup" aria-label="Bottle size">
        {BOTTLE_SIZES.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={size === option}
            className={styles.size}
            onClick={() => setSize(option)}
          >
            {option} ml
          </button>
        ))}
      </div>
      <p className={styles.price} aria-live="polite">
        {formatGhs(scent.prices[size])}
      </p>
      <button
        type="button"
        className={styles.add}
        data-cursor="Add"
        onClick={() => {
          add(scent.slug, size);
          setBagOpen(true);
        }}
      >
        Add to bag
      </button>
    </div>
  );
}

export function Hero({ scent }: { scent: Scent }) {
  const introDone = useUiStore((state) => state.introDone);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const risenAt = useRef(-1);
  const prints = printsFor(scent.slug, 3);
  const [line1, line2] = scent.lockup;

  useEffect(() => {
    if (introDone && risenAt.current < 0) risenAt.current = performance.now() / 1000;
  }, [introDone]);

  useTravelSlot("hero", section, (now) =>
    elementTarget(stage.current, { rotX: 0.05, rotY: Math.sin(now * 0.45) * 0.35 }),
  );

  useRegisterAnchor(
    "product-plinth",
    "plinth",
    scent.slug,
    (now) => {
      const box = stage.current?.getBoundingClientRect();
      if (!box || box.bottom < -700 || box.top > window.innerHeight + 200) return null;
      const rise = easeOutCubic(clamp((now - risenAt.current) / PLINTH_RISE_SECONDS, 0, 1));
      return {
        x: box.left + box.width / 2,
        y: box.bottom + (1 - rise) * 160,
        height: Math.min(box.height, (window.innerWidth * PLINTH_MAX_VIEWPORT) / PLINTH_WIDTH),
        rotX: 0,
        rotY: 0,
        rotZ: 0,
        scale: rise,
      };
    },
    introDone,
  );

  useClock("update", () => {
    const node = section.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.bottom < 0) return;
    const progress = clamp(-rect.top / rect.height, 0, 1);
    node.style.setProperty("--burst", easeOutCubic(progress).toFixed(4));
    node.style.setProperty("--scroll", progress.toFixed(4));
  });

  return (
    <section ref={section} className={styles.hero} data-ready={introDone} aria-labelledby="product-title">
      <LeafShadow className={`${styles.leaves} ${styles.leavesA}`} />
      <LeafShadow className={`${styles.leaves} ${styles.leavesB}`} />

      <div className={styles.copy}>
        <h1 id="product-title" ref={title} className={styles.title} aria-label={scent.name}>
          <BurstWord text={line1} className={styles.line1} offset={0} />
          <sup className={styles.number} aria-hidden="true">
            Nº{formatIndex(scent.index)}
          </sup>
          <BurstWord text={line2} className={styles.line2} offset={line1.length} />
        </h1>

        <p className={styles.family}>
          <span className={styles.rule} aria-hidden="true" />
          {scent.family}
        </p>
        <p className={styles.tagline}>{scent.tagline}</p>
        <p className={styles.description}>{scent.description}</p>

        <BuyBlock scent={scent} />

        <div className={styles.origin}>
          <SealStamp scent={scent} />
          <div>
            <p className="eyebrow">Composed in</p>
            <p className={styles.place}>
              {scent.origin[0]} — <em>{scent.origin[1]}</em>
            </p>
            <p className={styles.keyNotes}>
              {scent.notes.top.notes[0]} <span aria-hidden="true">✦</span> {scent.notes.heart.notes[0]}{" "}
              <span aria-hidden="true">✦</span> {scent.notes.base.notes[0]}
            </p>
          </div>
        </div>
      </div>

      <div ref={stage} className={styles.stage} aria-hidden="true" />

      <div className={styles.prints} aria-hidden="true">
        {prints.map((card, i) => (
          <Polaroid
            key={card.id}
            card={card}
            number={i + 2}
            className={styles.print}
            style={{ ["--i" as string]: i }}
          />
        ))}
      </div>

      <p className={styles.counter}>
        Nº {formatIndex(scent.index)} <span>/ {formatIndex(SCENT_COUNT)}</span>
      </p>
      <p className={styles.strength}>Extrait — {scent.concentration}%</p>
    </section>
  );
}
