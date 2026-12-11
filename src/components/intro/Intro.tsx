"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { getScent, SCENTS } from "@/data/scents";
import { BRAND } from "@/data/site";
import { useClock } from "@/hooks/useClock";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useRegisterAnchor } from "@/hooks/useRegisterAnchor";
import { clamp, damp } from "@/lib/math";
import { emitMist } from "@/lib/mist";
import { introMist } from "@/three/mistBus";
import { sceneFrame, useSceneStore } from "@/store/sceneStore";
import { useUiStore } from "@/store/uiStore";
import styles from "./Intro.module.css";

const SEEN_KEY = "ecorce-intro-seen";
const FILL_SECONDS = 1.6;
const DRAIN_PER_SECOND = 0.35;
const BLOOM_MS = 1100;
const FADE_MS = 900;
const RING_LENGTH = 2 * Math.PI * 34;
/** The intro's wine-dark ground behind the bottle: what its glass refracts until the page is revealed. */
const INTRO_GLASS_BACKDROP = "#2e1614";
const INTRO_SCENT = getScent("sika-lumiere") ?? SCENTS[0];

type Stage = "intro" | "bloom" | "leaving" | "gone";
type Phase = "loading" | "ready" | "bloom" | "leaving" | "gone";

function readSeen(): boolean {
  try {
    return window.sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

// Read once per page load, so finishing the intro does not cut its own fade-out short.
let seenOnLoad: boolean | null = null;
function seenAtLoad(): boolean {
  if (seenOnLoad === null) seenOnLoad = readSeen();
  return seenOnLoad;
}
const subscribeNothing = () => () => {};

function writeSeen(): void {
  try {
    window.sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Private mode can refuse storage; the intro simply plays again next visit.
  }
}

/**
 * Preloader and first impression: a glass bottle follows the pointer over a
 * dark room; press and hold (or hold Space) to spray. When the ring fills, the
 * mist blooms into cream and the maison is revealed.
 */
export function Intro() {
  const reduced = useReducedMotion();
  const sceneReady = useSceneStore((state) => state.sceneReady);
  const setIntroDone = useUiStore((state) => state.setIntroDone);
  const [stage, setStage] = useState<Stage>("intro");
  const seen = useSyncExternalStore(subscribeNothing, seenAtLoad, () => false);
  const skipped = seen || reduced;
  const phase: Phase = skipped ? "gone" : stage === "intro" ? (sceneReady ? "ready" : "loading") : stage;

  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const percent = useRef<HTMLSpanElement>(null);
  const pointer = useRef({ x: 0, y: 0, seen: false });
  const bottle = useRef({ x: 0, y: 0, tilt: 0, appear: 0, height: 0 });
  const holding = useRef(false);
  const fill = useRef(0);
  const shownPercent = useRef(0);
  const phaseRef = useRef<Phase>(phase);

  useLayoutEffect(() => {
    phaseRef.current = phase;
  });

  const go = useCallback((next: Exclude<Stage, "intro">) => {
    phaseRef.current = next;
    setStage(next);
  }, []);

  const finish = useCallback(() => {
    writeSeen();
    setIntroDone(true);
    go("leaving");
    window.setTimeout(() => go("gone"), FADE_MS);
  }, [go, setIntroDone]);

  const bloom = useCallback(
    (x: number, y: number) => {
      if (phaseRef.current !== "ready" && phaseRef.current !== "loading") return;
      holding.current = false;
      root.current?.style.setProperty("--bx", `${x}px`);
      root.current?.style.setProperty("--by", `${y}px`);
      emitMist(introMist, { x, y, angle: -Math.PI / 2, spread: 2.6, speed: 430, size: 46, life: 2.6, count: 180 });
      go("bloom");
      window.setTimeout(finish, BLOOM_MS);
    },
    [finish, go],
  );

  // Returning visitors (this tab) and reduced-motion visitors go straight in.
  useEffect(() => {
    if (skipped) setIntroDone(true);
  }, [skipped, setIntroDone]);

  // While the intro covers the page, the bottle's glass refracts the intro's dark ground, not the parchment below.
  const coversPage = phase === "loading" || phase === "ready";
  useEffect(() => {
    if (!coversPage) return;
    sceneFrame.backdropOverride = INTRO_GLASS_BACKDROP;
    return () => {
      sceneFrame.backdropOverride = null;
    };
  }, [coversPage]);

  useEffect(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    pointer.current = { x: w * 0.62, y: h * 0.52, seen: false };
    bottle.current = { x: w * 0.62, y: h * 0.62, tilt: 0, appear: 0, height: Math.min(h * 0.42, 420) };

    const onMove = (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY, seen: true };
    };
    const release = () => {
      holding.current = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
    };
  }, []);

  const nozzle = () => {
    const b = bottle.current;
    const reach = b.height * 0.44;
    return { x: b.x - Math.sin(b.tilt) * reach, y: b.y - Math.cos(b.tilt) * reach };
  };

  useClock(
    "update",
    (_time, dt) => {
      const b = bottle.current;
      const current = phaseRef.current;
      const p = pointer.current;
      const previousX = b.x;
      b.x = damp(b.x, p.x, 6, dt);
      b.y = damp(b.y, p.y + b.height * 0.12, 6, dt);
      const velocity = dt > 0 ? (b.x - previousX) / dt : 0;
      b.tilt = damp(b.tilt, clamp(-velocity * 0.0007, -0.35, 0.35), 8, dt);
      b.appear = damp(b.appear, current === "ready" ? 1 : 0, current === "ready" ? 3 : 7, dt);

      shownPercent.current = damp(shownPercent.current, sceneReady ? 100 : 88, sceneReady ? 6 : 1.2, dt);
      if (percent.current) percent.current.textContent = String(Math.round(shownPercent.current)).padStart(3, "0");

      if (current !== "ready") return;
      if (holding.current) {
        fill.current = Math.min(1, fill.current + dt / FILL_SECONDS);
        const tip = nozzle();
        emitMist(introMist, {
          x: tip.x,
          y: tip.y,
          angle: -0.55 - b.tilt,
          spread: 0.34,
          speed: 330,
          size: 24,
          life: 2.3,
          count: 5,
        });
      } else {
        fill.current = Math.max(0, fill.current - dt * DRAIN_PER_SECOND);
      }
      ring.current?.setAttribute("stroke-dashoffset", String(RING_LENGTH * (1 - fill.current)));
      if (fill.current >= 1) {
        const tip = nozzle();
        bloom(tip.x, tip.y);
      }
    },
    phase !== "gone",
  );

  useRegisterAnchor(
    "intro-bottle",
    "bottle",
    INTRO_SCENT.slug,
    (now) => {
      const b = bottle.current;
      return {
        x: b.x,
        y: b.y,
        height: b.height,
        rotX: 0.08,
        rotY: Math.sin(now * 0.7) * 0.4 + b.tilt * 0.6,
        rotZ: b.tilt,
        scale: b.appear,
      };
    },
    phase !== "gone" && sceneReady,
  );

  if (phase === "gone") return null;

  const startHold = () => {
    if (phaseRef.current === "ready") holding.current = true;
  };

  const skip = () => bloom(window.innerWidth / 2, window.innerHeight / 2);

  return (
    <div
      ref={root}
      className={styles.intro}
      data-phase={phase}
      onPointerDown={(event) => {
        if (event.target instanceof Element && event.target.closest("button")) return;
        pointer.current = { x: event.clientX, y: event.clientY, seen: true };
        startHold();
      }}
    >
      <div className={styles.room} aria-hidden="true" />

      <div className={styles.top}>
        <p className={styles.brand}>
          <span className={styles.wordmark}>{BRAND.wordmark}</span>
          <span className={styles.sub}>Maison de parfum, Accra</span>
        </p>
        <button type="button" className={styles.skip} onClick={skip}>
          Skip intro
        </button>
      </div>

      <p className={styles.headline}>
        <span>{BRAND.intro[0]}</span>
        <span>
          {BRAND.intro[1]} <em>{BRAND.introAccent}</em>
        </span>
      </p>

      <div className={styles.bottom}>
        <p className={styles.loading}>
          Distilling <span ref={percent}>000</span>%
        </p>

        <button
          type="button"
          className={styles.hold}
          data-cursor="Hold"
          disabled={phase !== "ready"}
          onKeyDown={(event) => {
            if ((event.key === " " || event.key === "Enter") && !event.repeat) {
              event.preventDefault();
              startHold();
            }
          }}
          onKeyUp={(event) => {
            if (event.key === " " || event.key === "Enter") holding.current = false;
          }}
          onPointerDown={(event) => {
            pointer.current = { x: event.clientX, y: event.clientY, seen: true };
            startHold();
          }}
        >
          <svg viewBox="0 0 80 80" className={styles.ring} aria-hidden="true">
            <circle cx="40" cy="40" r="34" className={styles.ringTrack} />
            <circle
              ref={ring}
              cx="40"
              cy="40"
              r="34"
              className={styles.ringFill}
              strokeDasharray={RING_LENGTH}
              strokeDashoffset={RING_LENGTH}
            />
          </svg>
          <span className={styles.holdLabel}>
            {phase === "loading" ? "Preparing the atelier" : "Press & hold to spray"}
          </span>
        </button>

        <p className={styles.coords}>Accra · 5.6037° N, 0.1870° W</p>
      </div>

      <div className={styles.bloom} aria-hidden="true" />
      <p className="visually-hidden" aria-live="polite">
        {phase === "ready" ? "Ready. Press and hold the spray button, or skip the intro." : ""}
      </p>
    </div>
  );
}
