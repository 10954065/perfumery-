"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import type { Target } from "@/lib/travel";

/**
 * A place on the product page the single hero bottle can travel to. The slot
 * whose section spans the viewport's middle line is the active one.
 */
export interface TravelSlot {
  id: string;
  section: RefObject<HTMLElement | null>;
  pose: (now: number) => Target | null;
}

export interface SlotRegistry {
  slots: Map<string, TravelSlot>;
  register: (slot: TravelSlot) => () => void;
}

export function createSlotRegistry(): SlotRegistry {
  const slots = new Map<string, TravelSlot>();
  return {
    slots,
    register: (slot) => {
      slots.set(slot.id, slot);
      return () => {
        if (slots.get(slot.id) === slot) slots.delete(slot.id);
      };
    },
  };
}

export const SlotContext = createContext<SlotRegistry | null>(null);

/** Declares a travel slot for the lifetime of the calling section. */
export function useTravelSlot(
  id: string,
  section: RefObject<HTMLElement | null>,
  pose: (now: number) => Target | null,
): void {
  const registry = useContext(SlotContext);
  const poseRef = useRef(pose);

  useLayoutEffect(() => {
    poseRef.current = pose;
  });

  useEffect(() => {
    if (!registry) return;
    return registry.register({ id, section, pose: (now) => poseRef.current(now) });
  }, [registry, id, section]);
}
