/**
 * Scent-mist particle system shared by the WebGL intro spray and the 2D
 * contact-section mist. Coordinates are viewport pixels (y grows downward).
 *
 * Performance note: this is a per-frame hot path, so particle data lives in
 * preallocated typed arrays that are updated in place (an intentional,
 * contained exception to the immutable-data style used elsewhere).
 */
import { smoothstep } from "./math";

export interface MistSystem {
  capacity: number;
  cursor: number;
  px: Float32Array;
  py: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  age: Float32Array;
  life: Float32Array;
  size: Float32Array;
  seed: Float32Array;
  alive: Uint8Array;
}

export interface EmitOptions {
  x: number;
  y: number;
  /** Direction of the spray in radians (0 = right, -PI/2 = up). */
  angle: number;
  spread: number;
  speed: number;
  size: number;
  life: number;
  count: number;
}

const DRAG_PER_SECOND = 0.35;
const BUOYANCY = 22;
const TURBULENCE = 55;

export function createMist(capacity: number): MistSystem {
  return {
    capacity,
    cursor: 0,
    px: new Float32Array(capacity),
    py: new Float32Array(capacity),
    vx: new Float32Array(capacity),
    vy: new Float32Array(capacity),
    age: new Float32Array(capacity),
    life: new Float32Array(capacity),
    size: new Float32Array(capacity),
    seed: new Float32Array(capacity),
    alive: new Uint8Array(capacity),
  };
}

export function emitMist(mist: MistSystem, options: EmitOptions, random: () => number = Math.random): void {
  for (let n = 0; n < options.count; n++) {
    const i = mist.cursor;
    mist.cursor = (mist.cursor + 1) % mist.capacity;
    const angle = options.angle + (random() - 0.5) * options.spread;
    const speed = options.speed * (0.55 + random() * 0.9);
    mist.px[i] = options.x + (random() - 0.5) * 6;
    mist.py[i] = options.y + (random() - 0.5) * 6;
    mist.vx[i] = Math.cos(angle) * speed;
    mist.vy[i] = Math.sin(angle) * speed;
    mist.age[i] = 0;
    mist.life[i] = options.life * (0.7 + random() * 0.6);
    mist.size[i] = options.size * (0.6 + random() * 0.8);
    mist.seed[i] = random() * 100;
    mist.alive[i] = 1;
  }
}

/** Advances every live particle; returns how many are still alive. */
export function stepMist(mist: MistSystem, dt: number, time: number): number {
  const drag = Math.pow(DRAG_PER_SECOND, dt);
  let aliveCount = 0;
  for (let i = 0; i < mist.capacity; i++) {
    if (mist.alive[i] === 0) continue;
    const age = mist.age[i] + dt;
    if (age >= mist.life[i]) {
      mist.alive[i] = 0;
      continue;
    }
    const s = mist.seed[i];
    mist.vx[i] = mist.vx[i] * drag + Math.sin(mist.py[i] * 0.011 + time * 1.3 + s) * TURBULENCE * dt;
    mist.vy[i] =
      mist.vy[i] * drag + (Math.cos(mist.px[i] * 0.013 - time * 1.1 + s) * TURBULENCE - BUOYANCY) * dt;
    mist.px[i] += mist.vx[i] * dt;
    mist.py[i] += mist.vy[i] * dt;
    mist.age[i] = age;
    aliveCount++;
  }
  return aliveCount;
}

/** Opacity over a particle's life: quick fade-in, long soft fade-out. */
export function particleAlpha(age: number, life: number): number {
  const t = age / life;
  return smoothstep(0, 0.08, t) * Math.pow(1 - Math.min(1, t), 1.6);
}

/** Particles bloom as they drift. */
export function particleSize(base: number, age: number, life: number): number {
  return base * (1 + 2.4 * Math.min(1, age / life));
}
