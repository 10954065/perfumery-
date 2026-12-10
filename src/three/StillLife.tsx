"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Scent } from "@/data/scents";
import { PLINTH_DEPTH, PLINTH_WIDTH } from "./stillLifeSize";
import { leafTexture, petalTexture, seededRandom, shadowTexture, stoneTexture } from "./textures";

/*
 * The product-hero still life: a travertine plinth with dried leaves,
 * frangipani, kola nuts or a cocoa pod. Units are bottle heights; the origin
 * is the centre of the plinth's top face, where the bottle stands.
 */

const PLINTH_TILT = 0.12;

let plinthGeometry: THREE.BufferGeometry | null = null;
let plinthMaterial: THREE.Material | null = null;
let shadowMaterial: THREE.Material | null = null;
let leafGeometry: THREE.BufferGeometry | null = null;
let petalGeometry: THREE.BufferGeometry | null = null;
let kolaGeometry: THREE.BufferGeometry | null = null;
let kolaMaterial: THREE.Material | null = null;
let cocoaGeometry: THREE.BufferGeometry | null = null;
let cocoaMaterial: THREE.Material | null = null;
const leafMaterials = new Map<string, THREE.Material>();
const petalMaterials = new Map<string, THREE.Material>();

function getPlinth(): [THREE.BufferGeometry, THREE.Material] {
  if (!plinthGeometry || !plinthMaterial) {
    plinthGeometry = new RoundedBoxGeometry(PLINTH_WIDTH, 0.6, PLINTH_DEPTH, 4, 0.05);
    plinthGeometry.translate(0, -0.3, 0);
    const map = stoneTexture("#dcc6a6", "#9c7f5c", 21, true);
    map.repeat.set(2, 1);
    plinthMaterial = new THREE.MeshStandardMaterial({ map, roughness: 0.92 });
  }
  return [plinthGeometry, plinthMaterial];
}

function getShadow(): THREE.Material {
  shadowMaterial ??= new THREE.MeshBasicMaterial({
    map: shadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });
  return shadowMaterial;
}

/** Leaf outline, cupped along its width so it catches light. */
function getLeafGeometry(): THREE.BufferGeometry {
  if (leafGeometry) return leafGeometry;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.13, 0.1, 0.11, 0.36, 0, 0.52);
  shape.bezierCurveTo(-0.11, 0.36, -0.13, 0.1, 0, 0);
  const geometry = new THREE.ShapeGeometry(shape, 18);
  const position = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    uv.setXY(i, (x + 0.13) / 0.26, y / 0.52);
    position.setZ(i, -2.4 * x * x + 0.06 * Math.sin((y / 0.52) * Math.PI));
  }
  geometry.computeVertexNormals();
  leafGeometry = geometry;
  return geometry;
}

function getLeafMaterial(green: boolean): THREE.Material {
  const key = green ? "green" : "dry";
  const existing = leafMaterials.get(key);
  if (existing) return existing;
  const map = green ? leafTexture("#6f8a45", "#3d5224", 31) : leafTexture("#a35a33", "#5c2a14", 32);
  const material = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.78 });
  leafMaterials.set(key, material);
  return material;
}

function getPetalGeometry(): THREE.BufferGeometry {
  if (petalGeometry) return petalGeometry;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.06, 0.02, 0.08, 0.13, 0, 0.17);
  shape.bezierCurveTo(-0.08, 0.13, -0.06, 0.02, 0, 0);
  const geometry = new THREE.ShapeGeometry(shape, 12);
  const position = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    uv.setXY(i, (x + 0.08) / 0.16, y / 0.17);
    position.setZ(i, -1.6 * x * x + 0.05 * (y / 0.17));
  }
  geometry.computeVertexNormals();
  petalGeometry = geometry;
  return geometry;
}

function getPetalMaterial(petal: string, heart: string): THREE.Material {
  const key = `${petal}:${heart}`;
  const existing = petalMaterials.get(key);
  if (existing) return existing;
  const material = new THREE.MeshStandardMaterial({
    map: petalTexture(petal, heart),
    side: THREE.DoubleSide,
    roughness: 0.55,
  });
  petalMaterials.set(key, material);
  return material;
}

function getKola(): [THREE.BufferGeometry, THREE.Material] {
  if (!kolaGeometry || !kolaMaterial) {
    kolaGeometry = new THREE.SphereGeometry(0.07, 28, 18);
    kolaGeometry.scale(1, 0.7, 0.85);
    kolaMaterial = new THREE.MeshPhysicalMaterial({ color: "#a8553d", roughness: 0.42, clearcoat: 0.35 });
  }
  return [kolaGeometry, kolaMaterial];
}

