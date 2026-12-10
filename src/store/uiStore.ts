/** UI chrome state: overlays and whether the intro has finished. */
import { create } from "zustand";

interface UiState {
  menuOpen: boolean;
  bagOpen: boolean;
  /** False while the spray intro is covering the site. */
  introDone: boolean;
  setMenuOpen: (open: boolean) => void;
  setBagOpen: (open: boolean) => void;
  setIntroDone: (done: boolean) => void;
}

export const useUiStore = create<UiState>()((set) => ({
  menuOpen: false,
  bagOpen: false,
  introDone: false,
  setMenuOpen: (menuOpen) => set({ menuOpen, bagOpen: false }),
  setBagOpen: (bagOpen) => set({ bagOpen, menuOpen: false }),
  setIntroDone: (introDone) => set({ introDone }),
}));
