"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { allNotes, SCENT_COUNT, SCENTS } from "@/data/scents";
import { BOUTIQUE, BRAND } from "@/data/site";
import { useClock } from "@/hooks/useClock";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useRegisterAnchor } from "@/hooks/useRegisterAnchor";
import { layoutFor, nearestIndex, offsetForIndex, slotPose, wrappedOffset, type CarouselLayout } from "@/lib/carousel";
import { mixHex } from "@/lib/color";
import { formatIndex } from "@/lib/format";
import { clamp, damp, easeInCubic, easeOutCubic, smoothstep, wrap } from "@/lib/math";
import type { Target } from "@/lib/travel";
import { applyMood, resetMood } from "@/motion/mood";
import { useSceneStore } from "@/store/sceneStore";
import { useUiStore } from "@/store/uiStore";
import { StarSeal } from "./StarSeal";
import styles from "./HomeView.module.css";

const WHEEL_GAIN = 0.004;
const SNAP_DELAY_MS = 150;
const SNAP_BIAS = 0.2;
const FOLLOW = 6.5;
const RISE_SECONDS = 1.2;
const FALL_SECONDS = 0.5;
const DRAG_CLICK_PX = 6;

interface Leaving {
  at: number;
  index: number;
  frozen: Target;
}

interface CarouselMotion {
  u: number;
  target: number;
  direction: number;
  layout: CarouselLayout | null;
  riseAt: number;
  leave: Leaving | null;
  activeIndex: number;
  drag: { x: number; startTarget: number; moved: number } | null;
  blockClick: boolean;
  snapTimer: number;
}

const seconds = () => performance.now() / 1000;

/** Rounds toward the direction of travel so a single wheel notch always advances. */
function snap(value: number, direction: number): number {
  if (direction > 0) return Math.ceil(value - SNAP_BIAS);
  if (direction < 0) return Math.floor(value + SNAP_BIAS);
  return Math.round(value);
}

function CarouselAnchor({ index, poseFor }: { index: number; poseFor: (i: number, now: number) => Target | null }) {
  const scent = SCENTS[index];
  useRegisterAnchor(`home-${scent.slug}`, "bottle", scent.slug, (now) => poseFor(index, now));
  return null;
}

/**
 * Home: ten bottles on a diagonal arc over the star seal. Scroll, drag or use
 * the arrow keys; the page colours blend between neighbouring scents. Choosing
 * the centre bottle flies it into its product page while the others fall away.
 */