/** Ridged, pointed cocoa pod. */
function getCocoa(): [THREE.BufferGeometry, THREE.Material] {
  if (!cocoaGeometry || !cocoaMaterial) {
    const points: THREE.Vector2[] = [];
    for (let s = 0; s <= 24; s++) {
      const t = s / 24;
      points.push(new THREE.Vector2(Math.max(0.0001, 0.13 * Math.pow(Math.sin(Math.PI * t), 0.8)), 0.46 * t));
    }
    const geometry = new THREE.LatheGeometry(points, 64);
    const position = geometry.getAttribute("position");
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const z = position.getZ(i);
      const ridge = 1 + 0.07 * Math.cos(10 * Math.atan2(x, z));
      position.setX(i, x * ridge);
      position.setZ(i, z * ridge);
    }
    geometry.translate(0, -0.23, 0);
    geometry.computeVertexNormals();
    cocoaGeometry = geometry;
    cocoaMaterial = new THREE.MeshPhysicalMaterial({ color: "#c46a1d", roughness: 0.5, clearcoat: 0.2 });
  }
  return [cocoaGeometry, cocoaMaterial];
}

interface LeafPlacement {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
}

function leafLayout(seed: number): LeafPlacement[] {
  const random = seededRandom(seed);
  // Fallen leaves point mostly towards the viewer so they stay on the plinth.
  const lying: LeafPlacement[] = [-0.56, -0.32, 0.3, 0.54].map((x) => ({
    position: [x, 0.012, 0.12 + random() * 0.22],
    rotation: [-Math.PI / 2 + 0.06, 0, (x < 0 ? 0.7 : -0.7) + (random() - 0.5) * 0.5],
    scale: 0.75 + random() * 0.35,
  }));
  const leaning: LeafPlacement[] = [
    { position: [-0.34, 0.02, 0.08], rotation: [-0.5, 0.3, 0.85], scale: 1.15 },
    { position: [0.36, 0.02, 0.06], rotation: [-0.45, -0.3, -0.8], scale: 1.2 },
  ];
  return [...lying, ...leaning];
}

interface StillLifeProps {
  scent: Scent;
}

export function StillLife({ scent }: StillLifeProps) {
  const [plinth, stone] = getPlinth();
  const props = scent.stillLife.props;
  const green = scent.family.startsWith("Green");
  const leaves = useMemo(() => leafLayout(scent.index * 7), [scent.index]);
  const leaf = getLeafGeometry();
  const leafMaterial = getLeafMaterial(green);
  const petal = getPetalGeometry();
  const petalMaterial = getPetalMaterial(scent.stillLife.petal, scent.stillLife.heart);
  const [kola, kolaMat] = getKola();
  const [cocoa, cocoaMat] = getCocoa();

  return (
    <group rotation-x={PLINTH_TILT}>
      <mesh geometry={plinth} material={stone} />
      <mesh rotation-x={-Math.PI / 2} position-y={0.003} scale={[0.95, 0.5, 1]} material={getShadow()}>
        <planeGeometry args={[1, 1]} />
      </mesh>

      {props.includes("leaves") &&
        leaves.map((placement, i) => (
          <mesh
            key={i}
            geometry={leaf}
            material={leafMaterial}
            position={placement.position}
            rotation={placement.rotation}
            scale={placement.scale}
          />
        ))}

      {props.includes("flower") && (
        <group position={[0.4, 0.035, 0.36]} rotation={[-1.05, 0, 0.3]}>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh
              key={i}
              geometry={petal}
              material={petalMaterial}
              rotation={[0.35, 0, (i * Math.PI * 2) / 5 + 0.2]}
            />
          ))}
        </group>
      )}

      {props.includes("kola") && (
        <group>
          <mesh geometry={kola} material={kolaMat} position={[-0.5, 0.045, 0.34]} rotation-y={0.4} />
          <mesh geometry={kola} material={kolaMat} position={[-0.38, 0.045, 0.44]} rotation-y={1.4} />
          <mesh geometry={kola} material={kolaMat} position={[0.56, 0.045, 0.28]} rotation-y={2.2} />
        </group>
      )}

      {props.includes("cocoa") && (
        <mesh geometry={cocoa} material={cocoaMat} position={[-0.5, 0.12, 0.3]} rotation={[0, 0.5, Math.PI / 2]} />
      )}
    </group>
  );
}
