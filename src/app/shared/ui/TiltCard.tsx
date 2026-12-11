"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useReducedMotion } from "framer-motion";
import { useDocumentVisible } from "@/hooks/useDocumentVisible";

const MAX_TILT_X = 6;
const MAX_TILT_Y = 8;
const IDENTITY_TRANSFORM =
  "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)";

type TiltCardProps = {
  children: ReactNode;
  className?: string;
  disabled?: boolean;
};

/**
 * Wraps content with a subtle pointer-driven 3D tilt (desktop pointers only).
 * Touch devices and reduced-motion users get the static layout.
 *
 * The transform is written straight to the node inside a single rAF callback so
 * continuous pointer movement does not trigger React renders.
 */
export default function TiltCard({
  children,
  className = "",
  disabled = false,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);
  const nextTransform = useRef<string | null>(null);
  const reduceMotion = useReducedMotion();
  const tabVisible = useDocumentVisible();
  const [hovered, setHovered] = useState(false);

  const cancelFrame = useCallback(() => {
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
    nextTransform.current = null;
  }, []);

  const applyTransform = useCallback(() => {
    frame.current = null;
    const node = ref.current;
    const transform = nextTransform.current;
    nextTransform.current = null;
    if (node && transform) node.style.transform = transform;
  }, []);

  const resetTilt = useCallback(() => {
    cancelFrame();
    setHovered(false);
    if (ref.current) ref.current.style.transform = IDENTITY_TRANSFORM;
  }, [cancelFrame]);

  useEffect(() => cancelFrame, [cancelFrame]);

  useEffect(() => {
    if (!tabVisible || reduceMotion || disabled) resetTilt();
  }, [tabVisible, reduceMotion, disabled, resetTilt]);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || reduceMotion || !tabVisible) return;
    if (event.pointerType !== "mouse") return;

    const node = ref.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const offsetX = (event.clientX - rect.left) / rect.width - 0.5;
    const offsetY = (event.clientY - rect.top) / rect.height - 0.5;

    nextTransform.current = `perspective(1000px) rotateX(${(
      -offsetY * MAX_TILT_X
    ).toFixed(2)}deg) rotateY(${(offsetX * MAX_TILT_Y).toFixed(
      2,
    )}deg) translateY(-4px)`;

    if (frame.current === null) {
      frame.current = requestAnimationFrame(applyTransform);
    }
  };

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || reduceMotion || event.pointerType !== "mouse") return;
    setHovered(true);
  };

  const elevated = hovered && !disabled && !reduceMotion;

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      className={`h-full transition-transform duration-200 ease-out ${
        elevated
          ? "will-change-transform shadow-[0_28px_60px_-24px_rgba(34,211,238,0.28)]"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
