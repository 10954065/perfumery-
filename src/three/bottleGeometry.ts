/**
 * Procedural bottle geometry: five glass silhouettes × five cap styles.
 * Units are "bottle units"; BottleModel normalises the assembled bottle to a
 * total height of 1 so anchors can size it in pixels.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { BottleShape, CapStyle } from "@/data/scents";
import {
  chamferedProfile,
  clipProfileAt,
  profileHeight,
  scaleProfile,
  superellipseProfile,
  type ProfilePoint,
} from "@/lib/bottleProfile";

export const NECK_HEIGHT = 0.05;
export const COLLAR_HEIGHT = 0.035;
/** Height of glass neck + gold collar between the body and the cap. */
export const SHOULDER = NECK_HEIGHT + COLLAR_HEIGHT;

const LATHE_SEGMENTS = 72;
const FILL_LEVEL = 0.8;

export interface BottleParts {
  body: THREE.BufferGeometry;
  juice: THREE.BufferGeometry;
  neck: THREE.BufferGeometry;
  collar: THREE.BufferGeometry;
  label: THREE.BufferGeometry;
  /** Label height / width, used to size its canvas texture. */
  labelAspect: number;
  bodyHeight: number;
}

export interface CapPart {
  geometry: THREE.BufferGeometry;
  accent: boolean;
}

export interface CapParts {
  parts: CapPart[];
  height: number;
}

interface LabelGeometry {
  geometry: THREE.BufferGeometry;
  aspect: number;
}

function lathe(profile: readonly ProfilePoint[], segments = LATHE_SEGMENTS, phiStart = 0): THREE.LatheGeometry {
  const points = profile.map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(points, segments, phiStart);
}

/** Splits shared vertices so each facet gets its own flat normal. */
function faceted(geometry: THREE.BufferGeometry): THREE.BufferGeometry {
  const flat = geometry.toNonIndexed();
  flat.computeVertexNormals();
  geometry.dispose();
  return flat;
}

function cylinderLabel(radius: number, height: number, arc: number, centerY: number): LabelGeometry {
  const geometry = new THREE.CylinderGeometry(radius, radius, height, 32, 1, true, -arc / 2, arc);
  geometry.translate(0, centerY, 0);
  return { geometry, aspect: height / (radius * arc) };
}

function planeLabel(width: number, height: number, centerY: number, z: number): LabelGeometry {
  const geometry = new THREE.PlaneGeometry(width, height);
  geometry.translate(0, centerY, z);
  return { geometry, aspect: height / width };
}

function juiceProfile(outer: readonly ProfilePoint[], radiusScale: number): ProfilePoint[] {
  const height = profileHeight(outer);
  return clipProfileAt(scaleProfile(outer, radiusScale, 0.93, 0.02), height * FILL_LEVEL);
}

interface BodyParts {
  body: THREE.BufferGeometry;
  juice: THREE.BufferGeometry;
  label: LabelGeometry;
  height: number;
}

function roundBody(): BodyParts {
  const outer = superellipseProfile(0.3, 0.28, 3.6, 64);
  const height = profileHeight(outer);
  return {
    body: lathe(outer),
    juice: lathe(juiceProfile(outer, 0.9)),
    label: cylinderLabel(0.304, 0.2, 1.05, height * 0.46),
    height,
  };
}

function tallBody(): BodyParts {
  const outer = superellipseProfile(0.13, 0.33, 8, 64);
  const height = profileHeight(outer);
  return {
    body: lathe(outer),
    juice: lathe(juiceProfile(outer, 0.86)),
    label: cylinderLabel(0.1335, 0.25, 1.7, height * 0.45),
    height,
  };
}

function squareBody(): BodyParts {
  const height = 0.5;
  const body = new RoundedBoxGeometry(0.46, height, 0.3, 6, 0.05);
  body.translate(0, height / 2, 0);
  const juice = new RoundedBoxGeometry(0.4, 0.38, 0.24, 4, 0.04);
  juice.translate(0, 0.02 + 0.19, 0);
  return { body, juice, label: planeLabel(0.3, 0.24, height * 0.48, 0.153), height };
}

