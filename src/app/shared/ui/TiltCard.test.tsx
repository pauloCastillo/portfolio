// @vitest-environment jsdom
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import type { ReactNode } from "react";
import TiltCard from "./TiltCard";

const { reducedMotion } = vi.hoisted(() => ({
  reducedMotion: { value: false },
}));

vi.mock("framer-motion", () => ({
  useReducedMotion: () => reducedMotion.value,
}));

let frames: FrameRequestCallback[] = [];
let hidden = false;

function flushFrames() {
  const pending = frames;
  frames = [];
  act(() => {
    pending.forEach((callback) => callback(0));
  });
}

function firePointer(
  element: Element,
  type: "pointerover" | "pointermove" | "pointerout" | "pointercancel",
  init: { pointerType: string; clientX?: number; clientY?: number },
) {
  if (type === "pointerover") fireEvent.pointerOver(element, init);
  else if (type === "pointermove") fireEvent.pointerMove(element, init);
  else if (type === "pointerout") fireEvent.pointerOut(element, init);
  else fireEvent.pointerCancel(element, init);
}

function renderCard(props: { disabled?: boolean } = {}) {
  const { container } = render(
    <TiltCard {...props}>
      <span>Card</span>
    </TiltCard>,
  );
  const card = container.firstElementChild as HTMLElement;
  vi.spyOn(card, "getBoundingClientRect").mockReturnValue({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: 200,
    bottom: 100,
    width: 200,
    height: 100,
    toJSON: () => ({}),
  } as DOMRect);
  return card;
}

beforeEach(() => {
  frames = [];
  reducedMotion.value = false;
  hidden = false;
  Object.defineProperty(document, "hidden", {
    configurable: true,
    get: () => hidden,
  });
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.push(callback);
    return frames.length;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {
    frames = [];
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("TiltCard", () => {
  it("aplica tilt con puntero de ratón en un único frame", () => {
    const card = renderCard();

    firePointer(card, "pointerover", { pointerType: "mouse" });
    firePointer(card, "pointermove", {
      pointerType: "mouse",
      clientX: 180,
      clientY: 20,
    });
    flushFrames();

    expect(card.style.transform).toContain("rotateX(");
    expect(card.style.transform).toContain("rotateY(");
  });

  it("no aplica tilt con puntero táctil", () => {
    const card = renderCard();

    firePointer(card, "pointerover", { pointerType: "touch" });
    firePointer(card, "pointermove", {
      pointerType: "touch",
      clientX: 180,
      clientY: 20,
    });
    flushFrames();

    expect(
      card.style.transform === "" ||
        card.style.transform.includes("rotateX(0deg)"),
    ).toBe(true);
    expect(card.className).not.toContain("shadow-[0_28px");
  });

  it("vuelve a la transformación neutra al salir", () => {
    const card = renderCard();

    firePointer(card, "pointerover", { pointerType: "mouse" });
    firePointer(card, "pointermove", {
      pointerType: "mouse",
      clientX: 180,
      clientY: 20,
    });
    flushFrames();
    firePointer(card, "pointerout", { pointerType: "mouse" });

    expect(card.style.transform).toContain("rotateX(0deg)");
    expect(card.style.transform).toContain("rotateY(0deg)");
  });

  it("desactiva el tilt con reduced motion", () => {
    reducedMotion.value = true;
    const card = renderCard();

    firePointer(card, "pointerover", { pointerType: "mouse" });
    firePointer(card, "pointermove", {
      pointerType: "mouse",
      clientX: 180,
      clientY: 20,
    });
    flushFrames();

    expect(card.style.transform).toContain("rotateX(0deg)");
  });

  it("desactiva el tilt si la card está disabled", () => {
    const card = renderCard({ disabled: true });

    firePointer(card, "pointerover", { pointerType: "mouse" });
    firePointer(card, "pointermove", {
      pointerType: "mouse",
      clientX: 180,
      clientY: 20,
    });
    flushFrames();

    expect(card.style.transform).toContain("rotateX(0deg)");
  });

  it("resetea el tilt cuando la pestaña pasa a segundo plano", () => {
    const card = renderCard();

    firePointer(card, "pointerover", { pointerType: "mouse" });
    firePointer(card, "pointermove", {
      pointerType: "mouse",
      clientX: 180,
      clientY: 20,
    });
    flushFrames();
    expect(card.style.transform).toContain("rotateX(");

    hidden = true;
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(card.style.transform).toContain("rotateX(0deg)");
  });
});
