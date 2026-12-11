"use client";

import { Fragment, useRef, type CSSProperties } from "react";
import type { Scent } from "@/data/scents";
import { stickyProgress, useClock } from "@/hooks/useClock";
import { elementTarget } from "@/hooks/useRegisterAnchor";
import { formatIndex, splitInitial } from "@/lib/format";
import { useTravelSlot } from "./TravelSlots";
import styles from "./Story.module.css";

/**
 * The story: a pinned stage where the paragraph, opened by a drop cap, flips
 * up word by word while the bottle makes one full showcase turn.
 */
export function Story({ scent }: { scent: Scent }) {
  const section = useRef<HTMLElement>(null);
  const words = useRef<HTMLParagraphElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const { initial, words: storyWords } = splitInitial(scent.story);

  useTravelSlot("story", section, (now) => {
    const p = stickyProgress(section.current);
    return elementTarget(slot.current, {
      rotX: 0.04,
      rotY: p * Math.PI * 2 + Math.sin(now * 0.4) * 0.08,
      rotZ: Math.sin(p * Math.PI) * 0.07,
    });
  });

  useClock("update", () => {
    const node = section.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    words.current?.style.setProperty("--p", stickyProgress(node).toFixed(4));
  });

  return (
    <section ref={section} className={styles.story} aria-labelledby="story-title">
      <div className={styles.sticky}>
        <div className={styles.text}>
          <p className={`eyebrow ${styles.eyebrow}`} id="story-title">
            The story · Nº {formatIndex(scent.index)}
          </p>
          {/* Read whole by assistive tech; the animated copy below splits its first letter off. */}
          <p className="visually-hidden">{scent.story}</p>
          <p
            ref={words}
            className={styles.words}
            aria-hidden="true"
            style={{ "--n": storyWords.length + 1 } as CSSProperties}
          >
            <span className={styles.initial} style={{ "--i": 0 } as CSSProperties}>
              {initial}
            </span>
            {/* The space sits between the inline-block words: inside one it would collapse. */}
            {storyWords.map((word, i) => (
              <Fragment key={i}>
                {i > 0 && " "}
                <span className={styles.word} style={{ "--i": i + 1 } as CSSProperties}>
                  {word}
                </span>
              </Fragment>
            ))}
          </p>
          <dl className={styles.facts}>
            <div>
              <dt>Distilled in</dt>
              <dd>{scent.origin[0]}</dd>
            </div>
            <div>
              <dt>Concentration</dt>
              <dd>{scent.concentration}% extrait</dd>
            </div>
            <div>
              <dt>Aged</dt>
              <dd>Six weeks, in the dark</dd>
            </div>
          </dl>
        </div>
        <div ref={slot} className={styles.slot} aria-hidden="true" />
      </div>
    </section>
  );
}
