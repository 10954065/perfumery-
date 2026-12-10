"use client";

import { useEffect, useMemo, useRef } from "react";
import { ContactCta } from "@/components/chrome/ContactCta";
import { Footer } from "@/components/chrome/Footer";
import type { Scent } from "@/data/scents";
import { containsViewportMiddle } from "@/hooks/useClock";
import { useRegisterAnchor } from "@/hooks/useRegisterAnchor";
import { createTravel, resolveTravel, retarget, type Target, type TravelState } from "@/lib/travel";
import { applyMood, resetMood } from "@/motion/mood";
import { useSceneStore } from "@/store/sceneStore";
import { useUiStore } from "@/store/uiStore";
import { Composition } from "./Composition";
import { Hero } from "./Hero";
import { Marquee } from "./Marquee";
import { OtherExtraits } from "./OtherExtraits";
import { Story } from "./Story";
import { Tunnel } from "./Tunnel";
import { createSlotRegistry, SlotContext, type SlotRegistry, type TravelSlot } from "./TravelSlots";
import { WornAndWanted } from "./WornAndWanted";

const TRAVEL_SECONDS = 1.15;
const NO_SLOT = "none";

function activeSlot(registry: SlotRegistry): TravelSlot | null {
  for (const slot of registry.slots.values()) {
    if (containsViewportMiddle(slot.section.current)) return slot;
  }
  return null;
}

/** Where the bottle goes when no section wants it: shrink away from where it was. */
function vanishFrom(pose: Target | null): Target | null {
  if (!pose) return null;
  return { ...pose, y: pose.y - 60, rotY: pose.rotY + 1.2, scale: 0 };
}

interface ProductViewProps {
  scent: Scent;
}

/**
 * The product page: one bottle travels through every section (hero plinth,
 * story, the "Yours" card, the tunnel, the composition), handing off with an
 * eased flight whenever a new section reaches the middle of the screen.
 */
export function ProductView({ scent }: ProductViewProps) {
  const introDone = useUiStore((state) => state.introDone);
  const registry = useMemo(() => createSlotRegistry(), []);
  const travel = useRef<TravelState | null>(null);
  const last = useRef<Target | null>(null);

  useEffect(() => {
    applyMood(scent.mood);
    return () => resetMood();
  }, [scent.mood]);

  useRegisterAnchor(
    "product-bottle",
    "bottle",
    scent.slug,
    (now) => {
      if (!travel.current) {
        // Arriving from the carousel (or another card) continues that flight.
        const from = useSceneStore.getState().takeFlight(scent.slug);
        travel.current = createTravel(from, TRAVEL_SECONDS);
      }
      const slot = activeSlot(registry);
      const state = retarget(travel.current, slot?.id ?? NO_SLOT, now, last.current);
      travel.current = state;
      const target = slot?.pose(now) ?? vanishFrom(state.from ?? last.current);
      if (!target) return null;
      const pose = resolveTravel(state, target, now);
      last.current = pose;
      return pose;
    },
    introDone,
  );

  return (
    <SlotContext.Provider value={registry}>
      <main id="main">
        <Hero scent={scent} />
        <Story scent={scent} />
        <Marquee scent={scent} />
        <OtherExtraits scent={scent} />
        <Tunnel scent={scent} />
        <Composition scent={scent} />
        <WornAndWanted scent={scent} />
        <ContactCta />
      </main>
      <Footer />
    </SlotContext.Provider>
  );
}
