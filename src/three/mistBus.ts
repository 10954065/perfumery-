/**
 * The intro spray's particle system, shared between the DOM intro (which
 * emits at the nozzle) and the WebGL MistPoints renderer (which steps and
 * draws it on the scene's clock).
 */
import { createMist } from "@/lib/mist";

export const INTRO_MIST_CAPACITY = 900;

export const introMist = createMist(INTRO_MIST_CAPACITY);

export const mistStyle = {
  color: "#f3dcc4",
};
