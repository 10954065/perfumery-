"use client";

import { useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerspectiveCamera } from "@react-three/drei";
import { SCENTS } from "@/data/scents";
import { useFinePointer } from "@/hooks/useReducedMotion";
import { addToClock } from "@/motion/clock";
import { useSceneStore } from "@/store/sceneStore";
import { Anchored } from "./Anchored";
import { BottleModel } from "./BottleModel";
import { MistPoints } from "./MistPoints";
import { StillLife } from "./StillLife";
import { TransmissionBackdrop } from "./TransmissionBackdrop";
import styles from "./Scene.module.css";

const FOV = 22;
const WARMUP_FRAMES = 24;
/** Below 1 so glass, gold and labels sit in soft light rather than glare. */
const EXPOSURE = 0.82;

/**
 * Fits the camera so one world unit equals one CSS pixel on the z=0 plane,
 * and steps the renderer from the shared clock's "render" phase, after
 * Lenis and the page tickers have updated for the same frame.
 */
function FrameDriver() {
  const advance = useThree((state) => state.advance);
  const height = useThree((state) => state.size.height);
  const distance = height / 2 / Math.tan((FOV * Math.PI) / 360);

  useEffect(() => addToClock("render", (time) => advance(time * 1000)), [advance]);

  return <PerspectiveCamera makeDefault fov={FOV} near={10} far={distance * 4} position={[0, 0, distance]} />;
}

/**
 * Renders every bottle variant (and the still life) tiny, behind the intro,
 * for a few frames so shaders compile and textures upload before they are
 * seen. Then reports the scene as ready.
 */
function Warmup() {
  const [frames, setFrames] = useState(0);
  const setSceneReady = useSceneStore((state) => state.setSceneReady);
  const done = frames >= WARMUP_FRAMES;

  useEffect(() => {
    if (done) {
      const fonts = typeof document !== "undefined" && document.fonts ? document.fonts.ready : Promise.resolve();
      fonts.then(() => setSceneReady(true)).catch(() => setSceneReady(true));
      return;
    }
    return addToClock("update", () => setFrames((n) => n + 1));
  }, [done, setSceneReady]);

  if (done) return null;
  return (
    <group scale={0.5} position={[0, 0, -100]}>
      {SCENTS.map((scent) => (
        <BottleModel key={scent.slug} scent={scent} />
      ))}
      <StillLife scent={SCENTS[2]} />
    </group>
  );
}

function Studio() {
  return (
    <>
      <ambientLight intensity={0.28} />
      <directionalLight position={[-800, 1200, 1500]} intensity={1.35} color="#f6e6cf" />
      <directionalLight position={[900, 300, 800]} intensity={0.42} color="#f0d6bb" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#a8977f"]} />
        <Lightformer form="rect" intensity={2.4} position={[0, 5, -9]} scale={[12, 4, 1]} />
        <Lightformer form="rect" intensity={1.8} position={[-6, 1, 3]} rotation-y={Math.PI / 2} scale={[8, 6, 1]} />
        <Lightformer form="rect" intensity={1.3} position={[6, 1, 3]} rotation-y={-Math.PI / 2} scale={[3, 10, 1]} />
        <Lightformer form="ring" color="#f0cf9e" intensity={1} position={[0, 4, 6]} scale={2} />
      </Environment>
    </>
  );
}

export default function Scene() {
  const anchors = useSceneStore((state) => state.anchors);
  // Touch devices render at a lower pixel ratio and refract at half resolution.
  const coarse = !useFinePointer();

  return (
    <div className={styles.layer} aria-hidden="true">
      <Canvas
        frameloop="never"
        // The canvas is a pure overlay: every interaction lives in the DOM beneath it.
        style={{ pointerEvents: "none" }}
        dpr={coarse ? [1, 1.5] : [1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ fov: FOV, near: 10, far: 10000, position: [0, 0, 1000] }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = EXPOSURE;
          // Phones refract at half resolution; desktop at full.
          (gl as unknown as { transmissionResolutionScale?: number }).transmissionResolutionScale = coarse ? 0.5 : 1;
        }}
      >
        <FrameDriver />
        <Studio />
        <TransmissionBackdrop />
        <Warmup />
        {anchors.map((anchor) => (
          <Anchored key={anchor.id} anchor={anchor} />
        ))}
        <MistPoints />
      </Canvas>
    </div>
  );
}
