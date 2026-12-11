// @vitest-environment jsdom
import type { ReactNode } from "react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import HeroScene from "./HeroScene";

const { canvasShouldThrow } = vi.hoisted(() => ({
  canvasShouldThrow: { value: false },
}));

vi.mock("@react-three/fiber", () => ({
  Canvas: ({ children }: { children?: ReactNode }) => {
    if (canvasShouldThrow.value) {
      throw new Error("WebGL context creation failed");
    }
    return <div data-testid="hero-scene-canvas">{children}</div>;
  },
}));

vi.mock("./SceneContent", () => ({
  default: () => <div data-testid="scene-content" />,
}));

type MediaListener = (event: MediaQueryListEvent) => void;

let reducedMotion = false;
const mediaListeners = new Set<MediaListener>();

function createMatchMedia() {
  return (query: string) =>
    ({
      get matches() {
        return query.includes("prefers-reduced-motion") ? reducedMotion : false;
      },
      media: query,
      onchange: null,
      addEventListener: (_type: string, listener: MediaListener) => {
        mediaListeners.add(listener);
      },
      removeEventListener: (_type: string, listener: MediaListener) => {
        mediaListeners.delete(listener);
      },
      addListener: (listener: MediaListener) => {
        mediaListeners.add(listener);
      },
      removeListener: (listener: MediaListener) => {
        mediaListeners.delete(listener);
      },
      dispatchEvent: () => true,
    }) as unknown as MediaQueryList;
}

let getContextSpy: ReturnType<typeof vi.spyOn>;

function mockWebGLAvailable() {
  const loseContext = vi.fn();
  getContextSpy.mockReturnValue({
    getExtension: () => ({ loseContext }),
  } as never);
  return loseContext;
}

beforeEach(() => {
  reducedMotion = false;
  mediaListeners.clear();
  canvasShouldThrow.value = false;
  vi.stubGlobal("matchMedia", createMatchMedia());
  getContextSpy = vi.spyOn(HTMLCanvasElement.prototype, "getContext");
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("HeroScene · degradación", () => {
  it("muestra el fallback y no sondea WebGL con reduced motion", async () => {
    reducedMotion = true;

    render(<HeroScene />);

    await waitFor(() =>
      expect(screen.getByTestId("hero-scene-fallback")).toBeTruthy(),
    );
    expect(getContextSpy).not.toHaveBeenCalled();
    expect(screen.queryByTestId("hero-scene-canvas")).toBeNull();
  });

  it("muestra el fallback cuando no hay soporte WebGL", async () => {
    getContextSpy.mockReturnValue(null as never);

    render(<HeroScene />);

    await waitFor(() => expect(getContextSpy).toHaveBeenCalled());
    expect(screen.getByTestId("hero-scene-fallback")).toBeTruthy();
    expect(screen.queryByTestId("hero-scene-canvas")).toBeNull();
  });

  it("libera el contexto WebGL de la sonda y monta el canvas", async () => {
    const loseContext = mockWebGLAvailable();

    render(<HeroScene />);

    await waitFor(() =>
      expect(screen.getByTestId("hero-scene-canvas")).toBeTruthy(),
    );
    expect(loseContext).toHaveBeenCalled();
  });

  it("vuelve al fallback si reduced motion se activa en runtime", async () => {
    mockWebGLAvailable();

    render(<HeroScene />);
    await waitFor(() =>
      expect(screen.getByTestId("hero-scene-canvas")).toBeTruthy(),
    );

    reducedMotion = true;
    mediaListeners.forEach((listener) =>
      listener({ matches: true } as MediaQueryListEvent),
    );

    await waitFor(() =>
      expect(screen.getByTestId("hero-scene-fallback")).toBeTruthy(),
    );
    expect(screen.queryByTestId("hero-scene-canvas")).toBeNull();
  });

  it("cae al fallback si la inicialización del canvas lanza un error", async () => {
    mockWebGLAvailable();
    canvasShouldThrow.value = true;
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});

    render(<HeroScene />);

    await waitFor(() =>
      expect(screen.getByTestId("hero-scene-fallback")).toBeTruthy(),
    );
    expect(screen.queryByTestId("hero-scene-canvas")).toBeNull();
  });
});
