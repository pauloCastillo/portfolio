"use client";

import { useCallback, useEffect, useState } from "react";

export type SceneMode = "pending" | "live" | "static";

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Probes WebGL support with a throwaway canvas and releases the context
 * immediately so the probe does not occupy a browser context slot until GC.
 */
export function supportsWebGL(): boolean {
  if (typeof document === "undefined") return false;

  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!context) return false;

    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

type SceneModeState = {
  mode: SceneMode;
  /** Called by the scene error boundary when canvas initialization/render fails. */
  disableScene: () => void;
};

/**
 * Decides between the live WebGL scene and the static fallback.
 * Re-evaluates at runtime if the user changes `prefers-reduced-motion`,
 * and stays static after a WebGL initialization error.
 */
export function useSceneMode(): SceneModeState {
  const [failed, setFailed] = useState(false);
  const [mode, setMode] = useState<SceneMode>("pending");

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (failed) {
      setMode("static");
      return;
    }

    const query =
      typeof window.matchMedia === "function"
        ? window.matchMedia(REDUCED_MOTION_QUERY)
        : null;

    const evaluate = () => {
      setMode(query?.matches || !supportsWebGL() ? "static" : "live");
    };

    evaluate();

    if (!query) return;

    if (typeof query.addEventListener === "function") {
      query.addEventListener("change", evaluate);
      return () => query.removeEventListener("change", evaluate);
    }

    // Safari < 14 fallback.
    query.addListener(evaluate);
    return () => query.removeListener(evaluate);
  }, [failed]);

  const disableScene = useCallback(() => setFailed(true), []);

  return { mode, disableScene };
}
