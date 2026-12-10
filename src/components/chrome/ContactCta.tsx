"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { BOUTIQUE, CONCIERGE_EMAIL } from "@/data/site";
import { useClock } from "@/hooks/useClock";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { damp } from "@/lib/math";
import { createMist, emitMist, particleAlpha, particleSize, stepMist } from "@/lib/mist";
import styles from "./ContactCta.module.css";

const MIST_CAPACITY = 420;
const MAGNET_RADIUS = 190;
const MAGNET_PULL = 0.32;
const MAX_DPR = 1.5;
const SPRITE_SIZE = 64;

type CopyState = "idle" | "copied" | "failed";

function makeSprite(): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = SPRITE_SIZE;
  sprite.height = SPRITE_SIZE;
  const ctx = sprite.getContext("2d");
  if (!ctx) return sprite;
  const half = SPRITE_SIZE / 2;
  const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, "rgba(255, 244, 232, 0.9)");
  gradient.addColorStop(0.45, "rgba(250, 226, 206, 0.35)");
  gradient.addColorStop(1, "rgba(250, 226, 206, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  return sprite;
}

/**
 * "Come and smell the city": the cursor leaves a trail of scent mist, and a
 * magnetic orb sprays a cloud and copies the concierge address.
 */
export function ContactCta() {
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const orb = useRef<HTMLButtonElement>(null);
  const mist = useRef(createMist(MIST_CAPACITY));
  const sprite = useRef<HTMLCanvasElement | null>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const magnet = useRef({ x: 0, y: 0 });
  const inView = useRef(false);
  const alive = useRef(0);
  const [copy, setCopy] = useState<CopyState>("idle");

  useEffect(() => {
    const node = section.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      inView.current = entry.isIntersecting;
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = section.current;
    const surface = canvas.current;
    if (!node || !surface) return;
    sprite.current = makeSprite();
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      surface.width = Math.round(node.clientWidth * dpr);
      surface.height = Math.round(node.clientHeight * dpr);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (copy === "idle") return;
    const id = window.setTimeout(() => setCopy("idle"), 2600);
    return () => window.clearTimeout(id);
  }, [copy]);

  const localPoint = (clientX: number, clientY: number) => {
    const rect = section.current?.getBoundingClientRect();
    return rect ? { x: clientX - rect.left, y: clientY - rect.top } : null;
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const point = localPoint(event.clientX, event.clientY);
    if (!point) return;
    const previous = pointer.current;
    pointer.current = point;
    if (reduced || !previous) return;
    const dx = point.x - previous.x;
    const dy = point.y - previous.y;
    if (dx * dx + dy * dy < 9) return;
    emitMist(mist.current, {
      x: point.x,
      y: point.y,
      angle: Math.atan2(dy, dx),
      spread: 0.9,
      speed: 36,
      size: 16,
      life: 2.2,
      count: 2,
    });
  };

  const spray = () => {
    const rect = orb.current?.getBoundingClientRect();
    if (!rect) return;
    const point = localPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    if (point && !reduced) {
      emitMist(mist.current, {
        x: point.x,
        y: point.y - rect.height * 0.3,
        angle: -Math.PI / 2,
        spread: 1.5,
        speed: 230,
        size: 26,
        life: 3,
        count: 90,
      });
    }
    navigator.clipboard
      .writeText(CONCIERGE_EMAIL)
      .then(() => setCopy("copied"))
      .catch(() => setCopy("failed"));
  };

  const drawMist = (time: number, dt: number) => {
    const surface = canvas.current;
    const ctx = surface?.getContext("2d");
    const image = sprite.current;
    if (!surface || !ctx || !image) return;
    const m = mist.current;
    alive.current = stepMist(m, dt, time);
    const scale = surface.width / Math.max(1, section.current?.clientWidth ?? 1);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, surface.width, surface.height);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    for (let i = 0; i < m.capacity; i++) {
      if (m.alive[i] === 0) continue;
      const size = particleSize(m.size[i], m.age[i], m.life[i]);
      ctx.globalAlpha = particleAlpha(m.age[i], m.life[i]);
      ctx.drawImage(image, m.px[i] - size / 2, m.py[i] - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
  };

  const pullOrb = (dt: number) => {
    const node = orb.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const sectionRect = section.current?.getBoundingClientRect();
    const p = pointer.current;
    let tx = 0;
    let ty = 0;
    if (p && sectionRect && !reduced) {
      const cx = rect.left - sectionRect.left + rect.width / 2 - magnet.current.x;
      const cy = rect.top - sectionRect.top + rect.height / 2 - magnet.current.y;
      const dx = p.x - cx;
      const dy = p.y - cy;
      if (Math.hypot(dx, dy) < MAGNET_RADIUS) {
        tx = dx * MAGNET_PULL;
        ty = dy * MAGNET_PULL;
      }
    }
    magnet.current.x = damp(magnet.current.x, tx, 9, dt);
    magnet.current.y = damp(magnet.current.y, ty, 9, dt);
    node.style.transform = `translate3d(${magnet.current.x}px, ${magnet.current.y}px, 0)`;
  };

  useClock("update", (time, dt) => {
    if (!inView.current && alive.current === 0) return;
    drawMist(time, dt);
    pullOrb(dt);
  });

  const copyLabel =
    copy === "copied" ? "Address copied" : copy === "failed" ? "Copy unavailable — tap the address" : "Spray & copy";

  return (
    <section
      ref={section}
      className={styles.section}
      data-header-tone="dark"
      onPointerMove={onPointerMove}
      onPointerLeave={() => {
        pointer.current = null;
      }}
      aria-labelledby="contact-title"
    >
      <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
      <div className={styles.copy}>
        <p className="eyebrow">Akwaaba — the maison is open</p>
        <h2 id="contact-title" className={styles.title}>
          Come and smell <em>the city.</em>
        </h2>
        <p className={styles.lede}>
          Private consultations in {BOUTIQUE.area}. Ninety minutes, a perfumer, and the extrait that was already
          yours.
        </p>
        <a href={`mailto:${CONCIERGE_EMAIL}?subject=${encodeURIComponent("Consultation request")}`} className={styles.mail}>
          {CONCIERGE_EMAIL}
        </a>
        <p className={styles.hours}>{BOUTIQUE.hours[0].days} · {BOUTIQUE.hours[0].time}</p>
      </div>
      <button type="button" ref={orb} className={styles.orb} onClick={spray} data-cursor="Spray">
        <span className={styles.orbInner}>
          <span className={styles.orbLabel} aria-live="polite">
            {copyLabel}
          </span>
        </span>
      </button>
    </section>
  );
}
