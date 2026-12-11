// @vitest-environment jsdom
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { LocaleProvider } from "~/lib/LocaleProvider";
import StackSection from "./StackSection";

const { reducedMotion, mockGetAllSkills } = vi.hoisted(() => ({
  reducedMotion: { value: false },
  mockGetAllSkills: vi.fn(),
}));

vi.mock("~/services/skill", () => ({
  default: () => ({
    getAll: mockGetAllSkills,
  }),
}));

vi.mock("framer-motion", () => ({
  useScroll: () => ({ scrollYProgress: { id: "progress" } }),
  useTransform: () => ({ id: "transform" }),
  useReducedMotion: () => reducedMotion.value,
}));

vi.mock("./AnimatedSection", () => ({
  default: ({
    children,
    className,
    id,
  }: {
    children?: ReactNode;
    className?: string;
    id?: string;
  }) => (
    <section id={id} className={className}>
      {children}
    </section>
  ),
  MotionDiv: ({
    children,
    style,
  }: {
    children?: ReactNode;
    style?: unknown;
  }) => (
    <div data-testid="depth-pill" data-parallax={style ? "on" : "off"}>
      {children}
    </div>
  ),
  staggerVariants: {},
}));

let hidden = false;

function renderStack() {
  return render(
    <LocaleProvider>
      <StackSection />
    </LocaleProvider>,
  );
}

function parallaxStates() {
  return screen
    .getAllByTestId("depth-pill")
    .map((pill) => pill.getAttribute("data-parallax"));
}

beforeEach(() => {
  reducedMotion.value = false;
  hidden = false;
  mockGetAllSkills.mockResolvedValue([]);
  Object.defineProperty(document, "hidden", {
    configurable: true,
    get: () => hidden,
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("StackSection · parallax", () => {
  it("aplica parallax a las pills por defecto", () => {
    renderStack();

    const states = parallaxStates();
    expect(states.length).toBeGreaterThan(0);
    expect(states.every((state) => state === "on")).toBe(true);
  });

  it("desactiva el parallax con prefers-reduced-motion", () => {
    reducedMotion.value = true;
    renderStack();

    expect(parallaxStates().every((state) => state === "off")).toBe(true);
  });

  it("pausa el parallax cuando la pestaña no es visible", () => {
    renderStack();
    expect(parallaxStates().every((state) => state === "on")).toBe(true);

    hidden = true;
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(parallaxStates().every((state) => state === "off")).toBe(true);
  });
});

describe("StackSection · API de skills con fallback (D6)", () => {
  it("API vacía → muestra la lista estática", async () => {
    mockGetAllSkills.mockResolvedValue([]);

    renderStack();

    await waitFor(() => expect(mockGetAllSkills).toHaveBeenCalledTimes(1));
    expect(screen.getByText("Html5")).toBeTruthy();
    expect(screen.getByText("Tailwindcss")).toBeTruthy();
    expect(screen.queryByText("Rust")).toBeNull();
  });

  it("API con datos → solo los skills de la API", async () => {
    mockGetAllSkills.mockResolvedValue([
      { id: 1, name: "Rust", level: 70, updated_at: "2026-09-01" },
      { id: 2, name: "Go", level: 60, updated_at: "2026-09-01" },
    ]);

    renderStack();

    expect(await screen.findByText("Rust")).toBeTruthy();
    expect(screen.getByText("Go")).toBeTruthy();
    expect(screen.queryByText("Html5")).toBeNull();
    expect(screen.queryByText("React")).toBeNull();
  });

  it("API inaccesible → mantiene la lista estática", async () => {
    mockGetAllSkills.mockRejectedValue(new Error("401 sin sesión"));

    renderStack();

    await waitFor(() => expect(mockGetAllSkills).toHaveBeenCalledTimes(1));
    expect(screen.getByText("Html5")).toBeTruthy();
  });
});