function flaskBody(): BodyParts {
  const outer = superellipseProfile(0.27, 0.3, 3, 64);
  const height = profileHeight(outer);
  const body = lathe(outer);
  body.scale(1, 1, 0.55);
  const juice = lathe(juiceProfile(outer, 0.88));
  juice.scale(1, 1, 0.5);
  const label = cylinderLabel(0.275, 0.22, 0.95, height * 0.46);
  label.geometry.scale(1, 1, 0.55);
  return { body, juice, label: { geometry: label.geometry, aspect: 0.22 / 0.25 }, height };
}

function facetedBody(): BodyParts {
  const radius = 0.22;
  const height = 0.54;
  const outer = chamferedProfile(radius, height, 0.035);
  const sides = 8;
  // phiStart rotates the prism so a flat facet faces the camera.
  const body = faceted(lathe(outer, sides, Math.PI / sides));
  const juice = faceted(lathe(juiceProfile(outer, 0.86), sides, Math.PI / sides));
  const apothem = radius * Math.cos(Math.PI / sides);
  const facetWidth = 2 * radius * Math.sin(Math.PI / sides);
  return { body, juice, label: planeLabel(facetWidth * 0.86, 0.24, height * 0.5, apothem + 0.002), height };
}

const BODY_BUILDERS: Record<BottleShape, () => BodyParts> = {
  round: roundBody,
  tall: tallBody,
  square: squareBody,
  flask: flaskBody,
  faceted: facetedBody,
};

const bottleCache = new Map<BottleShape, BottleParts>();

export function bottleParts(shape: BottleShape): BottleParts {
  const cached = bottleCache.get(shape);
  if (cached) return cached;
  const { body, juice, label, height } = BODY_BUILDERS[shape]();
  const neck = new THREE.CylinderGeometry(0.055, 0.062, NECK_HEIGHT, 40);
  neck.translate(0, height + NECK_HEIGHT / 2, 0);
  const collar = new THREE.CylinderGeometry(0.078, 0.078, COLLAR_HEIGHT, 48);
  collar.translate(0, height + NECK_HEIGHT + COLLAR_HEIGHT / 2, 0);
  const parts: BottleParts = {
    body,
    juice,
    neck,
    collar,
    label: label.geometry,
    labelAspect: label.aspect,
    bodyHeight: height,
  };
  bottleCache.set(shape, parts);
  return parts;
}

function sphereCap(): CapParts {
  const geometry = new THREE.SphereGeometry(0.15, 48, 32);
  geometry.translate(0, 0.15, 0);
  return { parts: [{ geometry, accent: false }], height: 0.3 };
}

function blockCap(): CapParts {
  const geometry = new RoundedBoxGeometry(0.3, 0.2, 0.2, 4, 0.03);
  geometry.translate(0, 0.1, 0);
  return { parts: [{ geometry, accent: false }], height: 0.2 };
}

function columnCap(): CapParts {
  const geometry = new THREE.CylinderGeometry(0.085, 0.085, 0.27, 48);
  geometry.translate(0, 0.135, 0);
  const ring = new THREE.CylinderGeometry(0.089, 0.089, 0.014, 48);
  ring.translate(0, 0.02, 0);
  return { parts: [{ geometry, accent: false }, { geometry: ring, accent: true }], height: 0.27 };
}

function discCap(): CapParts {
  const stem = new THREE.CylinderGeometry(0.06, 0.06, 0.04, 40);
  stem.translate(0, 0.02, 0);
  const disc = new THREE.CylinderGeometry(0.17, 0.17, 0.06, 64);
  disc.translate(0, 0.07, 0);
  return { parts: [{ geometry: stem, accent: true }, { geometry: disc, accent: false }], height: 0.1 };
}

function facetedCap(): CapParts {
  const geometry = faceted(new THREE.CylinderGeometry(0.11, 0.125, 0.24, 8));
  geometry.rotateY(Math.PI / 8);
  geometry.translate(0, 0.12, 0);
  return { parts: [{ geometry, accent: false }], height: 0.24 };
}

const CAP_BUILDERS: Record<CapStyle, () => CapParts> = {
  sphere: sphereCap,
  block: blockCap,
  column: columnCap,
  disc: discCap,
  faceted: facetedCap,
};

const capCache = new Map<CapStyle, CapParts>();

export function capParts(style: CapStyle): CapParts {
  const cached = capCache.get(style);
  if (cached) return cached;
  const parts = CAP_BUILDERS[style]();
  capCache.set(style, parts);
  return parts;
}
