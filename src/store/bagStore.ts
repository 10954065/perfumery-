/** Persisted shopping bag. Restored data is untrusted and sanitised on load. */
import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { addToBag, removeFromBag, sanitizeBag, setLineQty, type BagLine, type BottleSize } from "@/lib/bag";
import { isScentSlug } from "@/data/scents";

interface BagState {
  lines: BagLine[];
  add: (slug: string, size: BottleSize) => void;
  setQty: (slug: string, size: BottleSize, qty: number) => void;
  remove: (slug: string, size: BottleSize) => void;
  clear: () => void;
}

/** Prerendering has no browser storage (and Node's own global warns when touched). */
const serverStorage: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

export const useBagStore = create<BagState>()(
  persist(
    (set) => ({
      lines: [],
      add: (slug, size) => set((state) => ({ lines: addToBag(state.lines, slug, size) })),
      setQty: (slug, size, qty) => set((state) => ({ lines: setLineQty(state.lines, slug, size, qty) })),
      remove: (slug, size) => set((state) => ({ lines: removeFromBag(state.lines, slug, size) })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: "ecorce-bag-v1",
      storage: createJSONStorage(() => (typeof window === "undefined" ? serverStorage : window.localStorage)),
      partialize: (state) => ({ lines: state.lines }),
      // Rehydrated manually after mount so the server and first client render match.
      skipHydration: true,
      merge: (persisted, current) => {
        const raw = (persisted as { lines?: unknown } | undefined)?.lines;
        return { ...current, lines: sanitizeBag(raw, isScentSlug) };
      },
    },
  ),
);
