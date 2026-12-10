"use client";

import { useRef, useState } from "react";
import { allNotes, type NoteTier, type Scent } from "@/data/scents";
import { printsFor } from "@/data/site";
import { stickyProgress, useClock } from "@/hooks/useClock";
import { elementTarget } from "@/hooks/useRegisterAnchor";
import { Polaroid } from "./CampaignArt";
import { useTravelSlot } from "./TravelSlots";
import styles from "./Composition.module.css";

const TIER_LABELS = ["Top", "Heart", "Base"] as const;
const NUMERALS = ["I", "II", "III"] as const;
const RING_R = 46;

function tierFor(progress: number): number {
  if (progress < 0.34) return 0;
  if (progress < 0.67) return 1;
  return 2;
}

function Tier({ tier, index, active, align }: { tier: NoteTier; index: number; active: boolean; align: "start" | "end" }) {
  return (
    <div className={styles.tier} data-active={active} data-align={align}>
      <p className={styles.tierLabel}>
        <span className={styles.numeral}>{NUMERALS[index]}</span> {TIER_LABELS[index]} notes
      </p>
      <ul className={styles.notes}>
        {tier.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
      <p className={styles.caption}>{tier.caption}</p>
    </div>
  );
}

/** The composition: three movements orbit the bottle as the page scrolls. */
export function Composition({ scent }: { scent: Scent }) {
  const section = useRef<HTMLElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGGElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [tier, setTier] = useState(0);
  const tierRef = useRef(0);
  const prints = printsFor(scent.slug, 7).slice(5, 7);
  const ringText = `${allNotes(scent).join(" · ")} · `.toUpperCase();

  useTravelSlot("composition", section, (now) => {
    const p = stickyProgress(section.current);
    return elementTarget(slot.current, {
      rotX: 0.04,
      rotY: p * Math.PI + Math.sin(now * 0.4) * 0.15,
    });
  });

  useClock("update", (time) => {
    const node = section.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    const p = stickyProgress(node);
    ring.current?.setAttribute("transform", `rotate(${(p * 200 + time * 3).toFixed(2)})`);
    if (bar.current) bar.current.style.transform = `scaleX(${p.toFixed(4)})`;
    const next = tierFor(p);
    if (next !== tierRef.current) {
      tierRef.current = next;
      setTier(next);
    }
  });

  return (
    <section ref={section} className={styles.composition} aria-labelledby="composition-title">
      <div className={styles.sticky}>
        <div className={styles.left}>
          <p className="eyebrow">The composition</p>
          <h2 id="composition-title" className={styles.title}>
            <span className={styles.titleBold}>Three movements,</span>
            <em className={styles.titleItalic}>one signature.</em>
          </h2>
          <Tier tier={scent.notes.top} index={0} active={tier === 0} align="start" />
        </div>

        <div className={styles.center}>
          <svg className={styles.ring} viewBox="-50 -50 100 100" aria-hidden="true">
            <defs>
              <path id={`ring-${scent.slug}`} d={`M 0 ${-RING_R} A ${RING_R} ${RING_R} 0 1 1 0 ${RING_R} A ${RING_R} ${RING_R} 0 1 1 0 ${-RING_R}`} />
            </defs>
            <circle r="49" className={styles.ringDots} />
            <circle r="40" className={styles.ringLine} />
            <g ref={ring}>
              <text className={styles.ringText}>
                <textPath href={`#ring-${scent.slug}`} textLength={Math.PI * 2 * RING_R - 1} lengthAdjust="spacing">
                  {ringText}
                </textPath>
              </text>
            </g>
          </svg>
          <div ref={slot} className={styles.slot} aria-hidden="true" />
        </div>

        <div className={styles.right}>
          <Tier tier={scent.notes.heart} index={1} active={tier === 1} align="end" />
          <Tier tier={scent.notes.base} index={2} active={tier === 2} align="end" />
        </div>

        <div className={styles.prints} aria-hidden="true">
          {prints.map((card, i) => (
            <Polaroid key={card.id} card={card} number={i + 7} className={styles.print} />
          ))}
        </div>

        <div className={styles.progress} aria-hidden="true">
          <div className={styles.progressLabels}>
            {TIER_LABELS.map((label, i) => (
              <span key={label} data-active={tier === i}>
                {label}
              </span>
            ))}
          </div>
          <div className={styles.track}>
            <span ref={bar} className={styles.bar} />
          </div>
        </div>
      </div>
    </section>
  );
}
