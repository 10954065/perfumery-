/**
 * Shared, cached materials. Glass uses physical transmission; every bottle
 * shares one glass material so three.js renders a single transmission pass.
 */
import * as THREE from "three";
import type { CapFinish, Scent } from "@/data/scents";
import { labelTexture, stoneTexture, woodTexture } from "./textures";

const cache = new Map<string, THREE.Material>();

function memo<T extends THREE.Material>(key: string, make: () => T): T {
  const existing = cache.get(key);
  if (existing) return existing as T;
  const created = make();
  cache.set(key, created);
  return created;
}

/**
 * Bottles are drawn at pixel scale (a 380px bottle has a model scale of
 * ~450), and three.js multiplies `thickness` by the model scale but not
 * `attenuationDistance`. So thickness stays in bottle units while the
 * attenuation distance is given in world pixels.
 */
const GLASS_THICKNESS = 0.2;
const GLASS_ATTENUATION_PX = 1400;

export function glassMaterial(): THREE.MeshPhysicalMaterial {
  return memo(
    "glass",
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        transmission: 1,
        thickness: GLASS_THICKNESS,
        roughness: 0.05,
        ior: 1.48,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        attenuationColor: new THREE.Color("#eadfce"),
        attenuationDistance: GLASS_ATTENUATION_PX,
        envMapIntensity: 0.95,
        specularIntensity: 0.85,
      }),
  );
}

export function goldMaterial(): THREE.MeshStandardMaterial {
  return memo(
    "gold",
    () => new THREE.MeshStandardMaterial({ color: "#c49d57", metalness: 1, roughness: 0.26, envMapIntensity: 1.05 }),
  );
}

export function juiceMaterial(color: string): THREE.MeshPhysicalMaterial {
  return memo(
    `juice:${color}`,
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.18,
        clearcoat: 0.4,
        emissive: color,
        emissiveIntensity: 0.1,
      }),
  );
}

function physical(params: THREE.MeshPhysicalMaterialParameters): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial(params);
}

const CAP_FINISHES: Record<CapFinish, () => THREE.Material> = {
  iroko: () =>
    physical({ map: woodTexture("#8a5530", "#3d1f10", 11), roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
  ebony: () =>
    physical({ map: woodTexture("#2e1c15", "#0c0806", 12), roughness: 0.32, clearcoat: 0.85, clearcoatRoughness: 0.2 }),
  driftwood: () => physical({ map: woodTexture("#bcae9a", "#6f6252", 13), roughness: 0.72 }),
  bone: () =>
    physical({ map: stoneTexture("#ece3d2", "#b9a98e", 14, false), roughness: 0.38, clearcoat: 0.5 }),
  lacquer: () => physical({ color: "#141011", roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 }),
  gold: () => goldMaterial(),
  amber: () =>
    physical({ color: "#8c3f10", roughness: 0.12, clearcoat: 1, emissive: "#5a2206", emissiveIntensity: 0.25 }),
  onyx: () => physical({ color: "#0e0b0c", roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 }),
};

export function capMaterial(finish: CapFinish): THREE.Material {
  return memo(`cap:${finish}`, CAP_FINISHES[finish]);
}

export function labelMaterial(scent: Scent, aspect: number): THREE.MeshStandardMaterial {
  return memo(
    `label:${scent.slug}`,
    () =>
      new THREE.MeshStandardMaterial({
        map: labelTexture(scent, aspect),
        roughness: 0.78,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
  );
}
