/**
 * The page "mood": background, seal and wall colours written to CSS custom
 * properties (and to the glass backdrop) without React re-renders. The home
 * carousel calls this every frame while blending between scents.
 */
import { sceneFrame } from "@/store/sceneStore";

export interface Mood {
  bg: string;
  seal: string;
  wall: string;
}

export const DEFAULT_MOOD: Mood = { bg: "#f6efe9", seal: "#4a2418", wall: "#e9d6c1" };

let current: Mood = DEFAULT_MOOD;

export function applyMood(mood: Mood): void {
  sceneFrame.backdrop = mood.bg;
  if (typeof document === "undefined") return;
  const style = document.documentElement.style;
  if (mood.bg !== current.bg) style.setProperty("--mood-bg", mood.bg);
  if (mood.seal !== current.seal) style.setProperty("--mood-seal", mood.seal);
  if (mood.wall !== current.wall) style.setProperty("--wall", mood.wall);
  current = mood;
}

export function resetMood(): void {
  applyMood(DEFAULT_MOOD);
}
