"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { sceneFrame } from "@/store/sceneStore";

/**
 * The canvas is transparent over the DOM, so glass would otherwise refract
 * an empty (white) transmission buffer. This plane is drawn only inside the
 * transmission pass, in the page's background colour, so the glass bends
 * cream paper instead of white. In the main pass it writes nothing.
 */
export function TransmissionBackdrop() {
  const mesh = useRef<THREE.Mesh>(null);
  const material = useMemo(
    () => new THREE.MeshBasicMaterial({ color: sceneFrame.backdrop, toneMapped: false }),
    [],
  );

  useLayoutEffect(() => {
    const node = mesh.current;
    if (!node) return;
    node.onBeforeRender = (renderer) => {
      const inTransmissionPass = renderer.getRenderTarget() !== null;
      material.colorWrite = inTransmissionPass;
      material.depthWrite = inTransmissionPass;
    };
  }, [material]);

  useFrame(({ size }) => {
    const node = mesh.current;
    if (!node) return;
    material.color.set(sceneFrame.backdropOverride ?? sceneFrame.backdrop);
    node.scale.set(size.width * 4, size.height * 4, 1);
  });

  return (
    <mesh ref={mesh} position={[0, 0, -1800]} material={material} frustumCulled={false} renderOrder={-10}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}
