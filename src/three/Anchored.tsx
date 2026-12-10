"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { getScent } from "@/data/scents";
import type { Anchor } from "@/store/sceneStore";
import { BottleModel } from "./BottleModel";
import { StillLife } from "./StillLife";

interface AnchoredProps {
  anchor: Anchor;
}

const MIN_VISIBLE_PX = 1;

/**
 * Draws one anchor's object where the DOM says it should be. Viewport pixels
 * map 1:1 to world units on the z=0 plane (see FrameDriver's camera fit).
 */
export function Anchored({ anchor }: AnchoredProps) {
  const group = useRef<Group>(null);
  const scent = getScent(anchor.slug);

  useFrame(({ size }) => {
    const node = group.current;
    if (!node) return;
    const target = anchor.resolve(performance.now() / 1000);
    if (!target || target.height * target.scale < MIN_VISIBLE_PX) {
      node.visible = false;
      return;
    }
    node.visible = true;
    node.position.set(target.x - size.width / 2, size.height / 2 - target.y, 0);
    node.scale.setScalar(target.height * target.scale);
    node.rotation.set(target.rotX, target.rotY, target.rotZ);
  });

  if (!scent) return null;
  return (
    <group ref={group} visible={false}>
      {anchor.kind === "bottle" ? <BottleModel scent={scent} /> : <StillLife scent={scent} />}
    </group>
  );
}
