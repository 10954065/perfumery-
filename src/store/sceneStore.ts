/**
 * Registry between the DOM and the single persistent WebGL canvas.
 * Pages register "anchors": each frame the scene asks every anchor where its
 * object should be drawn (viewport pixels). The scene never owns layout.
 */
import { create } from "zustand";
import type { Target } from "@/lib/travel";

export type AnchorKind = "bottle" | "plinth";

export interface Anchor {
  id: string;
  kind: AnchorKind;
  slug: string;
  /** Pose for this frame in viewport pixels, or null to hide the object. */
  resolve: (now: number) => Target | null;
}

export interface Flight {
  slug: string;
  from: Target;
}

interface SceneState {
  anchors: readonly Anchor[];
  flight: Flight | null;
  sceneReady: boolean;
  register: (anchor: Anchor) => void;
  unregister: (id: string) => void;
  startFlight: (flight: Flight) => void;
  /** Returns and clears the pending flight if it is for `slug`. */
  takeFlight: (slug: string) => Target | null;
  setSceneReady: (ready: boolean) => void;
}

export const useSceneStore = create<SceneState>()((set, get) => ({
  anchors: [],
  flight: null,
  sceneReady: false,
  register: (anchor) =>
    set((state) => ({ anchors: [...state.anchors.filter((a) => a.id !== anchor.id), anchor] })),
  unregister: (id) => set((state) => ({ anchors: state.anchors.filter((a) => a.id !== id) })),
  startFlight: (flight) => set({ flight }),
  takeFlight: (slug) => {
    const { flight } = get();
    if (!flight || flight.slug !== slug) return null;
    set({ flight: null });
    return flight.from;
  },
  setSceneReady: (sceneReady) => set({ sceneReady }),
}));

/**
 * Per-frame values shared with the renderer without React re-renders
 * (hot path: written by page tickers, read by the scene every frame).
 */
export const sceneFrame: { backdrop: string; backdropOverride: string | null } = {
  /** Colour the glass refracts (the page background behind the bottles). */
  backdrop: "#e2d7ca",
  /** Set while a full-screen layer (the intro) hides the page, so the glass refracts that layer instead. */
  backdropOverride: null,
};
