// @vitest-environment jsdom
import { describe, it, expect, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { LocaleProvider } from "~/lib/LocaleProvider";
import ServicesSummarySection from "./ServicesSummarySection";

beforeAll(() => {
  if (typeof globalThis.IntersectionObserver === "undefined") {
    globalThis.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
  }
});

afterEach(() => {
  cleanup();
});

function renderServicesSummary() {
  return render(
    <LocaleProvider>
      <ServicesSummarySection />
    </LocaleProvider>
  );
}

describe("ServicesSummarySection", () => {
  it("expone el id #servicios del que dependen la navbar y el hero", () => {
    const { container } = renderServicesSummary();

    expect(container.querySelector("#servicios")).not.toBeNull();
  });

  it("renderiza el heading y los tres resúmenes de servicio", () => {
    renderServicesSummary();

    expect(screen.getByText("Soluciones fullstack para tu producto")).toBeTruthy();
    expect(screen.getByText("Aplicaciones web a medida")).toBeTruthy();
    expect(screen.getByText("Modernización de sistemas")).toBeTruthy();
    expect(screen.getByText("Automatización e integraciones")).toBeTruthy();
  });

  it("renderiza la copia en inglés con la locale activa", () => {
    window.localStorage.setItem("kastify-locale", "en");
    renderServicesSummary();

    expect(screen.getByText("Fullstack solutions for your product")).toBeTruthy();
    expect(screen.getByText("Custom web applications")).toBeTruthy();

    window.localStorage.removeItem("kastify-locale");
  });
});
