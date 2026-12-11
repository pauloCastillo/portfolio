// @vitest-environment jsdom
import { describe, it, expect, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { LocaleProvider } from "~/lib/LocaleProvider";
import ProcessSection from "./ProcessSection";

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

function renderProcess() {
  return render(
    <LocaleProvider>
      <ProcessSection />
    </LocaleProvider>
  );
}

describe("ProcessSection", () => {
  it("renderiza el id #proceso y los cuatro pasos del proceso", () => {
    const { container } = renderProcess();

    expect(container.querySelector("#proceso")).not.toBeNull();
    expect(screen.getByText("Cómo trabajamos")).toBeTruthy();
    expect(screen.getByText("Descubrimiento")).toBeTruthy();
    expect(screen.getByText("Plan y diseño")).toBeTruthy();
    expect(screen.getByText("Desarrollo iterativo")).toBeTruthy();
    expect(screen.getByText("Entrega y acompañamiento")).toBeTruthy();
  });

  it("numeración consecutiva de los pasos", () => {
    renderProcess();

    expect(screen.getByText("01")).toBeTruthy();
    expect(screen.getByText("04")).toBeTruthy();
  });

  it("renderiza la copia en inglés con la locale activa", () => {
    window.localStorage.setItem("kastify-locale", "en");
    renderProcess();

    expect(screen.getByText("How we work")).toBeTruthy();
    expect(screen.getByText("Discovery")).toBeTruthy();

    window.localStorage.removeItem("kastify-locale");
  });
});
