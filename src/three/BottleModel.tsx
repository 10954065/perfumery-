"use client";

import type { Scent } from "@/data/scents";
import { bottleParts, capParts, SHOULDER } from "./bottleGeometry";
import { capMaterial, glassMaterial, goldMaterial, juiceMaterial, labelMaterial } from "./materials";

interface BottleModelProps {
  scent: Scent;
}

/**
 * One procedural bottle, normalised to height 1 and centred on its origin so
 * anchors can place it by pixel centre and pixel height.
 */
export function BottleModel({ scent }: BottleModelProps) {
  const parts = bottleParts(scent.bottle.shape);
  const cap = capParts(scent.bottle.cap);
  const gold = goldMaterial();
  const glass = glassMaterial();
  const capFinish = capMaterial(scent.bottle.capFinish);
  const total = parts.bodyHeight + SHOULDER + cap.height;

  return (
    <group scale={1 / total}>
      <group position-y={-total / 2}>
        <mesh geometry={parts.juice} material={juiceMaterial(scent.bottle.juice)} />
        <mesh geometry={parts.body} material={glass} />
        <mesh geometry={parts.neck} material={glass} />
        <mesh geometry={parts.collar} material={gold} />
        <mesh geometry={parts.label} material={labelMaterial(scent, parts.labelAspect)} />
        <group position-y={parts.bodyHeight + SHOULDER}>
          {cap.parts.map((part, i) => (
            <mesh key={i} geometry={part.geometry} material={part.accent ? gold : capFinish} />
          ))}
        </group>
      </group>
    </group>
  );
}
