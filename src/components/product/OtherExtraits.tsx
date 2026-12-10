"use client";

import { useRef, type CSSProperties, type MouseEvent as ReactMouseEvent, type RefObject } from "react";
import Link from "next/link";
import { otherScents, type Scent } from "@/data/scents";
import { BRAND } from "@/data/site";
import { elementTarget, useRegisterAnchor } from "@/hooks/useRegisterAnchor";
import { formatGhs, formatIndex } from "@/lib/format";
import type { Target } from "@/lib/travel";
import { useSceneStore } from "@/store/sceneStore";
import { useUiStore } from "@/store/uiStore";
import { useTravelSlot } from "./TravelSlots";
import { ARC_CULL_DEG, DEG, useArc } from "./useArc";
import styles from "./Arc.module.css";

const STEP_DEG = 15;
const RIBBON_STEP_DEG = 11;
const RIBBON_PIECES = 18;
const BOTTLE_FILL = 0.84;

const nowSeconds = () => performance.now() / 1000;

const ribbonPieces = BRAND.ribbon
  .split("✦")
  .map((piece) => piece.trim())
  .filter(Boolean);

function cardPose(box: HTMLElement | null, theta: number | undefined, now: number, phase: number): Target | null {
  if (theta === undefined || Math.abs(theta) > ARC_CULL_DEG) return null;
  return elementTarget(box, {
    fill: BOTTLE_FILL,
    rotX: 0.04,
    rotY: -theta * DEG * 0.7 + Math.sin(now * 0.5 + phase) * 0.12,
  });
}

interface CardBottleProps {
  scent: Scent;
  index: number;
  boxes: RefObject<(HTMLDivElement | null)[]>;
  angles: RefObject<number[]>;
}

function CardBottle({ scent, index, boxes, angles }: CardBottleProps) {
  const introDone = useUiStore((state) => state.introDone);
  useRegisterAnchor(
    `arc-${scent.slug}`,
    "bottle",
    scent.slug,
    (now) => cardPose(boxes.current?.[index] ?? null, angles.current?.[index], now, index),
    introDone,
  );
  return null;
}

/**
 * "Other extraits": an edge-to-edge arc of the other nine scents, each with
 * its own glass bottle. The first, dashed card is "Yours" — the page's bottle
 * docks into it as the section reaches the middle of the screen.
 */
export function OtherExtraits({ scent }: { scent: Scent }) {
  const startFlight = useSceneStore((state) => state.startFlight);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const boxes = useRef<(HTMLDivElement | null)[]>([]);
  const ribbon = useRef<(HTMLElement | null)[]>([]);
  const items = [scent, ...otherScents(scent.slug)];

  const arc = useArc({
    stage,
    items: cards,
    count: items.length,
    stepDeg: STEP_DEG,
    autoSpeed: 0.05,
    ribbon: { items: ribbon, count: RIBBON_PIECES, stepDeg: RIBBON_STEP_DEG, lift: 0.36 },
  });

  useTravelSlot("others", section, (now) => cardPose(boxes.current[0], arc.angles.current[0], now, 0));

  const onCardClick = (event: ReactMouseEvent, index: number) => {
    if (arc.consumeDrag() || index === 0) {
      event.preventDefault();
      return;
    }
    const target = items[index];
    const pose = cardPose(boxes.current[index], arc.angles.current[index], nowSeconds(), index);
    if (pose) startFlight({ slug: target.slug, from: pose });
  };

  return (
    <section ref={section} className={styles.section} aria-labelledby="others-title">
      <header className={styles.head}>
        <h2 id="others-title" className={styles.heading}>
          <span className={styles.headingBold}>Other</span> <em className={styles.headingItalic}>extraits</em>
        </h2>
        <Link href="/" className={styles.headLink}>
          View the whole collection <span aria-hidden="true">→</span>
        </Link>
      </header>

      <div ref={stage} className={styles.stage} {...arc.handlers}>
        {items.map((item, i) => {
          const yours = i === 0;
          return (
            <article
              key={item.slug}
              ref={(node) => {
                cards.current[i] = node;
              }}
              className={styles.card}
              data-yours={yours}
              style={{ "--tint": item.mood.wall } as CSSProperties}
            >
              <Link
                href={`/extraits/${item.slug}`}
                className={styles.cardFace}
                onClick={(event) => onCardClick(event, i)}
                aria-label={yours ? `${item.name} — the extrait you are viewing` : `View ${item.name}`}
                aria-current={yours ? "page" : undefined}
                data-cursor={yours ? "Yours" : "View"}
                draggable={false}
              >
                <span className={styles.cardNumber}>Nº {formatIndex(item.index)}</span>
                <span className={styles.cardDot} aria-hidden="true" />
                <div
                  ref={(node) => {
                    boxes.current[i] = node;
                  }}
                  className={styles.cardBottle}
                  aria-hidden="true"
                />
                {yours && <span className={styles.yours}>Yours</span>}
              </Link>
              <div className={styles.cardMeta}>
                <h3 className={styles.cardName}>{item.name}</h3>
                <p className={styles.cardFamily}>{item.family}</p>
                <p className={styles.cardPrice}>{yours ? "wearing now" : `from ${formatGhs(item.prices[50])}`}</p>
              </div>
            </article>
          );
        })}

        {Array.from({ length: RIBBON_PIECES }, (_, j) => (
          <span
            key={j}
            ref={(node) => {
              ribbon.current[j] = node;
            }}
            className={styles.ribbon}
            aria-hidden="true"
          >
            {ribbonPieces[j % ribbonPieces.length]} ✦
          </span>
        ))}
      </div>

      {items.slice(1).map((item, k) => (
        <CardBottle key={item.slug} scent={item} index={k + 1} boxes={boxes} angles={arc.angles} />
      ))}
    </section>
  );
}
