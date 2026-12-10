"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { particleAlpha, particleSize, stepMist } from "@/lib/mist";
import { INTRO_MIST_CAPACITY, introMist, mistStyle } from "./mistBus";

const MAX_DT = 0.05;

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  varying float vAlpha;
  void main() {
    vAlpha = aAlpha;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * a * vAlpha);
  }
`;

/** Renders the intro spray as soft additive-free sprites in viewport pixels. */
export function MistPoints() {
  const points = useRef<THREE.Points>(null);
  const last = useRef(0);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const attribute = (size: number) =>
      new THREE.BufferAttribute(new Float32Array(INTRO_MIST_CAPACITY * size), size).setUsage(
        THREE.DynamicDrawUsage,
      );
    g.setAttribute("position", attribute(3));
    g.setAttribute("aSize", attribute(1));
    g.setAttribute("aAlpha", attribute(1));
    return g;
  }, []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(mistStyle.color) } },
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        toneMapped: false,
      }),
    [],
  );

  useFrame(({ size, viewport }) => {
    const node = points.current;
    if (!node) return;
    const nowMs = performance.now();
    const dt = last.current === 0 ? 0 : Math.min(MAX_DT, (nowMs - last.current) / 1000);
    last.current = nowMs;

    const alive = stepMist(introMist, dt, nowMs / 1000);
    node.visible = alive > 0;
    if (alive === 0) return;

    material.uniforms.uColor.value.set(mistStyle.color);
    const position = geometry.getAttribute("position") as THREE.BufferAttribute;
    const sizes = geometry.getAttribute("aSize") as THREE.BufferAttribute;
    const alphas = geometry.getAttribute("aAlpha") as THREE.BufferAttribute;
    for (let i = 0; i < INTRO_MIST_CAPACITY; i++) {
      if (introMist.alive[i] === 0) {
        alphas.setX(i, 0);
        continue;
      }
      position.setXYZ(i, introMist.px[i] - size.width / 2, size.height / 2 - introMist.py[i], 80);
      sizes.setX(i, particleSize(introMist.size[i], introMist.age[i], introMist.life[i]) * viewport.dpr);
      alphas.setX(i, particleAlpha(introMist.age[i], introMist.life[i]) * 0.55);
    }
    position.needsUpdate = true;
    sizes.needsUpdate = true;
    alphas.needsUpdate = true;
  });

  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} renderOrder={10} />;
}
