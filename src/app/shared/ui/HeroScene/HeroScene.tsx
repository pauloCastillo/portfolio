"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import SceneContent, { type PointerState } from "./SceneContent";
import HeroSceneFallback from "./HeroSceneFallback";
import SceneErrorBoundary from "./SceneErrorBoundary";
import { useSceneMode } from "./useSceneMode";

export default function HeroScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<PointerState>({ x: 0, y: 0 });
  const scroll = useRef(0);
  const { mode, disableScene } = useSceneMode();
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [cameraZ, setCameraZ] = useState(6.8);

  // Pause the render loop when the hero leaves the viewport.
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Pause the render loop when the tab is hidden.
  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Keep the object comfortably framed on narrow screens.
  useEffect(() => {
    const apply = () => setCameraZ(window.innerWidth < 768 ? 9.8 : 6.8);
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);

  // Pointer + scroll inputs are read by the scene through refs (no re-renders).
  useEffect(() => {
    if (mode !== "live") return;

    const node = containerRef.current;
    const hasFinePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const onPointerMove = (event: PointerEvent) => {
      if (!hasFinePointer || !node) return;
      const rect = node.getBoundingClientRect();
      pointer.current.x = Math.max(
        -1,
        Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1),
      );
      pointer.current.y = Math.max(
        -1,
        Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1),
      );
    };

    const onScroll = () => {
      scroll.current = Math.max(
        0,
        Math.min(1, window.scrollY / Math.max(window.innerHeight, 1)),
      );
    };

    onScroll();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, [mode]);

  const active = inView && tabVisible;

  return (
    <div
      ref={containerRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 select-none"
    >
      {mode === "live" ? (
        <SceneErrorBoundary
          fallback={<HeroSceneFallback />}
          onError={disableScene}
        >
          <Canvas
            data-testid="hero-scene-canvas"
            frameloop={active ? "always" : "never"}
            dpr={[1, 1.75]}
            camera={{ position: [0, 0, cameraZ], fov: 40 }}
            gl={{
              alpha: true,
              antialias: true,
              powerPreference: "high-performance",
            }}
            className="!absolute !inset-0"
          >
            <SceneContent pointer={pointer} scroll={scroll} />
          </Canvas>
        </SceneErrorBoundary>
      ) : (
        <HeroSceneFallback />
      )}
    </div>
  );
}
