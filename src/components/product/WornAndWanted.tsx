"use client";

import { useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import Link from "next/link";
import { getScent, type Scent } from "@/data/scents";
import { CAMPAIGN_FILTERS, cardsFor, type CampaignCategory } from "@/data/site";
import { CampaignArt } from "./CampaignArt";
import { useArc } from "./useArc";
import styles from "./Arc.module.css";

const STEP_DEG = 14;
const RIBBON_STEP_DEG = 11;
const RIBBON_PIECES = 18;
const RIBBON = ["Worn in Accra", "Campaign Nº1", "Shot at Labadi", "Oxford Street, after dark", "Aburi, after rain"];

type Filter = CampaignCategory | "all";

/** "Worn & wanted": a draggable arc of campaign prints, filterable by series. */
export function WornAndWanted({ scent }: { scent: Scent }) {
  const [filter, setFilter] = useState<Filter>("all");
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const ribbon = useRef<(HTMLElement | null)[]>([]);
  const visible = cardsFor(filter);

  const arc = useArc({
    stage,
    items: cards,
    count: visible.length,
    stepDeg: STEP_DEG,
    autoSpeed: 0.06,
    ribbon: { items: ribbon, count: RIBBON_PIECES, stepDeg: RIBBON_STEP_DEG, lift: 0.37 },
  });

  const choose = (next: Filter) => {
    cards.current = [];
    arc.reset();
    setFilter(next);
  };

  const guardDrag = (event: ReactMouseEvent) => {
    if (arc.consumeDrag()) event.preventDefault();
  };

  return (
    <section className={styles.section} aria-labelledby="worn-title">
      <header className={styles.head}>
        <h2 id="worn-title" className={styles.heading}>
          <span className={styles.headingBold} style={{ color: "var(--ink)" }}>
            Worn
          </span>{" "}
          <em className={styles.headingItalic}>&amp; wanted</em>
        </h2>
        <div className={styles.filters} role="group" aria-label="Filter the campaign">
          {CAMPAIGN_FILTERS.map((option) => (
            <button
              key={option}
              type="button"
              className={styles.filter}
              aria-pressed={filter === option}
              onClick={() => choose(option)}
            >
              {option}
            </button>
          ))}
        </div>
      </header>

      <div ref={stage} className={styles.stage} {...arc.handlers}>
        {visible.map((card, i) => {
          const related = getScent(card.scentSlug);
          return (
            <article
              key={`${filter}-${card.id}`}
              ref={(node) => {
                cards.current[i] = node;
              }}
              className={styles.card}
            >
              <Link
                href={`/extraits/${card.scentSlug}`}
                className={styles.photo}
                onClick={guardDrag}
                data-cursor="Wear"
                draggable={false}
                aria-label={`${card.title} — ${related?.name ?? "campaign"}`}
              >
                <CampaignArt art={card.art} scentSlug={card.scentSlug} className={styles.photoArt} />
                <span className={styles.photoCaption}>
                  <span className={styles.photoCategory}>{card.category}</span>
                  <span className={styles.photoTitle}>{card.title}</span>
                  {related && (
                    <span className={styles.photoScent}>
                      {related.slug === scent.slug ? "This extrait" : related.name}
                    </span>
                  )}
                </span>
              </Link>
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
            {RIBBON[j % RIBBON.length]} ✦
          </span>
        ))}
      </div>
    </section>
  );
}
