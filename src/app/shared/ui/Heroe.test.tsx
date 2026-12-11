// @vitest-environment jsdom
import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { LocaleProvider } from "~/lib/LocaleProvider";
import HeroePage from "./Heroe";

// HeroScene usa WebGL/three: se sustituye por nada (solo nos importan los CTAs).
vi.mock("next/dynamic", () => ({
  default: () => () => null,
}));

vi.mock("./Typewriter", () => ({
  default: () => <span data-testid="typewriter" />,
}));

vi.mock("next/link", () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default: ({ href, children, ...props }: any) => (
    <a href={typeof href === "string" ? href : String(href)} {...props}>
      {children}
    </a>
  ),
}));

beforeAll(() => {
  if (typeof globalThis.IntersectionObserver === "undefined") {
    globalThis.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
  }
  // jsdom no implementa scrollIntoView.
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function renderHero() {
  return render(
    <>
      {/* Sección destino del CTA primario, como en la home real */}
      <div id="servicios" />
      <LocaleProvider>
        <HeroePage />
      </LocaleProvider>
    </>
  );
}

describe("Heroe · CTA dual", () => {
  it("el CTA primario lleva a la sección de servicios (#servicios)", () => {
    renderHero();

    const primaryCallToAction = screen.getByText("Ver servicios");
    const button = primaryCallToAction.closest("button");
    expect(button).not.toBeNull();

    fireEvent.click(primaryCallToAction);

    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({
      behavior: "smooth",
      block: "start",
    });
    expect(document.getElementById("servicios")).not.toBeNull();
  });

  it("el CTA secundario navega a /cv", () => {
    renderHero();

    const secondaryCallToAction = screen.getByText("Ver CV");
    expect(secondaryCallToAction.closest("a")?.getAttribute("href")).toBe(
      "/cv"
    );
  });

  it("no conserva los CTAs antiguos (#proyectos / #contacto)", () => {
    renderHero();

    expect(screen.queryByText("Ver proyectos")).toBeNull();
    expect(screen.queryByText("Trabajemos juntos")).toBeNull();
    expect(screen.queryByRole("link", { name: /proyectos/i })).toBeNull();
  });
});