export function HomeView() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const introDone = useUiStore((state) => state.introDone);
  const overlayOpen = useUiStore((state) => state.menuOpen || state.bagOpen);
  const startFlight = useSceneStore((state) => state.startFlight);
  const [active, setActive] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const manifesto = useRef<SVGGElement>(null);
  const notesRing = useRef<SVGGElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const motion = useRef<CarouselMotion>({
    u: 0,
    target: 0,
    direction: 0,
    layout: null,
    riseAt: -1,
    leave: null,
    activeIndex: 0,
    drag: null,
    blockClick: false,
    snapTimer: 0,
  });

  const poseFor = useCallback((i: number, now: number): Target | null => {
    const m = motion.current;
    if (!m.layout || m.riseAt < 0) return null;
    if (m.leave?.index === i) return m.leave.frozen;
    const d = wrappedOffset(i, m.u, SCENT_COUNT);
    const pose = slotPose(d, m.layout);
    if (!pose.visible) return null;

    const rise = easeOutCubic(clamp((now - m.riseAt - Math.abs(d) * 0.09) / RISE_SECONDS, 0, 1));
    const edge = 1 - smoothstep(2.3, 3.2, Math.abs(d));
    let y = pose.y + (1 - rise) * window.innerHeight * 0.75;
    let rotZ = pose.rotZ + Math.sin(now * 0.8 + i * 1.7) * 0.015;
    let scale = edge * (0.35 + 0.65 * rise);

    if (m.leave) {
      const fall = easeInCubic(clamp((now - m.leave.at) / FALL_SECONDS, 0, 1));
      y += fall * window.innerHeight * 1.1;
      rotZ += fall * 0.9 * (d < 0 ? 1 : -1);
      scale *= 1 - fall * 0.35;
    }

    return {
      x: pose.x,
      y,
      height: pose.height,
      rotX: 0.06,
      rotY: pose.rotY + Math.sin(now * 0.45 + i) * 0.2,
      rotZ,
      scale,
    };
  }, []);

  const fly = useCallback(
    (index: number) => {
      const m = motion.current;
      if (m.leave) return;
      const scent = SCENTS[index];
      const href = `/extraits/${scent.slug}`;
      const now = seconds();
      const frozen = poseFor(index, now);
      if (!frozen) {
        router.push(href);
        return;
      }
      m.leave = { at: now, index, frozen };
      startFlight({ slug: scent.slug, from: frozen });
      router.prefetch(href);
      window.setTimeout(() => router.push(href), reduced ? 0 : FALL_SECONDS * 1000);
    },
    [poseFor, reduced, router, startFlight],
  );

  const step = useCallback((delta: number) => {
    const m = motion.current;
    if (m.leave) return;
    m.direction = Math.sign(delta);
    m.target = Math.round(m.target) + delta;
  }, []);

  const select = (index: number) => {
    const m = motion.current;
    if (m.blockClick) {
      m.blockClick = false;
      return;
    }
    const centred = index === m.activeIndex && Math.abs(m.u - m.target) < 0.15;
    if (centred) {
      fly(index);
      return;
    }
    m.direction = 0;
    m.target = offsetForIndex(index, m.target, SCENT_COUNT);
  };

  // Layout follows the viewport.
  useEffect(() => {
    const update = () => {
      motion.current.layout = layoutFor(window.innerWidth, window.innerHeight);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Bottles rise in once the intro has revealed the page.
  useEffect(() => {
    if (introDone && motion.current.riseAt < 0) motion.current.riseAt = seconds() + 0.1;
  }, [introDone]);

  useEffect(() => () => resetMood(), []);

  // Wheel and keyboard drive the carousel (the home page itself never scrolls).
  useEffect(() => {
    const m = motion.current;
    const onWheel = (event: WheelEvent) => {
      if (overlayOpen || m.leave) return;
      event.preventDefault();
      const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      const scaled = event.deltaMode === 1 ? delta * 40 : delta;
      m.target += clamp(scaled, -160, 160) * WHEEL_GAIN;
      m.direction = Math.sign(scaled);
      window.clearTimeout(m.snapTimer);
      m.snapTimer = window.setTimeout(() => {
        m.target = snap(m.target, m.direction);
      }, SNAP_DELAY_MS);
    };
    const onKey = (event: KeyboardEvent) => {
      if (overlayOpen) return;
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(m.snapTimer);
    };
  }, [overlayOpen, step]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const m = motion.current;
    if (m.leave || event.button !== 0) return;
    m.drag = { x: event.clientX, startTarget: m.target, moved: 0 };
    m.blockClick = false;
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const m = motion.current;
    if (!m.drag || !m.layout) return;
    const dx = event.clientX - m.drag.x;
    m.drag.moved = Math.max(m.drag.moved, Math.abs(dx));
    if (m.drag.moved > DRAG_CLICK_PX && !stage.current?.hasPointerCapture(event.pointerId)) {
      stage.current?.setPointerCapture(event.pointerId);
    }
    m.direction = -Math.sign(dx);
    m.target = m.drag.startTarget - dx / m.layout.spacingX;
  };

  const onPointerUp = () => {
    const m = motion.current;
    if (!m.drag) return;
    m.blockClick = m.drag.moved > DRAG_CLICK_PX;
    if (m.blockClick) m.target = snap(m.target, m.direction);
    m.drag = null;
  };

  useClock("update", (time, dt) => {
    const m = motion.current;
    m.u = reduced ? m.target : damp(m.u, m.target, FOLLOW, dt);

    const index = nearestIndex(m.u, SCENT_COUNT);
    if (index !== m.activeIndex) {
      m.activeIndex = index;
      setActive(index);
    }

    const base = Math.floor(m.u);
    const t = m.u - base;
    const from = SCENTS[wrap(base, 0, SCENT_COUNT)].mood;
    const to = SCENTS[wrap(base + 1, 0, SCENT_COUNT)].mood;
    applyMood({ bg: mixHex(from.bg, to.bg, t), seal: mixHex(from.seal, to.seal, t), wall: mixHex(from.wall, to.wall, t) });

    manifesto.current?.setAttribute("transform", `rotate(${(-m.u * 14 + time * 1.6).toFixed(3)})`);
    notesRing.current?.setAttribute("transform", `rotate(${(m.u * 22 - time * 2.4).toFixed(3)})`);

    const now = seconds();
    buttons.current.forEach((button, i) => {
      if (!button) return;
      const pose = poseFor(i, now);
      if (!pose || pose.scale < 0.2) {
        button.style.visibility = "hidden";
        return;
      }
      const w = pose.height * 0.5 * pose.scale;
      const h = pose.height * pose.scale;
      button.style.visibility = "visible";
      button.style.width = `${w}px`;
      button.style.height = `${h}px`;
      button.style.transform = `translate3d(${pose.x - w / 2}px, ${pose.y - h / 2}px, 0)`;
    });
  });

  const scent = SCENTS[active];

  return (
    <main id="main" className={styles.home} data-ready={introDone}>
      <div className={styles.left}>
      <h1 className={styles.lede}>
        <span className="eyebrow">{BRAND.collection}</span>
        <span className={styles.ledeText}>
          {BRAND.intro[0]}
          <br />
          {BRAND.intro[1]} <em className="italic-accent">{BRAND.introAccent}</em>
        </span>
        <span className="visually-hidden"> — ÉCORCE, maison de parfum in Accra, Ghana</span>
      </h1>

      <ol className={styles.dashes} aria-label="Extraits">
        {SCENTS.map((item, i) => (
          <li key={item.slug} data-active={i === active}>
            <span className="visually-hidden">{item.name}</span>
          </li>
        ))}
      </ol>
      </div>

      <div className={styles.place}>
        <p className="eyebrow">{BRAND.location}</p>
        <p className={styles.hint}>Scroll, drag or use ← →</p>
      </div>

      <StarSeal notes={allNotes(scent)} manifestoRef={manifesto} notesRef={notesRing} />

      <div
        ref={stage}
        className={styles.stage}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {SCENTS.map((item, i) => (
          <button
            key={item.slug}
            type="button"
            ref={(node) => {
              buttons.current[i] = node;
            }}
            className={styles.hit}
            onClick={() => select(i)}
            data-cursor={i === active ? "View" : "Select"}
            aria-label={i === active ? `View ${item.name}, ${item.family}` : `Bring ${item.name} to the centre`}
          />
        ))}
      </div>

      <div className={styles.title} aria-live="polite">
        <p className={styles.number}>
          Nº {formatIndex(scent.index)} <span>/ {formatIndex(SCENT_COUNT)}</span>
        </p>
        <h2 key={scent.slug} className={styles.name}>
          {scent.name}
        </h2>
        <p className={styles.family}>{scent.family}</p>
      </div>

      <nav className={styles.controls} aria-label="Carousel">
        <button type="button" className={styles.arrow} onClick={() => step(-1)} aria-label="Previous extrait">
          ←
        </button>
        <Link
          href={`/extraits/${scent.slug}`}
          className={styles.discover}
          onClick={(event) => {
            event.preventDefault();
            fly(active);
          }}
        >
          Discover {scent.name}
        </Link>
        <button type="button" className={styles.arrow} onClick={() => step(1)} aria-label="Next extrait">
          →
        </button>
      </nav>

      <div className={styles.corners}>
        <Link href="/maison" className={styles.cornerLink} data-cursor="Visit">
          The maison in {BOUTIQUE.city} →
        </Link>
        <p className={styles.cornerNote}>
          {BOUTIQUE.area} · {BOUTIQUE.hours[0].days} {BOUTIQUE.hours[0].time}
        </p>
      </div>

      {SCENTS.map((item, i) => (
        <CarouselAnchor key={item.slug} index={i} poseFor={poseFor} />
      ))}
    </main>
  );
}
