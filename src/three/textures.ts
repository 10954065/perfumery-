/**
 * Procedural canvas textures (labels, wood, stone, leaves). Generated at
 * runtime so the site ships no image assets for its 3D scene.
 */
import * as THREE from "three";
import type { LabelStyle, Scent } from "@/data/scents";
import { formatIndex } from "@/lib/format";

type Random = () => number;

export function seededRandom(seed: number): Random {
  let state = Math.max(1, Math.floor(seed) % 2147483647);
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas is not available");
  return [canvas, ctx];
}

function toTexture(canvas: HTMLCanvasElement, repeat = false): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  if (repeat) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
  }
  return texture;
}

/** Wood with wavy grain, for sphere/block caps. */
export function woodTexture(base: string, grain: string, seed: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 512);
  const random = seededRandom(seed);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  for (let line = 0; line < 150; line++) {
    const x0 = random() * 512;
    const amp = 4 + random() * 14;
    const freq = 0.006 + random() * 0.012;
    const phase = random() * Math.PI * 2;
    ctx.beginPath();
    for (let y = 0; y <= 512; y += 8) {
      const x = x0 + Math.sin(y * freq + phase) * amp;
      if (y === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = grain;
    ctx.globalAlpha = 0.06 + random() * 0.3;
    ctx.lineWidth = 0.6 + random() * 2.6;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return toTexture(canvas, true);
}

/** Speckled stone; with `pores` it reads as travertine. */
export function stoneTexture(base: string, speck: string, seed: number, pores: boolean): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 512);
  const random = seededRandom(seed);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  for (let band = 0; band < 26; band++) {
    ctx.globalAlpha = 0.04 + random() * 0.07;
    ctx.fillStyle = random() > 0.5 ? speck : "#ffffff";
    ctx.fillRect(0, random() * 512, 512, 4 + random() * 22);
  }
  const count = pores ? 420 : 900;
  for (let i = 0; i < count; i++) {
    ctx.globalAlpha = pores ? 0.18 + random() * 0.35 : 0.08 + random() * 0.2;
    ctx.fillStyle = speck;
    ctx.beginPath();
    const w = pores ? 1 + random() * 7 : 0.5 + random() * 1.5;
    ctx.ellipse(random() * 512, random() * 512, w, w * (pores ? 0.35 : 1), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return toTexture(canvas, true);
}

/** A dried leaf with midrib and veins (also tinted green for Aburi). */
export function leafTexture(base: string, vein: string, seed: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 512);
  const random = seededRandom(seed);
  const gradient = ctx.createLinearGradient(0, 0, 256, 512);
  gradient.addColorStop(0, base);
  gradient.addColorStop(1, vein);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 512);
  ctx.strokeStyle = vein;
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 512);
  ctx.lineTo(128, 0);
  ctx.stroke();
  ctx.lineWidth = 1.6;
  for (let y = 40; y < 500; y += 34 + random() * 10) {
    for (const side of [-1, 1]) {
      ctx.globalAlpha = 0.35 + random() * 0.3;
      ctx.beginPath();
      ctx.moveTo(128, y + 30);
      ctx.quadraticCurveTo(128 + side * 50, y + 14, 128 + side * 120, y - 10);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  return toTexture(canvas);
}

/** Petal colour bleeding from a warm heart, like frangipani. */
export function petalTexture(petal: string, heart: string): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(128, 256);
  const gradient = ctx.createLinearGradient(0, 256, 0, 0);
  gradient.addColorStop(0, heart);
  gradient.addColorStop(0.42, petal);
  gradient.addColorStop(1, petal);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 256);
  return toTexture(canvas);
}

/** Soft radial blob used for fake contact shadows. */
export function shadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 256);
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, "rgba(40,20,12,0.75)");
  gradient.addColorStop(0.5, "rgba(40,20,12,0.28)");
  gradient.addColorStop(1, "rgba(40,20,12,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

interface LabelPalette {
  paper: string;
  ink: string;
  rule: string;
}

const LABEL_PALETTES: Record<LabelStyle, LabelPalette> = {
  cream: { paper: "#e4d7c2", ink: "#5c1c1e", rule: "#a68752" },
  noir: { paper: "#17110f", ink: "#c9a865", rule: "#b0935c" },
  oxblood: { paper: "#5c1c1e", ink: "#eadcc6", rule: "#c9a865" },
};

function cssFont(variable: string, fallback: string): string {
  if (typeof document === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value || fallback;
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, font: (size: number) => string, start: number, maxWidth: number): void {
  let size = start;
  ctx.font = font(size);
  while (size > 12 && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    ctx.font = font(size);
  }
}

function drawLabel(canvas: HTMLCanvasElement, scent: Scent): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  const palette = LABEL_PALETTES[scent.bottle.label];
  const serif = cssFont("--font-cormorant", "Garamond, Georgia, serif");
  const sans = cssFont("--font-jost", "Futura, Helvetica, Arial, sans-serif");

  ctx.fillStyle = palette.paper;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = palette.rule;
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.lineWidth = 1;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.fillStyle = palette.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const letterSpaced = (text: string) => text.split("").join(" ");

  ctx.font = `500 ${Math.round(w * 0.06)}px ${sans}`;
  ctx.fillText(letterSpaced("ÉCORCE"), w / 2, h * 0.16);
  ctx.font = `500 ${Math.round(w * 0.026)}px ${sans}`;
  ctx.fillText(letterSpaced("MAISON DE PARFUM · ACCRA"), w / 2, h * 0.24);

  const nameFont = (size: number) => `italic 500 ${size}px ${serif}`;
  const [line1, line2] = scent.lockup;
  fitFont(ctx, line1, nameFont, Math.round(w * 0.17), w * 0.78);
  ctx.fillText(line1, w / 2, h * 0.45);
  fitFont(ctx, line2, nameFont, Math.round(w * 0.17), w * 0.78);
  ctx.fillText(line2, w / 2, h * 0.62);

  ctx.beginPath();
  ctx.moveTo(w / 2, h * 0.715);
  ctx.lineTo(w / 2 + 6, h * 0.73);
  ctx.lineTo(w / 2, h * 0.745);
  ctx.lineTo(w / 2 - 6, h * 0.73);
  ctx.closePath();
  ctx.fill();

  ctx.font = `500 ${Math.round(w * 0.028)}px ${sans}`;
  ctx.fillText(letterSpaced(`Nº ${formatIndex(scent.index)} · EXTRAIT DE PARFUM`), w / 2, h * 0.82);
  ctx.font = `500 ${Math.round(w * 0.024)}px ${sans}`;
  ctx.fillText(letterSpaced("50 ML · 1.7 FL OZ"), w / 2, h * 0.885);
}

/** Label texture; redrawn once web fonts have loaded. */
export function labelTexture(scent: Scent, aspect: number): THREE.CanvasTexture {
  const width = 512;
  const [canvas] = createCanvas(width, Math.round(width * aspect));
  drawLabel(canvas, scent);
  const texture = toTexture(canvas);
  texture.anisotropy = 8;
  if (typeof document !== "undefined" && document.fonts) {
    document.fonts.ready
      .then(() => {
        drawLabel(canvas, scent);
        texture.needsUpdate = true;
      })
      .catch(() => {
        // Fonts failed to load: the fallback-font label drawn above stays in place.
      });
  }
  return texture;
}
