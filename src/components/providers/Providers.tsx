"use client";

import { useEffect, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { BagDrawer } from "@/components/chrome/BagDrawer";
import { Cursor } from "@/components/chrome/Cursor";
import { Header } from "@/components/chrome/Header";
import { Menu } from "@/components/chrome/Menu";
import { Intro } from "@/components/intro/Intro";
import { setScrollLocked } from "@/motion/lenis";
import { useBagStore } from "@/store/bagStore";
import { useUiStore } from "@/store/uiStore";
import { SmoothScroll } from "./SmoothScroll";

// WebGL only exists in the browser; the canvas mounts once and persists across routes.
const Scene = dynamic(() => import("@/three/Scene"), { ssr: false });

interface ProvidersProps {
  children: ReactNode;
}

/** Site-wide chrome around every route: smooth scroll, the 3D layer, header and overlays. */
export function Providers({ children }: ProvidersProps) {
  const locked = useUiStore((state) => state.menuOpen || state.bagOpen || !state.introDone);

  useEffect(() => {
    void useBagStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    setScrollLocked(locked);
  }, [locked]);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SmoothScroll />
      <Header />
      {children}
      <Intro />
      <Scene />
      <Menu />
      <BagDrawer />
      <Cursor />
    </>
  );
}
